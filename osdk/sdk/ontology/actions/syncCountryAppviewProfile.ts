import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace syncCountryAppviewProfile {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    agentProfileVersion: {
      displayName: 'AgentProfileVersion';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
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
    hasAppSource: {
      displayName: 'HasAppSource';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    isoAlpha3Code: {
      displayName: 'IsoAlpha3Code';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    lastSyncedAt: {
      displayName: 'LastSyncedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    manifestPath: {
      displayName: 'ManifestPath';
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
    profileId: {
      displayName: 'ProfileId';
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
   * Re-parses the kotodama.jsonld manifest and optional src/app.ts for a country appview directory, updating profile metadata and lastSyncedAt.
   */
  export interface Params {
    readonly agentProfileVersion?: ActionParam.PrimitiveType<'string'> | null;

    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly catalogId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly hasAppSource: ActionParam.PrimitiveType<'boolean'>;

    readonly isoAlpha3Code: ActionParam.PrimitiveType<'string'>;

    readonly lastSyncedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly manifestPath: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly profileId: ActionParam.PrimitiveType<'string'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Re-parses the kotodama.jsonld manifest and optional src/app.ts for a country appview directory, updating profile metadata and lastSyncedAt.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: syncCountryAppviewProfile.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<syncCountryAppviewProfile.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Re-parses the kotodama.jsonld manifest and optional src/app.ts for a country appview directory, updating profile metadata and lastSyncedAt.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [agentProfileVersion]
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"string">} [catalogId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} hasAppSource
 * @param {ActionParam.PrimitiveType<"string">} isoAlpha3Code
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastSyncedAt]
 * @param {ActionParam.PrimitiveType<"string">} manifestPath
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} profileId
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface syncCountryAppviewProfile extends ActionDefinition<syncCountryAppviewProfile.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'syncCountryAppviewProfile';
    description: 'Re-parses the kotodama.jsonld manifest and optional src/app.ts for a country appview directory, updating profile metadata and lastSyncedAt.';
    displayName: 'Sync Country Appview Profile';
    modifiedEntities: {
      CountryAppviewProfile: {
        created: true;
        modified: false;
      };
    };
    parameters: syncCountryAppviewProfile.ParamsDefinition;
    rid: 'ri.action.sync-country-appview-profile';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'sync-country-appview-profile';

    signatures: syncCountryAppviewProfile.Signatures;
  };
  apiName: 'syncCountryAppviewProfile';
  type: 'action';
  unsanitizedApiName: 'sync-country-appview-profile';
  osdkMetadata: typeof $osdkMetadata;
}

export const syncCountryAppviewProfile: syncCountryAppviewProfile = {
  apiName: 'syncCountryAppviewProfile',
  type: 'action',
  unsanitizedApiName: 'sync-country-appview-profile',
  osdkMetadata: $osdkMetadata,
};
