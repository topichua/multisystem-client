import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { getCharacteristicErrorMessage } from "@/features/characteristics/api/characteristic-error-message";
import { useCharacteristicsStore } from "@/features/characteristics/model/use-characteristics-store";
import { normalizeCharacteristicLabel } from "@/features/characteristics/utils/characteristic-label";
import { useNotification } from "@/shared/components/notification/use-notification";

import {
  buildCharacteristicSections,
  filterCharacteristicSections,
} from "../characteristic-sections.utils";
import { CHARACTERISTIC_GROUP_NAME_MAX_LENGTH } from "../products-characteristics.constants";

export const useCharacteristicGroupsController = (searchValue: string) => {
  const { t } = useTranslation();
  const store = useCharacteristicsStore();
  const notification = useNotification();
  const [collapsedGroupIds, setCollapsedGroupIds] = useState<
    ReadonlySet<number>
  >(new Set());

  const isSearching = searchValue.trim().length > 0;

  const sections = useMemo(
    () =>
      filterCharacteristicSections(
        buildCharacteristicSections(store.items, store.groups),
        searchValue,
      ),
    [searchValue, store.groups, store.items],
  );

  const toggleGroup = useCallback((groupId: number) => {
    setCollapsedGroupIds((current) => {
      const next = new Set(current);

      if (!next.delete(groupId)) {
        next.add(groupId);
      }

      return next;
    });
  }, []);

  const expandGroup = useCallback((groupId: number) => {
    setCollapsedGroupIds((current) => {
      const next = new Set(current);
      next.delete(groupId);
      return next;
    });
  }, []);

  const getGroupNameError = (name: string, groupId?: number): string | null => {
    if (!name.trim()) {
      return t("characteristics.groups.nameRequired");
    }

    if (name.trim().length > CHARACTERISTIC_GROUP_NAME_MAX_LENGTH) {
      return t("characteristics.groups.nameTooLong");
    }

    const isTaken = store.groups.some(
      (group) =>
        group.id !== groupId &&
        normalizeCharacteristicLabel(group.name) ===
          normalizeCharacteristicLabel(name),
    );

    return isTaken ? t("characteristics.groups.nameTaken") : null;
  };

  const runGroupAction = async (
    action: () => Promise<unknown>,
    texts: { success: string; failed: string },
  ): Promise<boolean> => {
    try {
      await action();
      notification.success({ title: texts.success });
      return true;
    } catch (error) {
      notification.error({
        title: getCharacteristicErrorMessage(error, t, texts.failed),
      });
      return false;
    }
  };

  const createGroup = (name: string) =>
    runGroupAction(() => store.createGroup(name.trim()), {
      success: t("characteristics.groups.created"),
      failed: t("characteristics.groups.createFailed"),
    });

  const renameGroup = (groupId: number, name: string) =>
    runGroupAction(() => store.renameGroup(groupId, name.trim()), {
      success: t("characteristics.groups.renamed"),
      failed: t("characteristics.groups.renameFailed"),
    });

  const deleteGroup = (groupId: number) =>
    runGroupAction(() => store.deleteGroup(groupId), {
      success: t("characteristics.groups.deleted"),
      failed: t("characteristics.groups.deleteFailed"),
    });

  return {
    sections,
    groupsCount: store.groups.length,
    saveLoading: store.saveLoading,
    isGroupOpen: (groupId: number) =>
      isSearching || !collapsedGroupIds.has(groupId),
    getGroupNameError,
    toggleGroup,
    expandGroup,
    createGroup,
    renameGroup,
    deleteGroup,
  };
};

export type CharacteristicGroupsController = ReturnType<
  typeof useCharacteristicGroupsController
>;
