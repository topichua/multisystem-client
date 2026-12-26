import type {
  Characteristic,
  CharacteristicGroup,
} from "@/features/characteristics/model/characteristic.types";

import { sortCharacteristicsByOrder } from "./products-characteristics.utils";

export type CharacteristicSection = {
  /** `null` — fields without a group. */
  group: CharacteristicGroup | null;
  characteristics: Characteristic[];
};

/** Fields without a group come first, then groups in the order of the server. */
export function buildCharacteristicSections(
  characteristics: Characteristic[],
  groups: CharacteristicGroup[],
): CharacteristicSection[] {
  const sorted = sortCharacteristicsByOrder(characteristics);
  const groupIds = new Set(groups.map((group) => group.id));
  const ungrouped = sorted.filter(
    (item) => item.group == null || !groupIds.has(item.group.id),
  );

  return [
    ...(ungrouped.length > 0
      ? [{ group: null, characteristics: ungrouped }]
      : []),
    ...groups.map((group) => ({
      group,
      characteristics: sorted.filter((item) => item.group?.id === group.id),
    })),
  ];
}

/** The search looks at the group and field names; groups without matches are hidden. */
export function filterCharacteristicSections(
  sections: CharacteristicSection[],
  search: string,
): CharacteristicSection[] {
  const normalizedSearch = search.trim().toLowerCase();

  if (!normalizedSearch) {
    return sections;
  }

  return sections
    .map((section) => ({
      ...section,
      characteristics: section.characteristics.filter((item) =>
        [section.group?.name, item.label, item.displayName, item.key]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch),
      ),
    }))
    .filter((section) => section.characteristics.length > 0);
}

export function flattenCharacteristicSections(
  sections: CharacteristicSection[],
): Characteristic[] {
  return sections.flatMap((section) => section.characteristics);
}
