export const REPO_FULL_NAME = "cloud-itonami/app-itonami-states" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-states-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.itonamistatesontology" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiStates" as const;
export const ONTOLOGY_DISPLAY_NAME = "Itonami States Government Organisation Corpus" as const;
export const ONTOLOGY_SUMMARY = "Ontology for the cloud-itonami/app-itonami-states repository, modelling the world's government organisation corpus, country appview profiles, ADM2 coverage plans, and BPMN process definitions." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "itonamiStatesOntologyToRepositoryAnchor",
    "fromObject": "StateRegistryCatalog",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "itonamiStatesOntologyToCanonicalParent",
    "fromObject": "StateRegistryCatalog",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 28 as const;
export const SDK_PACKAGE_NAME = "@itonami/itonami-states-ontology-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "StateRegistryCatalog": "catalogId",
  "CountryAppviewProfile": "profileId",
  "GovernmentOrgRecord": "recordId",
  "BpmnProcessDefinition": "processId",
  "Adm2CoveragePlan": "planId",
  "CorpusIngestionRun": "runId"
} as const;
export const ACTION_BINDINGS = {
  "register-state-catalog-entry": {
    "objectType": "StateRegistryCatalog",
    "primaryKey": "catalogId"
  },
  "sync-country-appview-profile": {
    "objectType": "CountryAppviewProfile",
    "primaryKey": "profileId"
  },
  "ingest-government-org-record": {
    "objectType": "GovernmentOrgRecord",
    "primaryKey": "recordId"
  },
  "generate-bpmn-process-definition": {
    "objectType": "BpmnProcessDefinition",
    "primaryKey": "processId"
  },
  "update-adm2-coverage-metrics": {
    "objectType": "Adm2CoveragePlan",
    "primaryKey": "planId"
  },
  "execute-corpus-ingestion-run": {
    "objectType": "CorpusIngestionRun",
    "primaryKey": "runId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
