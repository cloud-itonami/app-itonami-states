import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { GovernmentOrgRecord } from './GovernmentOrgRecord.js';
import type { CountryAppviewProfile } from './CountryAppviewProfile.js';
import type { RepositoryAnchor } from './RepositoryAnchor.js';
import type { SekaiShushuDomain } from './SekaiShushuDomain.js';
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
    | 'blueprintId'
    | 'canonicalTargetId'
    | 'catalogId'
    | 'catalogName'
    | 'createdAt'
    | 'domainKey'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'isicRev5Code'
    | 'lastUpdated'
    | 'ontologyVerificationState'
    | 'repositoryAnchorId'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly appviewProfiles: CountryAppviewProfile.ObjectSet;
    readonly canonicalDomain: $SingleLinkAccessor<SekaiShushuDomain>;
    readonly orgRecords: GovernmentOrgRecord.ObjectSet;
    readonly repositoryAnchor: $SingleLinkAccessor<RepositoryAnchor>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BlueprintId'
     */
    readonly blueprintId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CanonicalTargetId'
     */
    readonly canonicalTargetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CatalogId'
     */
    readonly catalogId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'CatalogName'
     */
    readonly catalogName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DomainKey'
     */
    readonly domainKey: $PropType['string'] | undefined;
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
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IsicRev5Code'
     */
    readonly isicRev5Code: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LastUpdated'
     */
    readonly lastUpdated: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OntologyVerificationState'
     */
    readonly ontologyVerificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RepositoryAnchorId'
     */
    readonly repositoryAnchorId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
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
    description: 'Canonical blueprint.edn registry catalog entry and census snapshot for the itonami-states corpus (ISIC Rev.5 6390, :government/organisation-corpus).';
    displayName: 'State Registry Catalog';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    inverseInterfaceMap: {
      'gov.DomainGovernedArtifact': {};
    };
    links: {
      appviewProfiles: $ObjectMetadata.Link<CountryAppviewProfile, true>;
      canonicalDomain: $ObjectMetadata.Link<SekaiShushuDomain, false>;
      orgRecords: $ObjectMetadata.Link<GovernmentOrgRecord, true>;
      repositoryAnchor: $ObjectMetadata.Link<RepositoryAnchor, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'catalogId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BlueprintId'
       */
      blueprintId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CanonicalTargetId'
       */
      canonicalTargetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CatalogId'
       */
      catalogId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CatalogName'
       */
      catalogName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DomainKey'
       */
      domainKey: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IsicRev5Code'
       */
      isicRev5Code: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LastUpdated'
       */
      lastUpdated: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OntologyVerificationState'
       */
      ontologyVerificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RepositoryAnchorId'
       */
      repositoryAnchorId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.StateRegistryCatalog';
    status: 'ACTIVE';
    titleProperty: 'catalogId';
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
