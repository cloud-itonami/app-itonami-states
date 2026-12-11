export const ONTOLOGY_RID = "ri.ontology.itonami.ontology.app-itonami-states" as const;
export const ONTOLOGY_API_NAME = "app-itonami-states" as const;
export const ONTOLOGY_DISPLAY_NAME =
  "Itonami States Government Organisation Corpus Ontology" as const;

export const STATES_VERSION = "0.2.0" as const;

export const BLUEPRINT_PARITY = {
  id: "states",
  name: "states — corpus of the world's government organisations",
  isicRev5: "6390",
  domain: ":government/organisation-corpus",
} as const;

export const CORPUS_BASELINE = {
  countryDirCount: 203,
  appviewDirCount: 199,
  ndjsonFileCount: 856,
  manifestFileCount: 857,
  manifestTotalBytes: 1563431,
  manifestTotalRows: 3807,
  fixedVectorInput: "hello world",
  fixedVectorCid: "bafkreifzjut3te2nhyekklss27nh3k72ysco7y32koao5eei66wof36n5e",
  bpmnFileCount: 3287,
  bpmnWellFormedCount: 832,
  bpmnMalformedCount: 2455,
} as const;

export const CORPUS_KINDS = [
  "contract",
  "district",
  "lea",
  "ministry",
  "municipality",
  "office",
  "static-profile-data",
] as const;
export type CorpusKind = (typeof CORPUS_KINDS)[number];

export const BPMN_VALIDATOR_TOOLS = ["xmllint", "python3-xml-etree"] as const;
export type BpmnValidatorTool = (typeof BPMN_VALIDATOR_TOOLS)[number];

export const PILOT_SCRIPT_KINDS = [
  "adm2-pilot-codex-run",
  "upload-state-records",
] as const;
export type PilotScriptKind = (typeof PILOT_SCRIPT_KINDS)[number];

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const OPERATION_STATUSES = ["validated", "planned", "verified", "rejected"] as const;
export type OperationStatus = (typeof OPERATION_STATUSES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "local-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const GREEN_CROSS_POLICY = {
  adr: "ADR-2608130100",
  credentialCardAdr: "ADR-0093",
  egressPermitted: false,
  keychainProhibited: true,
  reservedPort: 8788,
} as const;
