import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { runOsdkCli, verifySdkManifestIntegrity } from "./cli.mts";
import {
  BLUEPRINT_PARITY,
  CORPUS_BASELINE,
  ONTOLOGY_RID,
} from "./constants.mts";
import {
  $Objects,
  assertSafeEndpoint,
  computeActionDigest,
  createStatesOsdkRuntime,
  runGovernedAction,
} from "./runtime.mts";

const NOW = "2026-12-12T00:00:00.000Z";
const SHA_A = "a".repeat(64);
const SHA_B = "b".repeat(64);
const VALID_CID = CORPUS_BASELINE.fixedVectorCid;

function baseCatalogParams() {
  return {
    catalogId: "states-test-catalog",
    blueprintId: BLUEPRINT_PARITY.id,
    name: BLUEPRINT_PARITY.name,
    isicRev5: BLUEPRINT_PARITY.isicRev5,
    domain: BLUEPRINT_PARITY.domain,
    executionPlane: "local-node24",
    countryDirCount: CORPUS_BASELINE.countryDirCount,
    appviewDirCount: CORPUS_BASELINE.appviewDirCount,
    ndjsonFileCount: CORPUS_BASELINE.ndjsonFileCount,
    bpmnFileCount: CORPUS_BASELINE.bpmnFileCount,
    zeroShellAndMjsVerified: true,
    egressPermitted: false,
    verifiedAt: NOW,
  };
}

test("endpoint guard rejects non-loopback, forbidden gftd hosts, and reserved port 8788", () => {
  assert.equal(assertSafeEndpoint("http://127.0.0.1:18928").hostname, "127.0.0.1");
  assert.throws(() => assertSafeEndpoint("https://example.com"), /OSDK_NON_LOOPBACK_REFUSED/);
  assert.throws(() => assertSafeEndpoint("https://api.gftd.co.jp"), /OSDK_FORBIDDEN_HOST/);
  assert.throws(
    () => assertSafeEndpoint("http://127.0.0.1:8788"),
    /OSDK_RESERVED_PORT_8788_REFUSED/,
  );
});

test("OSDK enforces VALIDATE_ONLY -> VALIDATE_AND_EXECUTE ticket chain and link integrity", async () => {
  const storageDir = await mkdtemp(join(tmpdir(), "states-osdk-test-"));
  const storagePath = join(storageDir, "store.json");
  try {
    const runtime = createStatesOsdkRuntime({ storagePath });
    const catalogParams = baseCatalogParams();

    // Direct execute without prior VALIDATE_ONLY must fail closed
    const skipped = await runGovernedAction(
      runtime,
      "register-state-catalog",
      {
        ...catalogParams,
        dryRunVerified: true,
        status: "verified",
      },
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(skipped.validationResult, "INVALID");
    assert.equal(skipped.executed, false);
    assert.match(skipped.failureMessages.join(" "), /MISSING_VALIDATE_ONLY_TICKET/);

    // VALIDATE_ONLY issues ticket
    const vCatalog = await runGovernedAction(
      runtime,
      "register-state-catalog",
      {
        ...catalogParams,
        dryRunVerified: false,
        status: "validated",
      },
      "VALIDATE_ONLY",
    );
    assert.equal(vCatalog.validationResult, "VALID");
    assert.equal(vCatalog.executed, false);
    assert.equal(runtime.hasValidationTicket(vCatalog.validationDigest), true);

    // VALIDATE_AND_EXECUTE succeeds with ticket
    const eCatalog = await runGovernedAction(
      runtime,
      "register-state-catalog",
      {
        ...catalogParams,
        dryRunVerified: true,
        validationDigest: vCatalog.validationDigest,
        status: "verified",
      },
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(eCatalog.validationResult, "VALID");
    assert.equal(eCatalog.executed, true);

    // Verify YataverseManifest linked to catalog
    const manifestParams = {
      manifestId: "manifest-test-001",
      catalogId: "states-test-catalog",
      fixedVectorCid: CORPUS_BASELINE.fixedVectorCid,
      fileCount: CORPUS_BASELINE.manifestFileCount,
      ndjsonFileCount: CORPUS_BASELINE.ndjsonFileCount,
      totalBytes: CORPUS_BASELINE.manifestTotalBytes,
      totalRows: CORPUS_BASELINE.manifestTotalRows,
      receiptCount: CORPUS_BASELINE.manifestFileCount,
      verifiedReceiptCount: CORPUS_BASELINE.manifestFileCount,
      manifestSha256: SHA_A,
      egressPermitted: false,
      verifiedAt: NOW,
    };
    const vManifest = await runGovernedAction(
      runtime,
      "verify-yataverse-manifest",
      { ...manifestParams, dryRunVerified: false, status: "validated" },
      "VALIDATE_ONLY",
    );
    assert.equal(vManifest.validationResult, "VALID");
    const eManifest = await runGovernedAction(
      runtime,
      "verify-yataverse-manifest",
      {
        ...manifestParams,
        dryRunVerified: true,
        validationDigest: vManifest.validationDigest,
        status: "verified",
      },
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(eManifest.executed, true);

    // Record CorpusDataset linked to manifest
    const datasetParams = {
      datasetId: "jpn-ministry-test",
      manifestId: "manifest-test-001",
      countryIso: "jpn",
      kind: "ministry",
      relativePath: "data/gov/jpn/ministry.ndjson",
      byteCount: 1234,
      rowCount: 42,
      sha256: SHA_B,
      cid: VALID_CID,
      receiptVerified: true,
      egressPermitted: false,
      recordedAt: NOW,
    };
    const vDataset = await runGovernedAction(
      runtime,
      "record-corpus-dataset",
      { ...datasetParams, dryRunVerified: false, status: "validated" },
      "VALIDATE_ONLY",
    );
    assert.equal(vDataset.validationResult, "VALID");
    const eDataset = await runGovernedAction(
      runtime,
      "record-corpus-dataset",
      {
        ...datasetParams,
        dryRunVerified: true,
        validationDigest: vDataset.validationDigest,
        status: "verified",
      },
      "VALIDATE_AND_EXECUTE",
    );
    assert.equal(eDataset.executed, true);

    // Query back through @osdk/client
    const loadedCatalog = await runtime
      .client($Objects.StateRegistryCatalog)
      .fetchOne("states-test-catalog");
    assert.equal(loadedCatalog.blueprintId, "states");
    assert.equal(loadedCatalog.isicRev5, "6390");

    const manifestsPage = await runtime.client($Objects.YataverseManifest).fetchPage();
    assert.equal(manifestsPage.data.length, 1);
    assert.equal(manifestsPage.data[0].fileCount, 857);

    // Verify persistence across reload
    const reloaded = createStatesOsdkRuntime({ storagePath });
    const snapshot = reloaded.getSnapshot();
    assert.ok(snapshot.objects.StateRegistryCatalog["states-test-catalog"]);
    assert.ok(snapshot.objects.YataverseManifest["manifest-test-001"]);
    assert.ok(snapshot.objects.CorpusDataset["jpn-ministry-test"]);
  } finally {
    await rm(storageDir, { recursive: true, force: true });
  }
});

test("OSDK fail-closed guards reject egress=true, secret leaks, blueprint mismatch, CID mismatch, and BPMN drift", async () => {
  const runtime = createStatesOsdkRuntime();

  // Egress=true rejected (ADR-2608130100)
  const egressBad = await runGovernedAction(
    runtime,
    "register-state-catalog",
    {
      ...baseCatalogParams(),
      egressPermitted: true,
      dryRunVerified: false,
      status: "validated",
    },
    "VALIDATE_ONLY",
  );
  assert.equal(egressBad.validationResult, "INVALID");
  assert.match(egressBad.failureMessages.join(" "), /GREEN_CROSS_EGRESS_VIOLATION/);

  // Credential leak rejected (ADR-0093)
  const syntheticPat = ["ghp", "0".repeat(36)].join("_");
  const secretBad = await runGovernedAction(
    runtime,
    "register-state-catalog",
    {
      ...baseCatalogParams(),
      catalogId: syntheticPat,
      dryRunVerified: false,
      status: "validated",
    },
    "VALIDATE_ONLY",
  );
  assert.equal(secretBad.validationResult, "INVALID");
  assert.match(secretBad.failureMessages.join(" "), /ADR_0093_CREDENTIAL_LEAK/);

  // Blueprint ISIC mismatch rejected
  const isicBad = await runGovernedAction(
    runtime,
    "register-state-catalog",
    {
      ...baseCatalogParams(),
      isicRev5: "9999",
      dryRunVerified: false,
      status: "validated",
    },
    "VALIDATE_ONLY",
  );
  assert.equal(isicBad.validationResult, "INVALID");
  assert.match(isicBad.failureMessages.join(" "), /BLUEPRINT_PARITY_MISMATCH/);

  // Register valid catalog first so we can test child actions
  const catValid = await runGovernedAction(
    runtime,
    "register-state-catalog",
    { ...baseCatalogParams(), dryRunVerified: false, status: "validated" },
    "VALIDATE_ONLY",
  );
  await runGovernedAction(
    runtime,
    "register-state-catalog",
    {
      ...baseCatalogParams(),
      dryRunVerified: true,
      validationDigest: catValid.validationDigest,
      status: "verified",
    },
    "VALIDATE_AND_EXECUTE",
  );

  // Wrong fixed CID vector rejected
  const cidBad = await runGovernedAction(
    runtime,
    "verify-yataverse-manifest",
    {
      manifestId: "m-bad",
      catalogId: "states-test-catalog",
      fixedVectorCid: "bafkreiwrongvector000000000000000000000000000000000000000000",
      fileCount: 857,
      ndjsonFileCount: 856,
      totalBytes: 1563431,
      totalRows: 3807,
      receiptCount: 857,
      verifiedReceiptCount: 857,
      manifestSha256: SHA_A,
      egressPermitted: false,
      dryRunVerified: false,
      status: "validated",
      verifiedAt: NOW,
    },
    "VALIDATE_ONLY",
  );
  assert.equal(cidBad.validationResult, "INVALID");
  assert.match(cidBad.failureMessages.join(" "), /CID_FIXED_VECTOR_MISMATCH/);

  // BPMN drift > 0 rejected
  const bpmnDrift = await runGovernedAction(
    runtime,
    "record-bpmn-validation",
    {
      validationId: "bpmn-bad",
      catalogId: "states-test-catalog",
      tool: "xmllint",
      fileCount: 3287,
      wellFormedCount: 832,
      malformedCount: 2455,
      driftCount: 1,
      censusSha256: SHA_A,
      egressPermitted: false,
      dryRunVerified: false,
      status: "validated",
      validatedAt: NOW,
    },
    "VALIDATE_ONLY",
  );
  assert.equal(bpmnDrift.validationResult, "INVALID");
  assert.match(bpmnDrift.failureMessages.join(" "), /BPMN_DRIFT_DETECTED/);

  // Pilot dryRunOnly=false rejected
  const pilotLive = await runGovernedAction(
    runtime,
    "record-pilot-execution-run",
    {
      runId: "pilot-bad",
      catalogId: "states-test-catalog",
      scriptKind: "adm2-pilot-codex-run",
      model: "gpt-5.3-spark",
      parallelWorkers: 4,
      targetCount: 10,
      plannedCount: 10,
      succeededCount: 0,
      failedCount: 0,
      dryRunOnly: false,
      egressPermitted: false,
      dryRunVerified: false,
      status: "validated",
      executedAt: NOW,
    },
    "VALIDATE_ONLY",
  );
  assert.equal(pilotLive.validationResult, "INVALID");
  assert.match(pilotLive.failureMessages.join(" "), /GREEN_CROSS_DRY_RUN_REQUIRED/);
});

test("SDK manifest integrity and OSDK CLI validate execute end-to-end against real repo corpus", async () => {
  const sdk = await verifySdkManifestIntegrity();
  assert.match(sdk.sdkSha256, /^[0-9a-f]{64}$/);
  assert.ok(sdk.fileCount > 0);

  const digest1 = computeActionDigest("register-state-catalog", baseCatalogParams());
  const digest2 = computeActionDigest("register-state-catalog", {
    ...baseCatalogParams(),
    executionMode: "VALIDATE_AND_EXECUTE",
    dryRunVerified: true,
    status: "verified",
  });
  assert.equal(digest1, digest2);

  const res = await runOsdkCli(["validate"]);
  assert.equal(res.ok, true);
  assert.equal(res.ontologyRid, ONTOLOGY_RID);
  assert.equal(res.sdkSha256, sdk.sdkSha256);
});
