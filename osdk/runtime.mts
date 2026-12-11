import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createClient, type Client } from "@osdk/client";
import {
  BLUEPRINT_PARITY,
  BPMN_VALIDATOR_TOOLS,
  CORPUS_BASELINE,
  CORPUS_KINDS,
  EXECUTION_PLANES,
  GREEN_CROSS_POLICY,
  ONTOLOGY_API_NAME,
  OPERATION_STATUSES,
  PILOT_SCRIPT_KINDS,
  type ExecutionMode,
} from "./constants.mts";
import {
  $Actions,
  $Objects,
  $ontologyRid,
  recordBpmnValidation,
  recordCorpusDataset,
  recordPilotExecutionRun,
  registerStateCatalog,
  verifyYataverseManifest,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;

export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const ONTOLOGY_RID = $ontologyRid;

const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const RAW_CID_V1_RE = /^b[a-z2-7]{50,}$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;

const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "private-key-pem", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "server-key-marker", re: /\b(?:server[_-]?key|api[_-]?secret|signing[_-]?key|bearer[_-]?secret)\s*[:=]/i },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export type ValidationCriterion = {
  configuredFailureMessage?: string;
  result: "VALID" | "INVALID";
};

export type FoundryValidationResult = {
  result: "VALID" | "INVALID";
  submissionCriteria: ValidationCriterion[];
  parameters: Record<
    string,
    {
      result: "VALID" | "INVALID";
      evaluatedConstraints: Array<{ type: string; failureMessage?: string }>;
      required: boolean;
    }
  >;
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export type StoreSnapshot = {
  objects: Record<string, Record<string, StoredObject>>;
};

export type ActionBinding = {
  kind: "upsert";
  objectType:
    | "StateRegistryCatalog"
    | "YataverseManifest"
    | "CorpusDataset"
    | "BpmnArtifactValidation"
    | "PilotExecutionRun";
  primaryKey: string;
};

export const ACTION_BINDINGS = {
  "register-state-catalog": {
    kind: "upsert",
    objectType: "StateRegistryCatalog",
    primaryKey: "catalogId",
  },
  "verify-yataverse-manifest": {
    kind: "upsert",
    objectType: "YataverseManifest",
    primaryKey: "manifestId",
  },
  "record-corpus-dataset": {
    kind: "upsert",
    objectType: "CorpusDataset",
    primaryKey: "datasetId",
  },
  "record-bpmn-validation": {
    kind: "upsert",
    objectType: "BpmnArtifactValidation",
    primaryKey: "validationId",
  },
  "record-pilot-execution-run": {
    kind: "upsert",
    objectType: "PilotExecutionRun",
    primaryKey: "runId",
  },
} as const satisfies Record<string, ActionBinding>;

export type ActionApiName = keyof typeof ACTION_BINDINGS;

export function assertSafeEndpoint(endpointUrl: string): URL {
  const parsed = new URL(endpointUrl);
  const host = parsed.hostname.toLowerCase();
  if (FORBIDDEN_HOST_RE.test(host)) {
    throw new Error(`OSDK_FORBIDDEN_HOST: ${host}`);
  }
  if (host !== "127.0.0.1" && host !== "localhost" && host !== "::1" && host !== "[::1]") {
    throw new Error(`OSDK_NON_LOOPBACK_REFUSED: ${endpointUrl}`);
  }
  if (parsed.port === String(GREEN_CROSS_POLICY.reservedPort)) {
    throw new Error(
      "OSDK_RESERVED_PORT_8788_REFUSED: never bind or mutate Yataverse OSDK port 8788",
    );
  }
  return parsed;
}

function canonicalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalizeValue(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const child = (value as Record<string, unknown>)[key];
      if (child !== undefined) {
        sorted[key] = canonicalizeValue(child);
      }
    }
    return sorted;
  }
  return value;
}

export function computeActionDigest(
  actionApiName: string,
  parameters: Record<string, unknown>,
): string {
  const normalized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(parameters)) {
    if (
      key === "executionMode" ||
      key === "dryRunVerified" ||
      key === "validationDigest" ||
      key === "status"
    ) {
      continue;
    }
    if (value !== undefined) {
      normalized[key] = value;
    }
  }
  const canonical = JSON.stringify({
    actionApiName,
    parameters: canonicalizeValue(normalized),
  });
  return createHash("sha256").update(canonical).digest("hex");
}

function scanSecurityText(text: string, fieldName: string, failures: string[]): void {
  if (FORBIDDEN_HOST_RE.test(text)) {
    failures.push(`FORBIDDEN_GFTD_HOST in "${fieldName}"`);
  }
  for (const pattern of SECRET_LEAK_PATTERNS) {
    if (pattern.re.test(text)) {
      failures.push(`ADR_0093_CREDENTIAL_LEAK (${pattern.name}) in "${fieldName}"`);
    }
  }
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  params: Record<string, unknown>,
  mode: ExecutionMode,
  objects: Record<string, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];
  const str = (key: string) => (typeof params[key] === "string" ? params[key] : "");
  const num = (key: string) => (typeof params[key] === "number" ? params[key] : Number.NaN);

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") {
      scanSecurityText(value, key, failures);
    }
  }

  if (params.egressPermitted !== false) {
    failures.push("GREEN_CROSS_EGRESS_VIOLATION (ADR-2608130100): egressPermitted must be false");
  }

  const status = str("status");
  if (!OPERATION_STATUSES.includes(status as (typeof OPERATION_STATUSES)[number])) {
    failures.push(`invalid status "${status}"`);
  }

  const digest = str("validationDigest");
  if (!SHA256_HEX_RE.test(digest)) {
    failures.push("validationDigest must be 64 lowercase hex chars");
  }

  if (mode === "VALIDATE_AND_EXECUTE" && params.dryRunVerified !== true) {
    failures.push("VALIDATE_AND_EXECUTE requires dryRunVerified=true after VALIDATE_ONLY");
  }

  if (actionApiName === "register-state-catalog") {
    if (str("blueprintId") !== BLUEPRINT_PARITY.id) {
      failures.push(
        `BLUEPRINT_PARITY_MISMATCH: blueprintId must be "${BLUEPRINT_PARITY.id}" (got "${str("blueprintId")}")`,
      );
    }
    if (str("name") !== BLUEPRINT_PARITY.name) {
      failures.push(`BLUEPRINT_PARITY_MISMATCH: name does not match blueprint.edn`);
    }
    if (str("isicRev5") !== BLUEPRINT_PARITY.isicRev5) {
      failures.push(
        `BLUEPRINT_PARITY_MISMATCH: isicRev5 must be "${BLUEPRINT_PARITY.isicRev5}" (got "${str("isicRev5")}")`,
      );
    }
    if (str("domain") !== BLUEPRINT_PARITY.domain) {
      failures.push(
        `BLUEPRINT_PARITY_MISMATCH: domain must be "${BLUEPRINT_PARITY.domain}" (got "${str("domain")}")`,
      );
    }
    if (!EXECUTION_PLANES.includes(str("executionPlane") as (typeof EXECUTION_PLANES)[number])) {
      failures.push(`invalid executionPlane "${str("executionPlane")}"`);
    }
    if (params.zeroShellAndMjsVerified !== true) {
      failures.push("ZERO_SHELL_AND_MJS_REQUIRED: zeroShellAndMjsVerified must be true");
    }
    for (const field of [
      "countryDirCount",
      "appviewDirCount",
      "ndjsonFileCount",
      "bpmnFileCount",
    ]) {
      const value = num(field);
      if (!Number.isInteger(value) || value < 1) {
        failures.push(`${field} must be a positive integer`);
      }
    }
  } else if (actionApiName === "verify-yataverse-manifest") {
    if (str("fixedVectorCid") !== CORPUS_BASELINE.fixedVectorCid) {
      failures.push(
        `CID_FIXED_VECTOR_MISMATCH: expected "${CORPUS_BASELINE.fixedVectorCid}", got "${str("fixedVectorCid")}"`,
      );
    }
    if (!SHA256_HEX_RE.test(str("manifestSha256"))) {
      failures.push("manifestSha256 must be 64 lowercase hex chars");
    }
    const fileCount = num("fileCount");
    const ndjsonFileCount = num("ndjsonFileCount");
    const totalBytes = num("totalBytes");
    const totalRows = num("totalRows");
    const receiptCount = num("receiptCount");
    const verifiedReceiptCount = num("verifiedReceiptCount");
    if (!Number.isInteger(fileCount) || fileCount < 1) {
      failures.push("fileCount must be a positive integer");
    }
    if (!Number.isInteger(ndjsonFileCount) || ndjsonFileCount < 0 || ndjsonFileCount > fileCount) {
      failures.push("ndjsonFileCount must be an integer in [0, fileCount]");
    }
    if (!Number.isInteger(totalBytes) || totalBytes < 1) {
      failures.push("totalBytes must be a positive integer");
    }
    if (!Number.isInteger(totalRows) || totalRows < 0) {
      failures.push("totalRows must be a non-negative integer");
    }
    if (!Number.isInteger(receiptCount) || receiptCount !== fileCount) {
      failures.push(`YATAVERSE_RECEIPT_PARITY: receiptCount (${receiptCount}) must equal fileCount (${fileCount})`);
    }
    if (!Number.isInteger(verifiedReceiptCount) || verifiedReceiptCount !== receiptCount) {
      failures.push(
        `YATAVERSE_RECEIPT_UNVERIFIED: verifiedReceiptCount (${verifiedReceiptCount}) must equal receiptCount (${receiptCount})`,
      );
    }
    const catalogId = str("catalogId");
    if (!objects.StateRegistryCatalog?.[catalogId]) {
      failures.push(`LINK_INTEGRITY_VIOLATION: StateRegistryCatalog "${catalogId}" does not exist`);
    }
  } else if (actionApiName === "record-corpus-dataset") {
    const kind = str("kind");
    if (!CORPUS_KINDS.includes(kind as (typeof CORPUS_KINDS)[number])) {
      failures.push(`invalid kind "${kind}"`);
    }
    if (str("countryIso").trim().length === 0) {
      failures.push("countryIso must be non-empty");
    }
    const relPath = str("relativePath");
    if (relPath.trim().length === 0 || relPath.includes("..")) {
      failures.push(`invalid relativePath "${relPath}"`);
    }
    if (!SHA256_HEX_RE.test(str("sha256"))) {
      failures.push("sha256 must be 64 lowercase hex chars");
    }
    if (!RAW_CID_V1_RE.test(str("cid"))) {
      failures.push(`invalid CIDv1 raw identifier "${str("cid")}"`);
    }
    if (!Number.isInteger(num("byteCount")) || num("byteCount") < 1) {
      failures.push("byteCount must be a positive integer");
    }
    if (!Number.isInteger(num("rowCount")) || num("rowCount") < 0) {
      failures.push("rowCount must be a non-negative integer");
    }
    if (params.receiptVerified !== true) {
      failures.push("YATAVERSE_RECEIPT_REQUIRED: receiptVerified must be true");
    }
    const manifestId = str("manifestId");
    if (!objects.YataverseManifest?.[manifestId]) {
      failures.push(`LINK_INTEGRITY_VIOLATION: YataverseManifest "${manifestId}" does not exist`);
    }
  } else if (actionApiName === "record-bpmn-validation") {
    if (!BPMN_VALIDATOR_TOOLS.includes(str("tool") as (typeof BPMN_VALIDATOR_TOOLS)[number])) {
      failures.push(`invalid BPMN validator tool "${str("tool")}"`);
    }
    if (!SHA256_HEX_RE.test(str("censusSha256"))) {
      failures.push("censusSha256 must be 64 lowercase hex chars");
    }
    const fileCount = num("fileCount");
    const wellFormedCount = num("wellFormedCount");
    const malformedCount = num("malformedCount");
    const driftCount = num("driftCount");
    if (
      !Number.isInteger(fileCount) ||
      !Number.isInteger(wellFormedCount) ||
      !Number.isInteger(malformedCount) ||
      fileCount < 1 ||
      wellFormedCount < 0 ||
      malformedCount < 0 ||
      wellFormedCount + malformedCount !== fileCount
    ) {
      failures.push("BPMN count invariant failed: wellFormedCount + malformedCount must equal fileCount");
    }
    if (!Number.isInteger(driftCount) || driftCount !== 0) {
      failures.push(`BPMN_DRIFT_DETECTED: driftCount must be 0 (got ${driftCount})`);
    }
    const catalogId = str("catalogId");
    if (!objects.StateRegistryCatalog?.[catalogId]) {
      failures.push(`LINK_INTEGRITY_VIOLATION: StateRegistryCatalog "${catalogId}" does not exist`);
    }
  } else if (actionApiName === "record-pilot-execution-run") {
    if (
      !PILOT_SCRIPT_KINDS.includes(str("scriptKind") as (typeof PILOT_SCRIPT_KINDS)[number])
    ) {
      failures.push(`invalid scriptKind "${str("scriptKind")}"`);
    }
    if (str("model").trim().length === 0) {
      failures.push("model must be non-empty");
    }
    const parallelWorkers = num("parallelWorkers");
    if (!Number.isInteger(parallelWorkers) || parallelWorkers < 1 || parallelWorkers > 16) {
      failures.push("parallelWorkers must be an integer in [1, 16]");
    }
    const targetCount = num("targetCount");
    const plannedCount = num("plannedCount");
    const succeededCount = num("succeededCount");
    const failedCount = num("failedCount");
    for (const [k, v] of [
      ["targetCount", targetCount],
      ["plannedCount", plannedCount],
      ["succeededCount", succeededCount],
      ["failedCount", failedCount],
    ] as const) {
      if (!Number.isInteger(v) || v < 0) {
        failures.push(`${k} must be a non-negative integer`);
      }
    }
    if (params.dryRunOnly !== true) {
      failures.push("GREEN_CROSS_DRY_RUN_REQUIRED: pilot OSDK runs without egress must set dryRunOnly=true");
    }
    if (succeededCount + failedCount > targetCount) {
      failures.push("succeededCount + failedCount cannot exceed targetCount");
    }
    const catalogId = str("catalogId");
    if (!objects.StateRegistryCatalog?.[catalogId]) {
      failures.push(`LINK_INTEGRITY_VIOLATION: StateRegistryCatalog "${catalogId}" does not exist`);
    }
  }

  return failures;
}

type OntologyMetadataShape = {
  ontology: Record<string, unknown>;
  objectTypes: Record<
    string,
    {
      objectType: {
        apiName: string;
        primaryKey: string;
        titleProperty: string;
      };
    }
  >;
  actionTypes: Record<string, { apiName: string }>;
};

export interface StatesOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly requests: Array<{ method: string; path: string; body?: unknown }>;
  readonly getSnapshot: () => StoreSnapshot;
  readonly hasValidationTicket: (digest: string) => boolean;
}

export function createStatesOsdkRuntime(options?: {
  metadataPath?: string;
  storagePath?: string;
  endpointUrl?: string;
  token?: string;
}): StatesOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18928";
  assertSafeEndpoint(endpointUrl);

  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataShape;

  const objects: Record<string, Record<string, StoredObject>> = {
    StateRegistryCatalog: {},
    YataverseManifest: {},
    CorpusDataset: {},
    BpmnArtifactValidation: {},
    PilotExecutionRun: {},
  };

  if (options?.storagePath && existsSync(options.storagePath)) {
    const saved = JSON.parse(readFileSync(options.storagePath, "utf8")) as StoreSnapshot;
    for (const [typeName, entries] of Object.entries(saved.objects ?? {})) {
      objects[typeName] = { ...(objects[typeName] ?? {}), ...entries };
    }
  }

  const persist = () => {
    if (!options?.storagePath) return;
    mkdirSync(dirname(options.storagePath), { recursive: true });
    const tmpPath = `${options.storagePath}.${process.pid}.tmp`;
    writeFileSync(tmpPath, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmpPath, options.storagePath);
  };

  const validationTickets = new Map<string, { actionApiName: string; validatedAt: string }>();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const actionMetaByApiName = new Map<string, OntologyMetadataShape["actionTypes"][string]>();
  for (const [key, value] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, value);
    actionMetaByApiName.set(value.apiName, value);
  }

  const jsonResponse = (payload: unknown, status = 200) =>
    new Response(JSON.stringify(payload), {
      status,
      headers: { "content-type": "application/json" },
    });

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl = input instanceof Request ? input.url : String(input);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]);
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 100;
      let targetType = "";
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        targetType = objectSet.objectType;
        rows = Object.values(objects[targetType] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          targetType = inner.objectType;
          rows = Object.values(objects[targetType] ?? {});
        }
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (where?.type === "eq" && typeof where.field === "string") {
          rows = rows.filter((row) => row[where.field!] === where.value);
        }
      } else if (objectSet?.type === "searchAround") {
        const link = String(objectSet.link ?? "");
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const filterIds = new Set<string>();
        if (inner?.type === "static" && Array.isArray(inner.objects)) {
          for (const item of inner.objects) {
            if (typeof item === "string") filterIds.add(item);
          }
        }
        if (link === "manifests") {
          rows = Object.values(objects.YataverseManifest ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.catalogId ?? "")),
          );
        } else if (link === "datasets") {
          rows = Object.values(objects.CorpusDataset ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.manifestId ?? "")),
          );
        } else if (link === "bpmnValidations") {
          rows = Object.values(objects.BpmnArtifactValidation ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.catalogId ?? "")),
          );
        } else if (link === "pilotRuns") {
          rows = Object.values(objects.PilotExecutionRun ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.catalogId ?? "")),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding: ActionBinding | undefined = resolvedApiName
        ? ACTION_BINDINGS[resolvedApiName]
        : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, mode, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(computedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            "MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE",
          );
        }
      }

      const validation: FoundryValidationResult = {
        result: failures.length === 0 ? "VALID" : "INVALID",
        submissionCriteria:
          failures.length === 0
            ? [{ result: "VALID" }]
            : failures.map((msg) => ({ result: "INVALID", configuredFailureMessage: msg })),
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        if (validation.result === "VALID") {
          validationTickets.set(computedDigest, {
            actionApiName: resolvedApiName,
            validatedAt: new Date().toISOString(),
          });
        }
        return jsonResponse({ validation });
      }

      if (validation.result === "INVALID") {
        return jsonResponse({ validation });
      }

      const objMeta = metadata.objectTypes[binding.objectType]?.objectType;
      const pk = String(parameters[binding.primaryKey] ?? "");
      const titleProp = objMeta?.titleProperty ?? binding.primaryKey;
      const stored: StoredObject = {
        ...parameters,
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: String(parameters[titleProp] ?? pk),
      };
      objects[binding.objectType][pk] = stored;
      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: [{ type: "addObject", primaryKey: pk, objectType: binding.objectType }],
          addedObjectCount: 1,
          modifiedObjectsCount: 0,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse({ errorCode: "NOT_FOUND", errorName: "NotFound" }, 404);
  };

  const client = createClient(
    endpointUrl,
    $ontologyRid,
    async () => options?.token ?? "itonami-states-local-osdk-token",
    undefined,
    fetchImpl,
  );

  return {
    client,
    ontologyRid: $ontologyRid,
    endpointUrl,
    requests,
    getSnapshot: () => structuredClone({ objects }),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export type GovernedExecutionResult = {
  executionMode: ExecutionMode;
  actionApiName: ActionApiName;
  validationDigest: string;
  validationResult: "VALID" | "INVALID";
  executed: boolean;
  receiptId: string;
  failureMessages: string[];
};

const ACTION_DEF_BY_API_NAME = {
  "register-state-catalog": registerStateCatalog,
  "verify-yataverse-manifest": verifyYataverseManifest,
  "record-corpus-dataset": recordCorpusDataset,
  "record-bpmn-validation": recordBpmnValidation,
  "record-pilot-execution-run": recordPilotExecutionRun,
} as const;

export async function runGovernedAction(
  runtime: StatesOsdkRuntime,
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
  mode: ExecutionMode,
): Promise<GovernedExecutionResult> {
  const actionDef = ACTION_DEF_BY_API_NAME[actionApiName];
  const digest = computeActionDigest(actionApiName, parameters);
  const receiptId = `rcpt-${actionApiName}-${digest.slice(0, 12)}`;

  const payload: Record<string, unknown> = {
    ...parameters,
    executionMode: mode,
    validationDigest:
      typeof parameters.validationDigest === "string" && parameters.validationDigest.length > 0
        ? parameters.validationDigest
        : digest,
  };

  const applyAction = runtime.client(actionDef as never) as unknown as {
    applyAction: (
      params: Record<string, unknown>,
      opts: { $validateOnly?: boolean; $returnEdits?: boolean },
    ) => Promise<
      | FoundryValidationResult
      | {
          validation?: FoundryValidationResult;
          type?: string;
        }
    >;
  };

  if (mode === "VALIDATE_ONLY") {
    const response = await applyAction.applyAction(payload, { $validateOnly: true });
    const validation: FoundryValidationResult =
      response && "result" in response
        ? response
        : response && "validation" in response && response.validation
          ? response.validation
          : {
              result: "INVALID",
              submissionCriteria: [
                {
                  result: "INVALID",
                  configuredFailureMessage: "MISSING_VALIDATION_RESPONSE",
                },
              ],
              parameters: {},
            };
    const failureMessages = (validation.submissionCriteria ?? [])
      .filter((c) => c.result === "INVALID")
      .map((c) => c.configuredFailureMessage ?? "validation failed");
    return {
      executionMode: "VALIDATE_ONLY",
      actionApiName,
      validationDigest: digest,
      validationResult: validation.result,
      executed: false,
      receiptId,
      failureMessages,
    };
  }

  try {
    const response = await applyAction.applyAction(payload, { $returnEdits: true });
    const validation: FoundryValidationResult | undefined =
      response && "result" in response
        ? response
        : response && "validation" in response
          ? response.validation
          : undefined;
    if (validation && validation.result === "INVALID") {
      const failureMessages = (validation.submissionCriteria ?? [])
        .filter((c) => c.result === "INVALID")
        .map((c) => c.configuredFailureMessage ?? "validation failed");
      return {
        executionMode: "VALIDATE_AND_EXECUTE",
        actionApiName,
        validationDigest: digest,
        validationResult: "INVALID",
        executed: false,
        receiptId,
        failureMessages,
      };
    }
    return {
      executionMode: "VALIDATE_AND_EXECUTE",
      actionApiName,
      validationDigest: digest,
      validationResult: "VALID",
      executed: true,
      receiptId,
      failureMessages: [],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return {
      executionMode: "VALIDATE_AND_EXECUTE",
      actionApiName,
      validationDigest: digest,
      validationResult: "INVALID",
      executed: false,
      receiptId,
      failureMessages: [msg],
    };
  }
}

export { $Actions, $Objects, $ontologyRid, ONTOLOGY_API_NAME };
