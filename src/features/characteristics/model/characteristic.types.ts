export type CharacteristicFieldType = "options" | "text";

export type CharacteristicGroupRef = {
  id: number;
  name: string;
};

export type CharacteristicGroup = CharacteristicGroupRef & {
  /** Includes archived fields; only a group with 0 fields can be deleted. */
  fieldCount: number;
};

export type CharacteristicGroupsListResponse = {
  workspaceId: number;
  items: CharacteristicGroup[];
};

export type CharacteristicGroupPayload = {
  name: string;
};

export type CharacteristicBase = {
  id: number;
  key: string;
  label: string;
  displayName?: string | null;
  type: CharacteristicFieldType;
  group?: CharacteristicGroupRef | null;
  sortOrder: number;
  archivedAt: string | null;
};

/** Option shape returned by the characteristics list endpoint. */
export type CharacteristicListOption = {
  id: number;
  label: string;
  /** Only for known colors of a color field. */
  hex?: string | null;
  archivedAt: string | null;
};

export type Characteristic = CharacteristicBase & {
  options?: CharacteristicListOption[];
};

export type CharacteristicOption = {
  optionId: number;
  label: string;
  /** Only for known colors of a color field. */
  hex?: string | null;
  productCount: number;
  productVariantCount: number;
  archivedAt: string | null;
};

export type CharacteristicTopTextValue = {
  value: string;
  productCount: number;
  productVariantCount: number;
};

export type CharacteristicDetail = CharacteristicBase & {
  totalProducts?: number;
  options?: CharacteristicOption[];
  topTextValues?: CharacteristicTopTextValue[];
};

export type CharacteristicsListResponse = {
  workspaceId: number;
  items: Characteristic[];
};

export type CharacteristicCreatePayload = {
  key: string;
  label: string;
  displayName?: string;
  type: CharacteristicFieldType;
  groupId?: number | null;
  options?: string[];
  sortOrder: number;
};

export type CharacteristicUpdatePayload = {
  label?: string;
  displayName?: string | null;
  /** `null` moves the field out of its group. */
  groupId?: number | null;
  options?: string[];
  sortOrder?: number;
};

export type CharacteristicOptionPayload = {
  label: string;
};

export type CharacteristicLibraryField = {
  key: string;
  label: string;
  displayLabel: string;
  type: CharacteristicFieldType;
  typeLabel: string;
  options: string[];
  description?: string;
  sortOrder: number;
  alreadyInstalled: boolean;
  workspaceFieldId: number | null;
};

export type CharacteristicLibraryGroup = {
  key: string;
  label: string;
  icon: string;
  fieldCount: number;
  sortOrder: number;
  fields: CharacteristicLibraryField[];
};

export type CharacteristicLibraryResponse = {
  workspaceId: number;
  featured: CharacteristicLibraryField[];
  groups: CharacteristicLibraryGroup[];
};

export type CharacteristicLibraryInstallPayload = {
  key: string;
  groupKey?: string;
};

export type CharacteristicLibraryInstallResponse = {
  field: Characteristic;
  groupKey: string | null;
};

export type CharacteristicLibraryInstallGroupPayload = {
  groupKey: string;
};

export type CharacteristicLibraryInstallGroupSkipped = {
  key: string;
  workspaceFieldId: number | null;
  reason: string;
};

export type CharacteristicLibraryInstallGroupResponse = {
  groupKey: string;
  installed: Characteristic[];
  skipped: CharacteristicLibraryInstallGroupSkipped[];
};
