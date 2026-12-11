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

export namespace BpmnArtifactValidation {
  export type PropertyKeys =
    | 'catalogId'
    | 'censusSha256'
    | 'driftCount'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'fileCount'
    | 'malformedCount'
    | 'status'
    | 'tool'
    | 'validatedAt'
    | 'validationDigest'
    | 'validationId'
    | 'wellFormedCount';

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
     *   display name: 'CensusSha256'
     */
    readonly censusSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DriftCount'
     */
    readonly driftCount: $PropType['integer'] | undefined;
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
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FileCount'
     */
    readonly fileCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MalformedCount'
     */
    readonly malformedCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Tool'
     */
    readonly tool: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidatedAt'
     */
    readonly validatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationId'
     */
    readonly validationId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'WellFormedCount'
     */
    readonly wellFormedCount: $PropType['integer'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<BpmnArtifactValidation, BpmnArtifactValidation.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BpmnArtifactValidation.Props = keyof BpmnArtifactValidation.Props,
  > = $Osdk.Instance<BpmnArtifactValidation, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BpmnArtifactValidation.Props = keyof BpmnArtifactValidation.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface BpmnArtifactValidation extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'BpmnArtifactValidation';
  primaryKeyApiName: 'validationId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: BpmnArtifactValidation.ObjectSet;
    props: BpmnArtifactValidation.Props;
    linksType: BpmnArtifactValidation.Links;
    strictProps: BpmnArtifactValidation.StrictProps;
    requiredProps: 'validationId';
    apiName: 'BpmnArtifactValidation';
    description: 'Well-formed XML census verification gate over data/gov/**/*.bpmn against storage/bpmn-wellformedness.edn with zero drift tolerance.';
    displayName: 'BPMN Artifact Validation';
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
    primaryKeyApiName: 'validationId';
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
       *   display name: 'CensusSha256'
       */
      censusSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DriftCount'
       */
      driftCount: $PropertyDef<'integer', 'nullable', 'single'>;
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
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FileCount'
       */
      fileCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MalformedCount'
       */
      malformedCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Tool'
       */
      tool: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidatedAt'
       */
      validatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationId'
       */
      validationId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WellFormedCount'
       */
      wellFormedCount: $PropertyDef<'integer', 'nullable', 'single'>;
    };
    rid: 'ri.BpmnArtifactValidation';
    status: 'ACTIVE';
    titleProperty: 'censusSha256';
    type: 'object';
    visibility: undefined;
  };
}

export const BpmnArtifactValidation = {
  type: 'object',
  apiName: 'BpmnArtifactValidation',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'validationId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.BpmnArtifactValidation',
  },
} satisfies BpmnArtifactValidation & { internalDoNotUseMetadata: { rid: string } } as BpmnArtifactValidation;
