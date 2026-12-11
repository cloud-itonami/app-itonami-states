import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { YataverseManifest } from './YataverseManifest.js';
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

export namespace CorpusDataset {
  export type PropertyKeys =
    | 'byteCount'
    | 'cid'
    | 'countryIso'
    | 'datasetId'
    | 'dryRunVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'kind'
    | 'manifestId'
    | 'receiptVerified'
    | 'recordedAt'
    | 'relativePath'
    | 'rowCount'
    | 'sha256'
    | 'status'
    | 'validationDigest';

  export interface Links {
    readonly manifest: $SingleLinkAccessor<YataverseManifest>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ByteCount'
     */
    readonly byteCount: $PropType['long'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Cid'
     */
    readonly cid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CountryIso'
     */
    readonly countryIso: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DatasetId'
     */
    readonly datasetId: $PropType['string'];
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
     *   display name: 'Kind'
     */
    readonly kind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ManifestId'
     */
    readonly manifestId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReceiptVerified'
     */
    readonly receiptVerified: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RecordedAt'
     */
    readonly recordedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RelativePath'
     */
    readonly relativePath: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RowCount'
     */
    readonly rowCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Sha256'
     */
    readonly sha256: $PropType['string'] | undefined;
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
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CorpusDataset, CorpusDataset.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CorpusDataset.Props = keyof CorpusDataset.Props,
  > = $Osdk.Instance<CorpusDataset, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CorpusDataset.Props = keyof CorpusDataset.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CorpusDataset extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CorpusDataset';
  primaryKeyApiName: 'datasetId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CorpusDataset.ObjectSet;
    props: CorpusDataset.Props;
    linksType: CorpusDataset.Links;
    strictProps: CorpusDataset.StrictProps;
    requiredProps: 'datasetId';
    apiName: 'CorpusDataset';
    description: 'Individual government-organisation NDJSON or static-profile-data artifact anchored by CIDv1 and Yataverse receipt verification.';
    displayName: 'Corpus Dataset';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      manifest: $ObjectMetadata.Link<YataverseManifest, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'datasetId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ByteCount'
       */
      byteCount: $PropertyDef<'long', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Cid'
       */
      cid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CountryIso'
       */
      countryIso: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DatasetId'
       */
      datasetId: $PropertyDef<'string', 'non-nullable', 'single'>;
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
       *   display name: 'Kind'
       */
      kind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ManifestId'
       */
      manifestId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReceiptVerified'
       */
      receiptVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RecordedAt'
       */
      recordedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RelativePath'
       */
      relativePath: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RowCount'
       */
      rowCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Sha256'
       */
      sha256: $PropertyDef<'string', 'nullable', 'single'>;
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
    };
    rid: 'ri.CorpusDataset';
    status: 'ACTIVE';
    titleProperty: 'relativePath';
    type: 'object';
    visibility: undefined;
  };
}

export const CorpusDataset = {
  type: 'object',
  apiName: 'CorpusDataset',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'datasetId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CorpusDataset',
  },
} satisfies CorpusDataset & { internalDoNotUseMetadata: { rid: string } } as CorpusDataset;
