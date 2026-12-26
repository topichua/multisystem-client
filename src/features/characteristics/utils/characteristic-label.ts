import type { CharacteristicGroupRef } from "@/features/characteristics/model/characteristic.types";

type CharacteristicLabelSource = {
  label: string;
  displayName?: string | null;
  group?: CharacteristicGroupRef | null;
};

/** Same comparison as on the server: outer spaces and letter case are ignored. */
export const normalizeCharacteristicLabel = (value: string): string =>
  value.trim().toLowerCase();

const withGroupName = (
  label: string,
  group: CharacteristicGroupRef | null | undefined,
): string => (group ? `${label} · ${group.name}` : label);

/** Field name with its group, e.g. `Розмір · Взуття`. */
export const getCharacteristicFullLabel = (
  field: CharacteristicLabelSource,
): string => withGroupName(field.label, field.group);

/** Same, but prefers the store name when the field has one. */
export const getCharacteristicFullDisplayLabel = (
  field: CharacteristicLabelSource,
): string =>
  withGroupName(field.displayName?.trim() || field.label, field.group);

type FieldNameLookup = {
  label: string;
  groupId: number | null;
  excludeId?: number;
};

export const isCharacteristicLabelTaken = (
  fields: ReadonlyArray<CharacteristicLabelSource & { id: number }>,
  { label, groupId, excludeId }: FieldNameLookup,
): boolean => {
  const normalizedLabel = normalizeCharacteristicLabel(label);

  return fields.some(
    (field) =>
      field.id !== excludeId &&
      (field.group?.id ?? null) === groupId &&
      normalizeCharacteristicLabel(field.label) === normalizedLabel,
  );
};
