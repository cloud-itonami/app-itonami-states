import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { StateRegistryCatalog } from './StateRegistryCatalog.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace PilotExecutionRun {
  export type PropertyKeys =
    | 'catalogId'
    | 'dryRunOnly'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executedAt'
    | 'executionMode'
    | 'failedCount'
    | 'model'
    | 'parallelWorkers'
    | 'plannedCount'
    | 'runId'
    | 'scriptKind'
    | 'status'
    | 'succeededCount'
    | 'targetCount'
    | 'validationDigest';

  export interface Links {
    readonly catalog: $SingleLinkAccessor<StateRegistryCatalog>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CatalogId'
     */
    readonly catalogId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DryRunOnly'
     */
    readonly dryRunOnly: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DryRunVerified'
     */
    readonly dryRunVerified: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutedAt'
     */
    readonly executedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FailedCount'
     */
    readonly failedCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Model'
     */
    readonly model: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ParallelWorkers'
     */
    readonly parallelWorkers: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PlannedCount'
     */
    readonly plannedCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RunId'
     */
    readonly runId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ScriptKind'
     */
    readonly scriptKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SucceededCount'
     */
    readonly succeededCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetCount'
     */
    readonly targetCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<PilotExecutionRun, PilotExecutionRun.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PilotExecutionRun.Props = keyof PilotExecutionRun.Props,
  > = $Osdk.Instance<PilotExecutionRun, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof PilotExecutionRun.Props = keyof PilotExecutionRun.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface PilotExecutionRun extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'PilotExecutionRun';
  primaryKeyApiName: 'runId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: PilotExecutionRun.ObjectSet;
    props: PilotExecutionRun.Props;
    linksType: PilotExecutionRun.Links;
    strictProps: PilotExecutionRun.StrictProps;
    requiredProps: 'runId';
    apiName: 'PilotExecutionRun';
    description: 'Governed execution or dry-run receipt for ADM2 pilot orchestration (tools/260303-adm2-pilot-codex-run.mts) or state record upload (scripts/upload-state-records.mts) under ADR-2608130100 and ADR-0093.';
    displayName: 'Pilot Execution Run';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      catalog: $ObjectMetadata.Link<StateRegistryCatalog, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'runId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CatalogId'
       */
      catalogId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DryRunOnly'
       */
      dryRunOnly: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DryRunVerified'
       */
      dryRunVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutedAt'
       */
      executedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FailedCount'
       */
      failedCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Model'
       */
      model: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ParallelWorkers'
       */
      parallelWorkers: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PlannedCount'
       */
      plannedCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RunId'
       */
      runId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ScriptKind'
       */
      scriptKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SucceededCount'
       */
      succeededCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetCount'
       */
      targetCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.PilotExecutionRun';
    status: 'ACTIVE';
    titleProperty: 'scriptKind';
    type: 'object';
    visibility: undefined;
  };
}

export const PilotExecutionRun = {
  type: 'object',
  apiName: 'PilotExecutionRun',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'runId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.PilotExecutionRun',
  },
} satisfies PilotExecutionRun & { internalDoNotUseMetadata: { rid: string } } as PilotExecutionRun;
