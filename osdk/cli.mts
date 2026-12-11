import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runHygieneCheck } from "../scripts/check-hygiene.mts";
import { parseUploadArgs, planStateRecordUpload } from "../scripts/upload-state-records.mts";
import {
  computeRawCidV1,
  countNonEmptyLines,
  sha256Hex,
  verifyCorpus,
} from "../scripts/verify-corpus.mts";
import { parsePilotArgs, planPilotRun } from "../tools/260303-adm2-pilot-codex-run.mts";
import {
  BLUEPRINT_PARITY,
  GREEN_CROSS_POLICY,
  ONTOLOGY_API_NAME,
  ONTOLOGY_RID,
  STATES_VERSION,
  type ExecutionMode,
  type ExecutionPlane,
} from "./constants.mts";
import {
  computeActionDigest,
  createStatesOsdkRuntime,
  runGovernedAction,
  type ActionApiName,
  type GovernedExecutionResult,
  type StatesOsdkRuntime,
} from "./runtime.mts";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

type ParsedArgs = {
  command: string;
  flags: Map<string, string | boolean>;
};

export function parseCliArgs(argv: readonly string[]): ParsedArgs {
  const [command = "help", ...rest] = argv;
  const flags = new Map<string, string | boolean>();
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (!token.startsWith("--")) continue;
    const eqIndex = token.indexOf("=");
    if (eqIndex !== -1) {
      flags.set(token.slice(2, eqIndex), token.slice(eqIndex + 1));
      continue;
    }
    const key = token.slice(2);
    const next = rest[i + 1];
    if (next !== undefined && !next.startsWith("--")) {
      flags.set(key, next);
      i += 1;
    } else {
      flags.set(key, true);
    }
  }
  return { command, flags };
}

function getStringFlag(flags: Map<string, string | boolean>, key: string, fallback: string): string {
  const value = flags.get(key);
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

async function executeWithGovernance(
  runtime: StatesOsdkRuntime,
  actionApiName: ActionApiName,
  baseParams: Record<string, unknown>,
  requestedMode: ExecutionMode,
): Promise<{
  validation: GovernedExecutionResult;
  execution?: GovernedExecutionResult;
}> {
  const digest = computeActionDigest(actionApiName, baseParams);
  const validation = await runGovernedAction(
    runtime,
    actionApiName,
    {
      ...baseParams,
      dryRunVerified: false,
      validationDigest: digest,
      status: "validated",
    },
    "VALIDATE_ONLY",
  );
  if (requestedMode === "VALIDATE_ONLY" || validation.validationResult !== "VALID") {
    return { validation };
  }
  const execution = await runGovernedAction(
    runtime,
    actionApiName,
    {
      ...baseParams,
      dryRunVerified: true,
      validationDigest: validation.validationDigest,
      status: "verified",
    },
    "VALIDATE_AND_EXECUTE",
  );
  return { validation, execution };
}

export async function verifySdkManifestIntegrity(): Promise<{
  sdkSha256: string;
  fileCount: number;
}> {
  const manifest = JSON.parse(await readFile(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
    ontologyRid: string;
    sdkSha256: string;
    fileCount: number;
    ontologyJsonSha256: string;
    ontologyMetadataSha256: string;
    files: Array<{ path: string; sha256: string }>;
  };
  if (manifest.ontologyRid !== ONTOLOGY_RID) {
    throw new Error(`Manifest ontologyRid mismatch: ${manifest.ontologyRid}`);
  }
  const allEntries: Array<{ path: string; bytes: Buffer }> = [
    { path: "ontology.json", bytes: await readFile(join(osdkDir, "ontology.json")) },
    {
      path: "ontology-metadata.json",
      bytes: await readFile(join(osdkDir, "ontology-metadata.json")),
    },
  ];
  for (const entry of manifest.files) {
    const bytes = await readFile(join(osdkDir, entry.path));
    const actualSha = createHash("sha256").update(bytes).digest("hex");
    if (actualSha !== entry.sha256) {
      throw new Error(`SDK file digest mismatch for ${entry.path}`);
    }
    allEntries.push({ path: entry.path, bytes });
  }
  allEntries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const hash = createHash("sha256");
  for (const { path, bytes } of allEntries) {
    hash.update(`${path}\0${bytes.length}\0`).update(bytes);
  }
  const actualDigest = hash.digest("hex");
  if (actualDigest !== manifest.sdkSha256) {
    throw new Error(
      `Combined SDK SHA-256 mismatch: expected ${manifest.sdkSha256}, got ${actualDigest}`,
    );
  }
  return { sdkSha256: manifest.sdkSha256, fileCount: manifest.fileCount };
}

export async function runOsdkCli(argv: readonly string[]): Promise<Record<string, unknown>> {
  const { command, flags } = parseCliArgs(argv);

  if (command === "help" || flags.has("help")) {
    return {
      ontologyRid: ONTOLOGY_RID,
      ontologyApiName: ONTOLOGY_API_NAME,
      version: STATES_VERSION,
      blueprint: BLUEPRINT_PARITY,
      policy: GREEN_CROSS_POLICY,
      commands: ["help", "status", "validate"],
    };
  }

  if (command === "status") {
    const hygiene = await runHygieneCheck(repoRoot);
    const sdk = await verifySdkManifestIntegrity();
    return {
      ok: hygiene.ok,
      ontologyRid: ONTOLOGY_RID,
      ontologyApiName: ONTOLOGY_API_NAME,
      blueprint: hygiene.blueprint,
      hygiene: {
        shellScripts: hygiene.shellScripts.length,
        mjsFiles: hygiene.mjsFiles.length,
        npmLockfiles: hygiene.npmLockfiles.length,
      },
      sdk,
      policy: GREEN_CROSS_POLICY,
    };
  }

  if (command === "validate") {
    const hygiene = await runHygieneCheck(repoRoot);
    if (!hygiene.ok) {
      throw new Error(`Hygiene check failed: ${hygiene.errors.join("; ")}`);
    }
    const sdk = await verifySdkManifestIntegrity();
    const corpus = await verifyCorpus(repoRoot);
    if (!corpus.ok) {
      throw new Error(`Corpus verification failed: ${corpus.errors.slice(0, 5).join("; ")}`);
    }

    const pilotPlan = await planPilotRun(parsePilotArgs(["--dry-run"]));
    const uploadPlan = await planStateRecordUpload(parseUploadArgs(["--dry-run"]));

    const runtime = createStatesOsdkRuntime();
    const now = new Date().toISOString();
    const plane = getStringFlag(
      flags,
      "plane",
      process.platform === "linux" ? "awai-vm-linux" : "local-node24",
    ) as ExecutionPlane;

    const catalogId = `states-${plane}-${sdk.sdkSha256.slice(0, 12)}`;
    const catalogRes = await executeWithGovernance(
      runtime,
      "register-state-catalog",
      {
        catalogId,
        blueprintId: corpus.blueprint.id,
        name: corpus.blueprint.name,
        isicRev5: corpus.blueprint.isicRev5,
        domain: corpus.blueprint.domain,
        executionPlane: plane,
        countryDirCount: corpus.census.countryDirCount,
        appviewDirCount: corpus.census.appviewDirCount,
        ndjsonFileCount: corpus.census.ndjsonFileCount,
        bpmnFileCount: corpus.census.bpmnFileCount,
        zeroShellAndMjsVerified: true,
        egressPermitted: false,
        verifiedAt: now,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const manifestId = `manifest-${corpus.cidManifest.manifestSha256.slice(0, 12)}`;
    const manifestRes = await executeWithGovernance(
      runtime,
      "verify-yataverse-manifest",
      {
        manifestId,
        catalogId,
        fixedVectorCid: corpus.cidManifest.fixedVectorCid,
        fileCount: corpus.cidManifest.fileCount,
        ndjsonFileCount: corpus.cidManifest.ndjsonFileCount,
        totalBytes: corpus.cidManifest.totalBytes,
        totalRows: corpus.cidManifest.totalRows,
        receiptCount: corpus.cidManifest.receiptCount,
        verifiedReceiptCount: corpus.cidManifest.verifiedReceiptCount,
        manifestSha256: corpus.cidManifest.manifestSha256,
        egressPermitted: false,
        verifiedAt: now,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const sampleRel = "data/gov/jpn/ministry.ndjson";
    const sampleBuf = await readFile(join(repoRoot, sampleRel));
    const datasetRes = await executeWithGovernance(
      runtime,
      "record-corpus-dataset",
      {
        datasetId: "jpn-ministry",
        manifestId,
        countryIso: "jpn",
        kind: "ministry",
        relativePath: sampleRel,
        byteCount: sampleBuf.length,
        rowCount: countNonEmptyLines(sampleBuf),
        sha256: sha256Hex(sampleBuf),
        cid: computeRawCidV1(sampleBuf),
        receiptVerified: true,
        egressPermitted: false,
        recordedAt: now,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const bpmnRes = await executeWithGovernance(
      runtime,
      "record-bpmn-validation",
      {
        validationId: `bpmn-${corpus.bpmn.censusSha256.slice(0, 12)}`,
        catalogId,
        tool: corpus.bpmn.tool,
        fileCount: corpus.bpmn.fileCount,
        wellFormedCount: corpus.bpmn.wellFormedCount,
        malformedCount: corpus.bpmn.malformedCount,
        driftCount: corpus.bpmn.driftCount,
        censusSha256: corpus.bpmn.censusSha256,
        egressPermitted: false,
        validatedAt: now,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const pilotRes = await executeWithGovernance(
      runtime,
      "record-pilot-execution-run",
      {
        runId: `pilot-dry-run-${plane}`,
        catalogId,
        scriptKind: "adm2-pilot-codex-run",
        model: pilotPlan.model,
        parallelWorkers: pilotPlan.parallel,
        targetCount: pilotPlan.plannedCount,
        plannedCount: pilotPlan.plannedCount,
        succeededCount: 0,
        failedCount: 0,
        dryRunOnly: true,
        egressPermitted: false,
        executedAt: now,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const uploadRes = await executeWithGovernance(
      runtime,
      "record-pilot-execution-run",
      {
        runId: `upload-dry-run-${plane}`,
        catalogId,
        scriptKind: "upload-state-records",
        model: "atproto-putRecord",
        parallelWorkers: 1,
        targetCount: uploadPlan.totalDiscovered,
        plannedCount: uploadPlan.plannedCount,
        succeededCount: 0,
        failedCount: 0,
        dryRunOnly: true,
        egressPermitted: false,
        executedAt: now,
      },
      "VALIDATE_AND_EXECUTE",
    );

    const allExecuted = [
      catalogRes,
      manifestRes,
      datasetRes,
      bpmnRes,
      pilotRes,
      uploadRes,
    ].every((r) => r.validation.validationResult === "VALID" && r.execution?.executed === true);

    if (!allExecuted) {
      throw new Error(
        `OSDK validate failed: ${JSON.stringify({
          catalogRes,
          manifestRes,
          datasetRes,
          bpmnRes,
          pilotRes,
          uploadRes,
        })}`,
      );
    }

    return {
      ok: true,
      ontologyRid: ONTOLOGY_RID,
      executionPlane: plane,
      sdkSha256: sdk.sdkSha256,
      sdkFileCount: sdk.fileCount,
      corpus: {
        countryDirCount: corpus.census.countryDirCount,
        manifestFileCount: corpus.cidManifest.fileCount,
        verifiedReceiptCount: corpus.cidManifest.verifiedReceiptCount,
        bpmnFileCount: corpus.bpmn.fileCount,
        bpmnWellFormedCount: corpus.bpmn.wellFormedCount,
        bpmnMalformedCount: corpus.bpmn.malformedCount,
      },
      receipts: {
        registerStateCatalog: catalogRes.execution?.receiptId,
        verifyYataverseManifest: manifestRes.execution?.receiptId,
        recordCorpusDataset: datasetRes.execution?.receiptId,
        recordBpmnValidation: bpmnRes.execution?.receiptId,
        recordPilotRun: pilotRes.execution?.receiptId,
        recordUploadRun: uploadRes.execution?.receiptId,
      },
    };
  }

  throw new Error(`Unknown osdk command "${command}". Run with --help for usage.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await runOsdkCli(process.argv.slice(2));
  console.log(JSON.stringify(result, null, 2));
}
