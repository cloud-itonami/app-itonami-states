import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordPilotExecutionRun {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    catalogId: {
      displayName: 'CatalogId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    dryRunOnly: {
      displayName: 'DryRunOnly';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    executedAt: {
      displayName: 'ExecutedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    failedCount: {
      displayName: 'FailedCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    model: {
      displayName: 'Model';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    parallelWorkers: {
      displayName: 'ParallelWorkers';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    plannedCount: {
      displayName: 'PlannedCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    runId: {
      displayName: 'RunId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    scriptKind: {
      displayName: 'ScriptKind';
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
    succeededCount: {
      displayName: 'SucceededCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    targetCount: {
      displayName: 'TargetCount';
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
  };

  /**
   * Record a fail-closed ADM2 pilot or record-upload governance receipt with Green-Cross egress off by default.
   */
  export interface Params {
    readonly catalogId: ActionParam.PrimitiveType<'string'>;

    readonly dryRunOnly: ActionParam.PrimitiveType<'boolean'>;

    readonly dryRunVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly failedCount: ActionParam.PrimitiveType<'integer'>;

    readonly model: ActionParam.PrimitiveType<'string'>;

    readonly parallelWorkers: ActionParam.PrimitiveType<'integer'>;

    readonly plannedCount: ActionParam.PrimitiveType<'integer'>;

    readonly runId: ActionParam.PrimitiveType<'string'>;

    readonly scriptKind: ActionParam.PrimitiveType<'string'>;

    readonly status: ActionParam.PrimitiveType<'string'>;

    readonly succeededCount: ActionParam.PrimitiveType<'integer'>;

    readonly targetCount: ActionParam.PrimitiveType<'integer'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a fail-closed ADM2 pilot or record-upload governance receipt with Green-Cross egress off by default.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordPilotExecutionRun.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordPilotExecutionRun.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a fail-closed ADM2 pilot or record-upload governance receipt with Green-Cross egress off by default.
 * @param {ActionParam.PrimitiveType<"string">} catalogId
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunOnly
 * @param {ActionParam.PrimitiveType<"boolean">} dryRunVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"timestamp">} executedAt
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"integer">} failedCount
 * @param {ActionParam.PrimitiveType<"string">} model
 * @param {ActionParam.PrimitiveType<"integer">} parallelWorkers
 * @param {ActionParam.PrimitiveType<"integer">} plannedCount
 * @param {ActionParam.PrimitiveType<"string">} runId
 * @param {ActionParam.PrimitiveType<"string">} scriptKind
 * @param {ActionParam.PrimitiveType<"string">} status
 * @param {ActionParam.PrimitiveType<"integer">} succeededCount
 * @param {ActionParam.PrimitiveType<"integer">} targetCount
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordPilotExecutionRun extends ActionDefinition<recordPilotExecutionRun.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordPilotExecutionRun';
    description: 'Record a fail-closed ADM2 pilot or record-upload governance receipt with Green-Cross egress off by default.';
    displayName: 'Record Pilot Execution Run';
    modifiedEntities: {
      PilotExecutionRun: {
        created: true;
        modified: false;
      };
    };
    parameters: recordPilotExecutionRun.ParamsDefinition;
    rid: 'ri.action.record-pilot-execution-run';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-pilot-execution-run';

    signatures: recordPilotExecutionRun.Signatures;
  };
  apiName: 'recordPilotExecutionRun';
  type: 'action';
  unsanitizedApiName: 'record-pilot-execution-run';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordPilotExecutionRun: recordPilotExecutionRun = {
  apiName: 'recordPilotExecutionRun',
  type: 'action',
  unsanitizedApiName: 'record-pilot-execution-run',
  osdkMetadata: $osdkMetadata,
};
