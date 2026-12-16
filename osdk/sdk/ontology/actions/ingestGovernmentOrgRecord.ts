import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace ingestGovernmentOrgRecord {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    catalogId: {
      displayName: 'CatalogId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    corpusDirectory: {
      displayName: 'CorpusDirectory';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ingestedAt: {
      displayName: 'IngestedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    isoAlpha3Code: {
      displayName: 'IsoAlpha3Code';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    orgKind: {
      displayName: 'OrgKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    orgName: {
      displayName: 'OrgName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    profileId: {
      displayName: 'ProfileId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    recordCount: {
      displayName: 'RecordCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    recordId: {
      displayName: 'RecordId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    runId: {
      displayName: 'RunId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Imports a single NDJSON row from the data/gov/ corpus into the ontology, assigning recordId and ingestedAt timestamp.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly catalogId?: ActionParam.PrimitiveType<'string'> | null;

    readonly corpusDirectory?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ingestedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly isoAlpha3Code: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly orgKind: ActionParam.PrimitiveType<'string'>;

    readonly orgName: ActionParam.PrimitiveType<'string'>;

    readonly profileId?: ActionParam.PrimitiveType<'string'> | null;

    readonly recordCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly recordId: ActionParam.PrimitiveType<'string'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly runId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Imports a single NDJSON row from the data/gov/ corpus into the ontology, assigning recordId and ingestedAt timestamp.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: ingestGovernmentOrgRecord.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<ingestGovernmentOrgRecord.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Imports a single NDJSON row from the data/gov/ corpus into the ontology, assigning recordId and ingestedAt timestamp.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} [catalogId]
 * @param {ActionParam.PrimitiveType<"string">} [corpusDirectory]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} [ingestedAt]
 * @param {ActionParam.PrimitiveType<"string">} isoAlpha3Code
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} orgKind
 * @param {ActionParam.PrimitiveType<"string">} orgName
 * @param {ActionParam.PrimitiveType<"string">} [profileId]
 * @param {ActionParam.PrimitiveType<"integer">} [recordCount]
 * @param {ActionParam.PrimitiveType<"string">} recordId
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} [runId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface ingestGovernmentOrgRecord extends ActionDefinition<ingestGovernmentOrgRecord.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'ingestGovernmentOrgRecord';
    description: 'Imports a single NDJSON row from the data/gov/ corpus into the ontology, assigning recordId and ingestedAt timestamp.';
    displayName: 'Ingest Government Organisation Record';
    modifiedEntities: {
      GovernmentOrgRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: ingestGovernmentOrgRecord.ParamsDefinition;
    rid: 'ri.action.ingest-government-org-record';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'ingest-government-org-record';

    signatures: ingestGovernmentOrgRecord.Signatures;
  };
  apiName: 'ingestGovernmentOrgRecord';
  type: 'action';
  unsanitizedApiName: 'ingest-government-org-record';
  osdkMetadata: typeof $osdkMetadata;
}

export const ingestGovernmentOrgRecord: ingestGovernmentOrgRecord = {
  apiName: 'ingestGovernmentOrgRecord',
  type: 'action',
  unsanitizedApiName: 'ingest-government-org-record',
  osdkMetadata: $osdkMetadata,
};
