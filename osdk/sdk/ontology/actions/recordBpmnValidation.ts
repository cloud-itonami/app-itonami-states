import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordBpmnValidation {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    catalogId: {
      displayName: 'CatalogId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    censusSha256: {
      displayName: 'CensusSha256';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    driftCount: {
      displayName: 'DriftCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    malformedCount: {
      displayName: 'MalformedCount';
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
    tool: {
      displayName: 'Tool';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validatedAt: {
      displayName: 'ValidatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validationId: {
      displayName: 'ValidationId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    wellFormedCount: {
      displayName: 'WellFormedCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
  };

  /**
   * Record zero-drift BPMN XML well-formedness census verification against storage/bpmn-wellformedness.edn.
   */
  export interface Params {
    readonly catalogId: ActionParam.PrimitiveType<'string'>;

    readonly censusSha256: ActionParam.PrimitiveType<'string'>;

    readonly driftCount: ActionParam.PrimitiveType<'integer'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly fileCount: ActionParam.PrimitiveType<'integer'>;

    readonly malformedCount: ActionParam.PrimitiveType<'integer'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly tool: ActionParam.PrimitiveType<'string'>;

    readonly validatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly validationId: ActionParam.PrimitiveType<'string'>;

    readonly wellFormedCount: ActionParam.PrimitiveType<'integer'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record zero-drift BPMN XML well-formedness census verification against storage/bpmn-wellformedness.edn.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordBpmnValidation.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordBpmnValidation.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record zero-drift BPMN XML well-formedness census verification against storage/bpmn-wellformedness.edn.
 * @param {ActionParam.PrimitiveType<"string">} catalogId
 * @param {ActionParam.PrimitiveType<"string">} censusSha256
 * @param {ActionParam.PrimitiveType<"integer">} driftCount
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"integer">} fileCount
 * @param {ActionParam.PrimitiveType<"integer">} malformedCount
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"string">} tool
 * @param {ActionParam.PrimitiveType<"timestamp">} validatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} validationId
 * @param {ActionParam.PrimitiveType<"integer">} wellFormedCount
 */
export interface recordBpmnValidation extends ActionDefinition<recordBpmnValidation.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordBpmnValidation';
    description: 'Record zero-drift BPMN XML well-formedness census verification against storage/bpmn-wellformedness.edn.';
    displayName: 'Record BPMN Artifact Validation';
    modifiedEntities: {
      BpmnArtifactValidation: {
        created: true;
        modified: false;
      };
    };
    parameters: recordBpmnValidation.ParamsDefinition;
    rid: 'ri.action.record-bpmn-validation';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-bpmn-validation';

    signatures: recordBpmnValidation.Signatures;
  };
  apiName: 'recordBpmnValidation';
  type: 'action';
  unsanitizedApiName: 'record-bpmn-validation';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordBpmnValidation: recordBpmnValidation = {
  apiName: 'recordBpmnValidation',
  type: 'action',
  unsanitizedApiName: 'record-bpmn-validation',
  osdkMetadata: $osdkMetadata,
};
