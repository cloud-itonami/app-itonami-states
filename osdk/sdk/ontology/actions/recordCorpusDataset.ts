import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordCorpusDataset {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    byteCount: {
      displayName: 'ByteCount';
      multiplicity: false;
      nullable: false;
      type: 'long';
    };
    cid: {
      displayName: 'Cid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    countryIso: {
      displayName: 'CountryIso';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    datasetId: {
      displayName: 'DatasetId';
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
    kind: {
      displayName: 'Kind';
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
    receiptVerified: {
      displayName: 'ReceiptVerified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    relativePath: {
      displayName: 'RelativePath';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    rowCount: {
      displayName: 'RowCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    sha256: {
      displayName: 'Sha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
  };

  /**
   * Record one CID-addressed government-organisation NDJSON or static profile dataset anchored to a verified YataverseManifest.
   */
  export interface Params {
    readonly byteCount: ActionParam.PrimitiveType<'long'>;

    readonly cid: ActionParam.PrimitiveType<'string'>;

    readonly countryIso: ActionParam.PrimitiveType<'string'>;

    readonly datasetId: ActionParam.PrimitiveType<'string'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly kind: ActionParam.PrimitiveType<'string'>;

    readonly manifestId: ActionParam.PrimitiveType<'string'>;

    readonly receiptVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly recordedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly relativePath: ActionParam.PrimitiveType<'string'>;

    readonly rowCount: ActionParam.PrimitiveType<'integer'>;

    readonly sha256: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record one CID-addressed government-organisation NDJSON or static profile dataset anchored to a verified YataverseManifest.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordCorpusDataset.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordCorpusDataset.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record one CID-addressed government-organisation NDJSON or static profile dataset anchored to a verified YataverseManifest.
 * @param {ActionParam.PrimitiveType<"long">} byteCount
 * @param {ActionParam.PrimitiveType<"string">} cid
 * @param {ActionParam.PrimitiveType<"string">} countryIso
 * @param {ActionParam.PrimitiveType<"string">} datasetId
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} kind
 * @param {ActionParam.PrimitiveType<"string">} manifestId
 * @param {ActionParam.PrimitiveType<"boolean">} receiptVerified
 * @param {ActionParam.PrimitiveType<"timestamp">} recordedAt
 * @param {ActionParam.PrimitiveType<"string">} relativePath
 * @param {ActionParam.PrimitiveType<"integer">} rowCount
 * @param {ActionParam.PrimitiveType<"string">} sha256
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordCorpusDataset extends ActionDefinition<recordCorpusDataset.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordCorpusDataset';
    description: 'Record one CID-addressed government-organisation NDJSON or static profile dataset anchored to a verified YataverseManifest.';
    displayName: 'Record Corpus Dataset';
    modifiedEntities: {
      CorpusDataset: {
        created: true;
        modified: false;
      };
    };
    parameters: recordCorpusDataset.ParamsDefinition;
    rid: 'ri.action.record-corpus-dataset';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-corpus-dataset';

    signatures: recordCorpusDataset.Signatures;
  };
  apiName: 'recordCorpusDataset';
  type: 'action';
  unsanitizedApiName: 'record-corpus-dataset';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordCorpusDataset: recordCorpusDataset = {
  apiName: 'recordCorpusDataset',
  type: 'action',
  unsanitizedApiName: 'record-corpus-dataset',
  osdkMetadata: $osdkMetadata,
};
