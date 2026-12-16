import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objStateRegistryCatalog = defineObject({
  apiName: "StateRegistryCatalog",
  displayName: "State Registry Catalog",
  pluralDisplayName: "State Registry Catalogs",
  description: "Canonical blueprint.edn registry catalog entry and census snapshot for the itonami-states corpus (ISIC Rev.5 6390, :government/organisation-corpus).",
  primaryKeyPropertyApiName: "catalogId",
  titlePropertyApiName: "catalogId",
  implementsInterfaces: interfaceMapping,
  properties: {
    catalogId: str(),
    blueprintId: str(),
    catalogName: str(),
    isicRev5Code: str(),
    domainKey: str(),
    lastUpdated: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCountryAppviewProfile = defineObject({
  apiName: "CountryAppviewProfile",
  displayName: "Country Appview Profile",
  pluralDisplayName: "Country Appview Profiles",
  description: "Per-country AI-agent profile defined by a kotodama.jsonld manifest and optional src/app.ts under appview/.",
  primaryKeyPropertyApiName: "profileId",
  titlePropertyApiName: "profileId",
  implementsInterfaces: interfaceMapping,
  properties: {
    profileId: str(),
    isoAlpha3Code: str(),
    manifestPath: str(),
    hasAppSource: bool(),
    agentProfileVersion: str(),
    lastSyncedAt: ts(),
    catalogId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objGovernmentOrgRecord = defineObject({
  apiName: "GovernmentOrgRecord",
  displayName: "Government Organisation Record",
  pluralDisplayName: "Government Organisation Records",
  description: "A single NDJSON row from the data/gov/ corpus representing a ministry, office, district, municipality, law-enforcement agency, or contract.",
  primaryKeyPropertyApiName: "recordId",
  titlePropertyApiName: "recordId",
  implementsInterfaces: interfaceMapping,
  properties: {
    recordId: str(),
    orgKind: str(),
    orgName: str(),
    isoAlpha3Code: str(),
    corpusDirectory: str(),
    recordCount: int(),
    ingestedAt: ts(),
    catalogId: str(),
    profileId: str(),
    runId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objBpmnProcessDefinition = defineObject({
  apiName: "BpmnProcessDefinition",
  displayName: "BPMN Process Definition",
  pluralDisplayName: "BPMN Process Definitions",
  description: "Generated BPMN process definition derived from the government organisation corpus for workflow automation.",
  primaryKeyPropertyApiName: "processId",
  titlePropertyApiName: "processId",
  implementsInterfaces: interfaceMapping,
  properties: {
    processId: str(),
    processName: str(),
    generatorToolPath: str(),
    sourceOrgRecordId: str(),
    taskCount: int(),
    generatedAt: ts(),
    recordId: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objAdm2CoveragePlan = defineObject({
  apiName: "Adm2CoveragePlan",
  displayName: "ADM2 Coverage Improvement Plan",
  pluralDisplayName: "ADM2 Coverage Improvement Plans",
  description: "Dated audit or improvement plan document under reports/ tracking ADM2 expansion coverage for the corpus.",
  primaryKeyPropertyApiName: "planId",
  titlePropertyApiName: "planId",
  implementsInterfaces: interfaceMapping,
  properties: {
    planId: str(),
    planTitle: str(),
    targetCoveragePercent: dbl(),
    currentCoveragePercent: dbl(),
    isComplete: bool(),
    planDate: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCorpusIngestionRun = defineObject({
  apiName: "CorpusIngestionRun",
  displayName: "Corpus Ingestion Run",
  pluralDisplayName: "Corpus Ingestion Runs",
  description: "A single execution of the babashka/Clojure toolchain (etzhayyim.states.*) that builds or mutates static-profile-data.json and produces ATProto putRecord bodies.",
  primaryKeyPropertyApiName: "runId",
  titlePropertyApiName: "runId",
  implementsInterfaces: interfaceMapping,
  properties: {
    runId: str(),
    runMode: str(),
    countriesProcessed: int(),
    recordsEmitted: int(),
    startedAt: ts(),
    completedAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkCatalogContainsOrgRecord = defineLink({
  apiName: "catalogContainsOrgRecord",
  one: {
    object: objStateRegistryCatalog,
    metadata: {
      apiName: "orgRecords",
      displayName: "orgRecords",
      pluralDisplayName: "orgRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objGovernmentOrgRecord,
    metadata: {
      apiName: "catalogEntry",
      displayName: "catalogEntry",
      pluralDisplayName: "catalogEntry",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "catalogId",
});

export const linkOrgRecordGeneratesBpmn = defineLink({
  apiName: "orgRecordGeneratesBpmn",
  one: {
    object: objGovernmentOrgRecord,
    metadata: {
      apiName: "bpmnDefinitions",
      displayName: "bpmnDefinitions",
      pluralDisplayName: "bpmnDefinitions",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBpmnProcessDefinition,
    metadata: {
      apiName: "sourceOrgRecord",
      displayName: "sourceOrgRecord",
      pluralDisplayName: "sourceOrgRecord",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "recordId",
});

export const linkCatalogCoversAppviewProfile = defineLink({
  apiName: "catalogCoversAppviewProfile",
  one: {
    object: objStateRegistryCatalog,
    metadata: {
      apiName: "appviewProfiles",
      displayName: "appviewProfiles",
      pluralDisplayName: "appviewProfiles",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCountryAppviewProfile,
    metadata: {
      apiName: "catalogEntry",
      displayName: "catalogEntry",
      pluralDisplayName: "catalogEntry",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "catalogId",
});

export const linkAppviewProfileBelongsToOrgRecord = defineLink({
  apiName: "appviewProfileBelongsToOrgRecord",
  one: {
    object: objCountryAppviewProfile,
    metadata: {
      apiName: "orgRecords",
      displayName: "orgRecords",
      pluralDisplayName: "orgRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objGovernmentOrgRecord,
    metadata: {
      apiName: "appviewProfile",
      displayName: "appviewProfile",
      pluralDisplayName: "appviewProfile",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "profileId",
});

export const linkIngestionRunProducesOrgRecords = defineLink({
  apiName: "ingestionRunProducesOrgRecords",
  one: {
    object: objCorpusIngestionRun,
    metadata: {
      apiName: "producedOrgRecords",
      displayName: "producedOrgRecords",
      pluralDisplayName: "producedOrgRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objGovernmentOrgRecord,
    metadata: {
      apiName: "ingestionRun",
      displayName: "ingestionRun",
      pluralDisplayName: "ingestionRun",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "runId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "itonamiStatesOntologyToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "itonamiStatesOntologyGovernedRecords",
      displayName: "itonamiStatesOntologyGovernedRecords",
      pluralDisplayName: "itonamiStatesOntologyGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objStateRegistryCatalog,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "itonamiStatesOntologyToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "itonamiStatesOntologyDomainItems",
      displayName: "itonamiStatesOntologyDomainItems",
      pluralDisplayName: "itonamiStatesOntologyDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objStateRegistryCatalog,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterStateCatalogEntry = defineCreateObjectAction({
  objectType: objStateRegistryCatalog,
  apiName: "register-state-catalog-entry",
  displayName: "Register State Catalog Entry",
  description: "Creates or updates a registry catalog entry from blueprint.edn metadata, validating ISIC Rev.5 code and domain key.",
  status: "active",
  parameterConfiguration: {
    catalogId: reqStr(),
    blueprintId: reqStr(),
    catalogName: reqStr(),
    isicRev5Code: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionSyncCountryAppviewProfile = defineCreateObjectAction({
  objectType: objCountryAppviewProfile,
  apiName: "sync-country-appview-profile",
  displayName: "Sync Country Appview Profile",
  description: "Re-parses the kotodama.jsonld manifest and optional src/app.ts for a country appview directory, updating profile metadata and lastSyncedAt.",
  status: "active",
  parameterConfiguration: {
    profileId: reqStr(),
    isoAlpha3Code: reqStr(),
    manifestPath: reqStr(),
    hasAppSource: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionIngestGovernmentOrgRecord = defineCreateObjectAction({
  objectType: objGovernmentOrgRecord,
  apiName: "ingest-government-org-record",
  displayName: "Ingest Government Organisation Record",
  description: "Imports a single NDJSON row from the data/gov/ corpus into the ontology, assigning recordId and ingestedAt timestamp.",
  status: "active",
  parameterConfiguration: {
    recordId: reqStr(),
    orgKind: reqStr(),
    orgName: reqStr(),
    isoAlpha3Code: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionGenerateBpmnProcessDefinition = defineCreateObjectAction({
  objectType: objBpmnProcessDefinition,
  apiName: "generate-bpmn-process-definition",
  displayName: "Generate BPMN Process Definition",
  description: "Invokes the BPMN generation tool to produce a process definition from a source GovernmentOrgRecord.",
  status: "active",
  parameterConfiguration: {
    processId: reqStr(),
    processName: reqStr(),
    generatorToolPath: reqStr(),
    sourceOrgRecordId: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionUpdateAdm2CoverageMetrics = defineCreateObjectAction({
  objectType: objAdm2CoveragePlan,
  apiName: "update-adm2-coverage-metrics",
  displayName: "Update ADM2 Coverage Metrics",
  description: "Recalculates currentCoveragePercent against targetCoveragePercent for an ADM2 coverage improvement plan.",
  status: "active",
  parameterConfiguration: {
    planId: reqStr(),
    planTitle: reqStr(),
    targetCoveragePercent: reqDbl(),
    currentCoveragePercent: reqDbl(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionExecuteCorpusIngestionRun = defineCreateObjectAction({
  objectType: objCorpusIngestionRun,
  apiName: "execute-corpus-ingestion-run",
  displayName: "Execute Corpus Ingestion Run",
  description: "Initiates a babashka/Clojure toolchain run (etzhayyim.states.*) to build static-profile-data.json and emit ATProto putRecord bodies.",
  status: "active",
  parameterConfiguration: {
    runId: reqStr(),
    runMode: reqStr(),
    countriesProcessed: reqInt(),
    recordsEmitted: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
