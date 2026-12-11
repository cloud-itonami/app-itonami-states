import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { YataverseManifest } from './YataverseManifest.js';
import type { BpmnArtifactValidation } from './BpmnArtifactValidation.js';
import type { PilotExecutionRun } from './PilotExecutionRun.js';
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

export namespace StateRegistryCatalog {
  export type PropertyKeys =
    | 'appviewDirCount'
    | 'blueprintId'
    | 'bpmnFileCount'
    | 'catalogId'
    | 'countryDirCount'
    | 'domain'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'executionPlane'
    | 'isicRev5'
    | 'name'
    | 'ndjsonFileCount'
    | 'status'
    | 'validationDigest'
    | 'verifiedAt'
    | 'zeroShellAndMjsVerified';

  export interface Links {
    readonly bpmnValidations: BpmnArtifactValidation.ObjectSet;
    readonly manifests: YataverseManifest.ObjectSet;
    readonly pilotRuns: PilotExecutionRun.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AppviewDirCount'
     */
    readonly appviewDirCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BlueprintId'
     */
    readonly blueprintId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BpmnFileCount'
     */
    readonly bpmnFileCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CatalogId'
     */
    readonly catalogId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'CountryDirCount'
     */
    readonly countryDirCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Domain'
     */
    readonly domain: $PropType['string'] | undefined;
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
     *   display name: 'ExecutionPlane'
     */
    readonly executionPlane: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsicRev5'
     */
    readonly isicRev5: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Name'
     */
    readonly name: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NdjsonFileCount'
     */
    readonly ndjsonFileCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerifiedAt'
     */
    readonly verifiedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ZeroShellAndMjsVerified'
     */
    readonly zeroShellAndMjsVerified: $PropType['boolean'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<StateRegistryCatalog, StateRegistryCatalog.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof StateRegistryCatalog.Props = keyof StateRegistryCatalog.Props,
  > = $Osdk.Instance<StateRegistryCatalog, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof StateRegistryCatalog.Props = keyof StateRegistryCatalog.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface StateRegistryCatalog extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'StateRegistryCatalog';
  primaryKeyApiName: 'catalogId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: StateRegistryCatalog.ObjectSet;
    props: StateRegistryCatalog.Props;
    linksType: StateRegistryCatalog.Links;
    strictProps: StateRegistryCatalog.StrictProps;
    requiredProps: 'catalogId';
    apiName: 'StateRegistryCatalog';
    description: 'Canonical blueprint.edn registry catalog entry and census snapshot for cloud-itonami/app-itonami-states (ISIC Rev.5 6390, :government/organisation-corpus).';
    displayName: 'State Registry Catalog';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      bpmnValidations: $ObjectMetadata.Link<BpmnArtifactValidation, true>;
      manifests: $ObjectMetadata.Link<YataverseManifest, true>;
      pilotRuns: $ObjectMetadata.Link<PilotExecutionRun, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'catalogId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AppviewDirCount'
       */
      appviewDirCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BlueprintId'
       */
      blueprintId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BpmnFileCount'
       */
      bpmnFileCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CatalogId'
       */
      catalogId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CountryDirCount'
       */
      countryDirCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Domain'
       */
      domain: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'ExecutionPlane'
       */
      executionPlane: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsicRev5'
       */
      isicRev5: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Name'
       */
      name: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NdjsonFileCount'
       */
      ndjsonFileCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerifiedAt'
       */
      verifiedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ZeroShellAndMjsVerified'
       */
      zeroShellAndMjsVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
    };
    rid: 'ri.StateRegistryCatalog';
    status: 'ACTIVE';
    titleProperty: 'name';
    type: 'object';
    visibility: undefined;
  };
}

export const StateRegistryCatalog = {
  type: 'object',
  apiName: 'StateRegistryCatalog',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'catalogId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.StateRegistryCatalog',
  },
} satisfies StateRegistryCatalog & { internalDoNotUseMetadata: { rid: string } } as StateRegistryCatalog;
