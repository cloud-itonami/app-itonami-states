import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace verifyYataverseManifest {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    catalogId: {
      displayName: 'CatalogId';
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
    fileCount: {
      displayName: 'FileCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    fixedVectorCid: {
      displayName: 'FixedVectorCid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    manifestId: {
      displayName: 'ManifestId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    manifestSha256: {
      displayName: 'ManifestSha256';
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
    receiptCount: {
      displayName: 'ReceiptCount';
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
    totalBytes: {
      displayName: 'TotalBytes';
      multiplicity: false;
      nullable: false;
      type: 'long';
    };
    totalRows: {
      displayName: 'TotalRows';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    verifiedReceiptCount: {
      displayName: 'VerifiedReceiptCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
  };

  /**
   * Record verified storage/cid-manifest.edn totals, fixed CIDv1 vector parity, and Ed25519 Yataverse receipt parity.
   */
  export interface Params {
    readonly catalogId: ActionParam.PrimitiveType<'string'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly fileCount: ActionParam.PrimitiveType<'integer'>;

    readonly fixedVectorCid: ActionParam.PrimitiveType<'string'>;

    readonly manifestId: ActionParam.PrimitiveType<'string'>;

    readonly manifestSha256: ActionParam.PrimitiveType<'string'>;

    readonly ndjsonFileCount: ActionParam.PrimitiveType<'integer'>;

    readonly receiptCount: ActionParam.PrimitiveType<'integer'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly totalBytes: ActionParam.PrimitiveType<'long'>;

    readonly totalRows: ActionParam.PrimitiveType<'integer'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verifiedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly verifiedReceiptCount: ActionParam.PrimitiveType<'integer'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record verified storage/cid-manifest.edn totals, fixed CIDv1 vector parity, and Ed25519 Yataverse receipt parity.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: verifyYataverseManifest.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<verifyYataverseManifest.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record verified storage/cid-manifest.edn totals, fixed CIDv1 vector parity, and Ed25519 Yataverse receipt parity.
 * @param {ActionParam.PrimitiveType<"string">} catalogId
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"integer">} fileCount
 * @param {ActionParam.PrimitiveType<"string">} fixedVectorCid
 * @param {ActionParam.PrimitiveType<"string">} manifestId
 * @param {ActionParam.PrimitiveType<"string">} manifestSha256
 * @param {ActionParam.PrimitiveType<"integer">} ndjsonFileCount
 * @param {ActionParam.PrimitiveType<"integer">} receiptCount
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"long">} totalBytes
 * @param {ActionParam.PrimitiveType<"integer">} totalRows
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"timestamp">} verifiedAt
 * @param {ActionParam.PrimitiveType<"integer">} verifiedReceiptCount
 */
export interface verifyYataverseManifest extends ActionDefinition<verifyYataverseManifest.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'verifyYataverseManifest';
    description: 'Record verified storage/cid-manifest.edn totals, fixed CIDv1 vector parity, and Ed25519 Yataverse receipt parity.';
    displayName: 'Verify Yataverse Manifest';
    modifiedEntities: {
      YataverseManifest: {
        created: true;
        modified: false;
      };
    };
    parameters: verifyYataverseManifest.ParamsDefinition;
    rid: 'ri.action.verify-yataverse-manifest';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'verify-yataverse-manifest';

    signatures: verifyYataverseManifest.Signatures;
  };
  apiName: 'verifyYataverseManifest';
  type: 'action';
  unsanitizedApiName: 'verify-yataverse-manifest';
  osdkMetadata: typeof $osdkMetadata;
}

export const verifyYataverseManifest: verifyYataverseManifest = {
  apiName: 'verifyYataverseManifest',
  type: 'action',
  unsanitizedApiName: 'verify-yataverse-manifest',
  osdkMetadata: $osdkMetadata,
};
