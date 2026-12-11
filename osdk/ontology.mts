import { defineCreateObjectAction, defineLink, defineObject } from "@osdk/maker";
import {
  BPMN_VALIDATOR_TOOLS,
  CORPUS_KINDS,
  EXECUTION_MODES,
  EXECUTION_PLANES,
  OPERATION_STATUSES,
  PILOT_SCRIPT_KINDS,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const long = () => ({ type: "long" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredInt = () => ({ customParameterType: "integer" as const, required: true });
const requiredLong = () => ({ customParameterType: "long" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const stateRegistryCatalog = defineObject({
  apiName: "StateRegistryCatalog",
  displayName: "State Registry Catalog",
  pluralDisplayName: "State Registry Catalogs",
  description:
    "Canonical blueprint.edn registry catalog entry and census snapshot for cloud-itonami/app-itonami-states (ISIC Rev.5 6390, :government/organisation-corpus).",
  primaryKeyPropertyApiName: "catalogId",
  titlePropertyApiName: "name",
  properties: {
    catalogId: str(),
    blueprintId: str(),
    name: str(),
    isicRev5: str(),
    domain: str(),
    executionPlane: str(),
    countryDirCount: int(),
    appviewDirCount: int(),
    ndjsonFileCount: int(),
    bpmnFileCount: int(),
    zeroShellAndMjsVerified: bool(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    verifiedAt: ts(),
  },
});

export const yataverseManifest = defineObject({
  apiName: "YataverseManifest",
  displayName: "Yataverse Manifest",
  pluralDisplayName: "Yataverse Manifests",
  description:
    "Content-addressed CIDv1 raw/sha2-256 manifest (storage/cid-manifest.edn) and Ed25519 Yataverse put receipts (storage/yataverse-receipts/) for the government-organisation NDJSON corpus.",
  primaryKeyPropertyApiName: "manifestId",
  titlePropertyApiName: "manifestSha256",
  properties: {
    manifestId: str(),
    catalogId: str(),
    fixedVectorCid: str(),
    fileCount: int(),
    ndjsonFileCount: int(),
    totalBytes: long(),
    totalRows: int(),
    receiptCount: int(),
    verifiedReceiptCount: int(),
    manifestSha256: str(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    verifiedAt: ts(),
  },
});

export const corpusDataset = defineObject({
  apiName: "CorpusDataset",
  displayName: "Corpus Dataset",
  pluralDisplayName: "Corpus Datasets",
  description:
    "Individual government-organisation NDJSON or static-profile-data artifact anchored by CIDv1 and Yataverse receipt verification.",
  primaryKeyPropertyApiName: "datasetId",
  titlePropertyApiName: "relativePath",
  properties: {
    datasetId: str(),
    manifestId: str(),
    countryIso: str(),
    kind: str(),
    relativePath: str(),
    byteCount: long(),
    rowCount: int(),
    sha256: str(),
    cid: str(),
    receiptVerified: bool(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    recordedAt: ts(),
  },
});

export const bpmnArtifactValidation = defineObject({
  apiName: "BpmnArtifactValidation",
  displayName: "BPMN Artifact Validation",
  pluralDisplayName: "BPMN Artifact Validations",
  description:
    "Well-formed XML census verification gate over data/gov/**/*.bpmn against storage/bpmn-wellformedness.edn with zero drift tolerance.",
  primaryKeyPropertyApiName: "validationId",
  titlePropertyApiName: "censusSha256",
  properties: {
    validationId: str(),
    catalogId: str(),
    tool: str(),
    fileCount: int(),
    wellFormedCount: int(),
    malformedCount: int(),
    driftCount: int(),
    censusSha256: str(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    validatedAt: ts(),
  },
});

export const pilotExecutionRun = defineObject({
  apiName: "PilotExecutionRun",
  displayName: "Pilot Execution Run",
  pluralDisplayName: "Pilot Execution Runs",
  description:
    "Governed execution or dry-run receipt for ADM2 pilot orchestration (tools/260303-adm2-pilot-codex-run.mts) or state record upload (scripts/upload-state-records.mts) under ADR-2608130100 and ADR-0093.",
  primaryKeyPropertyApiName: "runId",
  titlePropertyApiName: "scriptKind",
  properties: {
    runId: str(),
    catalogId: str(),
    scriptKind: str(),
    model: str(),
    parallelWorkers: int(),
    targetCount: int(),
    plannedCount: int(),
    succeededCount: int(),
    failedCount: int(),
    dryRunOnly: bool(),
    egressPermitted: bool(),
    dryRunVerified: bool(),
    executionMode: str(),
    validationDigest: str(),
    status: str(),
    executedAt: ts(),
  },
});

export const catalogManifests = defineLink({
  apiName: "catalog-manifests",
  one: { object: stateRegistryCatalog, metadata: { apiName: "manifests" } },
  toMany: { object: yataverseManifest, metadata: { apiName: "catalog" } },
  manyForeignKeyProperty: "catalogId",
});

export const manifestDatasets = defineLink({
  apiName: "manifest-datasets",
  one: { object: yataverseManifest, metadata: { apiName: "datasets" } },
  toMany: { object: corpusDataset, metadata: { apiName: "manifest" } },
  manyForeignKeyProperty: "manifestId",
});

export const catalogBpmnValidations = defineLink({
  apiName: "catalog-bpmn-validations",
  one: { object: stateRegistryCatalog, metadata: { apiName: "bpmnValidations" } },
  toMany: { object: bpmnArtifactValidation, metadata: { apiName: "catalog" } },
  manyForeignKeyProperty: "catalogId",
});

export const catalogPilotRuns = defineLink({
  apiName: "catalog-pilot-runs",
  one: { object: stateRegistryCatalog, metadata: { apiName: "pilotRuns" } },
  toMany: { object: pilotExecutionRun, metadata: { apiName: "catalog" } },
  manyForeignKeyProperty: "catalogId",
});

export const registerStateCatalog = defineCreateObjectAction({
  objectType: stateRegistryCatalog,
  apiName: "register-state-catalog",
  displayName: "Register State Registry Catalog",
  description:
    "Validate blueprint.edn parity, zero-.sh/.mjs hygiene, and corpus directory census via VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    catalogId: requiredStr(),
    blueprintId: requiredStr(),
    name: requiredStr(),
    isicRev5: requiredStr(),
    domain: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    countryDirCount: requiredInt(),
    appviewDirCount: requiredInt(),
    ndjsonFileCount: requiredInt(),
    bpmnFileCount: requiredInt(),
    zeroShellAndMjsVerified: requiredBool(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    verifiedAt: requiredTs(),
  },
});

export const verifyYataverseManifest = defineCreateObjectAction({
  objectType: yataverseManifest,
  apiName: "verify-yataverse-manifest",
  displayName: "Verify Yataverse Manifest",
  description:
    "Record verified storage/cid-manifest.edn totals, fixed CIDv1 vector parity, and Ed25519 Yataverse receipt parity.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    manifestId: requiredStr(),
    catalogId: requiredStr(),
    fixedVectorCid: requiredStr(),
    fileCount: requiredInt(),
    ndjsonFileCount: requiredInt(),
    totalBytes: requiredLong(),
    totalRows: requiredInt(),
    receiptCount: requiredInt(),
    verifiedReceiptCount: requiredInt(),
    manifestSha256: requiredStr(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    verifiedAt: requiredTs(),
  },
});

export const recordCorpusDataset = defineCreateObjectAction({
  objectType: corpusDataset,
  apiName: "record-corpus-dataset",
  displayName: "Record Corpus Dataset",
  description:
    "Record one CID-addressed government-organisation NDJSON or static profile dataset anchored to a verified YataverseManifest.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    datasetId: requiredStr(),
    manifestId: requiredStr(),
    countryIso: requiredStr(),
    kind: requiredChoice(CORPUS_KINDS),
    relativePath: requiredStr(),
    byteCount: requiredLong(),
    rowCount: requiredInt(),
    sha256: requiredStr(),
    cid: requiredStr(),
    receiptVerified: requiredBool(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    recordedAt: requiredTs(),
  },
});

export const recordBpmnValidation = defineCreateObjectAction({
  objectType: bpmnArtifactValidation,
  apiName: "record-bpmn-validation",
  displayName: "Record BPMN Artifact Validation",
  description:
    "Record zero-drift BPMN XML well-formedness census verification against storage/bpmn-wellformedness.edn.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    validationId: requiredStr(),
    catalogId: requiredStr(),
    tool: requiredChoice(BPMN_VALIDATOR_TOOLS),
    fileCount: requiredInt(),
    wellFormedCount: requiredInt(),
    malformedCount: requiredInt(),
    driftCount: requiredInt(),
    censusSha256: requiredStr(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    validatedAt: requiredTs(),
  },
});

export const recordPilotExecutionRun = defineCreateObjectAction({
  objectType: pilotExecutionRun,
  apiName: "record-pilot-execution-run",
  displayName: "Record Pilot Execution Run",
  description:
    "Record a fail-closed ADM2 pilot or record-upload governance receipt with Green-Cross egress off by default.",
  primaryKeyOption: "userInput",
  parameterConfiguration: {
    runId: requiredStr(),
    catalogId: requiredStr(),
    scriptKind: requiredChoice(PILOT_SCRIPT_KINDS),
    model: requiredStr(),
    parallelWorkers: requiredInt(),
    targetCount: requiredInt(),
    plannedCount: requiredInt(),
    succeededCount: requiredInt(),
    failedCount: requiredInt(),
    dryRunOnly: requiredBool(),
    egressPermitted: requiredBool(),
    dryRunVerified: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    status: requiredChoice(OPERATION_STATUSES),
    executedAt: requiredTs(),
  },
});
