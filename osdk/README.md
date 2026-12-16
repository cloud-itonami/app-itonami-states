<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-states — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-states-v1`
- **Display Name**: Itonami States Government Organisation Corpus
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `itonamiStatesOntologyToRepositoryAnchor` -> `gov.RepositoryAnchor`, `itonamiStatesOntologyToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 28 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `StateRegistryCatalog` (PK: `catalogId`) — Canonical blueprint.edn registry catalog entry and census snapshot for the itonami-states corpus (ISIC Rev.5 6390, :government/organisation-corpus).
- `CountryAppviewProfile` (PK: `profileId`) — Per-country AI-agent profile defined by a kotodama.jsonld manifest and optional src/app.ts under appview/.
- `GovernmentOrgRecord` (PK: `recordId`) — A single NDJSON row from the data/gov/ corpus representing a ministry, office, district, municipality, law-enforcement agency, or contract.
- `BpmnProcessDefinition` (PK: `processId`) — Generated BPMN process definition derived from the government organisation corpus for workflow automation.
- `Adm2CoveragePlan` (PK: `planId`) — Dated audit or improvement plan document under reports/ tracking ADM2 expansion coverage for the corpus.
- `CorpusIngestionRun` (PK: `runId`) — A single execution of the babashka/Clojure toolchain (etzhayyim.states.*) that builds or mutates static-profile-data.json and produces ATProto putRecord bodies.
