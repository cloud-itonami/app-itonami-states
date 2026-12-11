import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerStateCatalog {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    appviewDirCount: {
      displayName: 'AppviewDirCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    blueprintId: {
      displayName: 'BlueprintId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bpmnFileCount: {
      displayName: 'BpmnFileCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    catalogId: {
      displayName: 'CatalogId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    countryDirCount: {
      displayName: 'CountryDirCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    domain: {
      displayName: 'Domain';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    dryRunVerified: {
      displayName: 'DryRunVerified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    executionPlane: {
      displayName: 'ExecutionPlane';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isicRev5: {
      displayName: 'IsicRev5';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    name: {
      displayName: 'Name';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ndjsonFileCount: {
      displayName: 'NdjsonFileCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    status: {
      displayName: 'Status';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    verifiedAt: {
      displayName: 'VerifiedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    zeroShellAndMjsVerified: {
      displayName: 'ZeroShellAndMjsVerified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
  };

  /**
   * Validate blueprint.edn parity, zero-.sh/.mjs hygiene, and corpus directory census via VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.
   */
  export interface Params {
    readonly appviewDirCount: ActionParam.PrimitiveType<'integer'>;

    readonly blueprintId: ActionParam.PrimitiveType<'string'>;

    readonly bpmnFileCount: ActionParam.PrimitiveType<'integer'>;

    readonly catalogId: ActionParam.PrimitiveType<'string'>;

    readonly countryDirCount: ActionParam.PrimitiveType<'integer'>;

    readonly domain: ActionParam.PrimitiveType<'string'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly isicRev5: ActionParam.PrimitiveType<'string'>;

    readonly name: ActionParam.PrimitiveType<'string'>;

    readonly ndjsonFileCount: ActionParam.PrimitiveType<'integer'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verifiedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly zeroShellAndMjsVerified: ActionParam.PrimitiveType<'boolean'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Validate blueprint.edn parity, zero-.sh/.mjs hygiene, and corpus directory census via VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerStateCatalog.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerStateCatalog.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Validate blueprint.edn parity, zero-.sh/.mjs hygiene, and corpus directory census via VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.
 * @param {ActionParam.PrimitiveType<"integer">} appviewDirCount
 * @param {ActionParam.PrimitiveType<"string">} blueprintId
 * @param {ActionParam.PrimitiveType<"integer">} bpmnFileCount
 * @param {ActionParam.PrimitiveType<"string">} catalogId
 * @param {ActionParam.PrimitiveType<"integer">} countryDirCount
 * @param {ActionParam.PrimitiveType<"string">} domain
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} isicRev5
 * @param {ActionParam.PrimitiveType<"string">} name
 * @param {ActionParam.PrimitiveType<"integer">} ndjsonFileCount
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"timestamp">} verifiedAt
 * @param {ActionParam.PrimitiveType<"boolean">} zeroShellAndMjsVerified
 */
export interface registerStateCatalog extends ActionDefinition<registerStateCatalog.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerStateCatalog';
    description: 'Validate blueprint.edn parity, zero-.sh/.mjs hygiene, and corpus directory census via VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.';
    displayName: 'Register State Registry Catalog';
    modifiedEntities: {
      StateRegistryCatalog: {
        created: true;
        modified: false;
      };
    };
    parameters: registerStateCatalog.ParamsDefinition;
    rid: 'ri.action.register-state-catalog';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-state-catalog';

    signatures: registerStateCatalog.Signatures;
  };
  apiName: 'registerStateCatalog';
  type: 'action';
  unsanitizedApiName: 'register-state-catalog';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerStateCatalog: registerStateCatalog = {
  apiName: 'registerStateCatalog',
  type: 'action',
  unsanitizedApiName: 'register-state-catalog',
  osdkMetadata: $osdkMetadata,
};
