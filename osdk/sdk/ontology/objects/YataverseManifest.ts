import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { StateRegistryCatalog } from './StateRegistryCatalog.js';
import type { CorpusDataset } from './CorpusDataset.js';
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

export namespace YataverseManifest {
  export type PropertyKeys =
    | 'catalogId'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'fileCount'
    | 'fixedVectorCid'
    | 'manifestId'
    | 'manifestSha256'
    | 'ndjsonFileCount'
    | 'receiptCount'
    | 'status'
    | 'totalBytes'
    | 'totalRows'
    | 'validationDigest'
    | 'verifiedAt'
    | 'verifiedReceiptCount';

  export interface Links {
    readonly catalog: $SingleLinkAccessor<StateRegistryCatalog>;
    readonly datasets: CorpusDataset.ObjectSet;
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
     *   display name: 'FixedVectorCid'
     */
    readonly fixedVectorCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ManifestId'
     */
    readonly manifestId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ManifestSha256'
     */
    readonly manifestSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NdjsonFileCount'
     */
    readonly ndjsonFileCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReceiptCount'
     */
    readonly receiptCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Status'
     */
    readonly status: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TotalBytes'
     */
    readonly totalBytes: $PropType['long'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TotalRows'
     */
    readonly totalRows: $PropType['integer'] | undefined;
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
     *   display name: 'VerifiedReceiptCount'
     */
    readonly verifiedReceiptCount: $PropType['integer'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<YataverseManifest, YataverseManifest.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof YataverseManifest.Props = keyof YataverseManifest.Props,
  > = $Osdk.Instance<YataverseManifest, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof YataverseManifest.Props = keyof YataverseManifest.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface YataverseManifest extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'YataverseManifest';
  primaryKeyApiName: 'manifestId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: YataverseManifest.ObjectSet;
    props: YataverseManifest.Props;
    linksType: YataverseManifest.Links;
    strictProps: YataverseManifest.StrictProps;
    requiredProps: 'manifestId';
    apiName: 'YataverseManifest';
    description: 'Content-addressed CIDv1 raw/sha2-256 manifest (storage/cid-manifest.edn) and Ed25519 Yataverse put receipts (storage/yataverse-receipts/) for the government-organisation NDJSON corpus.';
    displayName: 'Yataverse Manifest';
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
      datasets: $ObjectMetadata.Link<CorpusDataset, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'manifestId';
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
       *   display name: 'FixedVectorCid'
       */
      fixedVectorCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ManifestId'
       */
      manifestId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ManifestSha256'
       */
      manifestSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NdjsonFileCount'
       */
      ndjsonFileCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReceiptCount'
       */
      receiptCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Status'
       */
      status: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TotalBytes'
       */
      totalBytes: $PropertyDef<'long', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TotalRows'
       */
      totalRows: $PropertyDef<'integer', 'nullable', 'single'>;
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
       *   display name: 'VerifiedReceiptCount'
       */
      verifiedReceiptCount: $PropertyDef<'integer', 'nullable', 'single'>;
    };
    rid: 'ri.YataverseManifest';
    status: 'ACTIVE';
    titleProperty: 'manifestSha256';
    type: 'object';
    visibility: undefined;
  };
}

export const YataverseManifest = {
  type: 'object',
  apiName: 'YataverseManifest',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'manifestId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.YataverseManifest',
  },
} satisfies YataverseManifest & { internalDoNotUseMetadata: { rid: string } } as YataverseManifest;
