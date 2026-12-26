import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";

import { getApiErrorMessage } from "@/api/get-api-error-message";
import { getProductCharacteristicPath, pagesMap } from "@/app/router/pages-map";
import {
  getCharacteristicErrorMessage,
  getFieldNameTakenMessage,
} from "@/features/characteristics/api/characteristic-error-message";
import type {
  CharacteristicBase,
  CharacteristicOption,
  CharacteristicTopTextValue,
} from "@/features/characteristics/model/characteristic.types";
import { useCharacteristicsStore } from "@/features/characteristics/model/use-characteristics-store";
import { isCharacteristicLabelTaken } from "@/features/characteristics/utils/characteristic-label";
import { useNotification } from "@/shared/components/notification/use-notification";

import {
  buildCharacteristicSections,
  flattenCharacteristicSections,
} from "../characteristic-sections.utils";
import type { CharacteristicGroupOption } from "../components/characteristic-group-field";
import {
  CHARACTERISTIC_NAME_MAX_LENGTH,
  CHARACTERISTIC_OPTION_VALUE_MAX_LENGTH,
} from "../products-characteristics.constants";
import {
  hasDuplicateCharacteristicOptionValue,
  resolveNextCharacteristicIdAfterDelete,
} from "../products-characteristics.utils";

export const useProductCharacteristicDetailController = () => {
  const { t } = useTranslation();
  const { characteristicId } = useParams<{ characteristicId: string }>();
  const navigate = useNavigate();
  const store = useCharacteristicsStore();
  const notification = useNotification();
  const [isAddingOption, setIsAddingOption] = useState(false);
  const [optionValue, setOptionValue] = useState("");
  const [renamingOptionId, setRenamingOptionId] = useState<number | null>(null);
  const [renamingOptionValue, setRenamingOptionValue] = useState("");
  const [isRenamingCharacteristic, setIsRenamingCharacteristic] =
    useState(false);
  const [renamingCharacteristicLabel, setRenamingCharacteristicLabel] =
    useState("");
  const [displayNameValue, setDisplayNameValue] = useState("");
  const [syncedDisplayNameKey, setSyncedDisplayNameKey] = useState<{
    id: number | null;
    displayName: string;
  }>({ id: null, displayName: "" });
  const [archiveModalOpen, setArchiveModalOpen] = useState(false);
  const [optionArchiveTarget, setOptionArchiveTarget] = useState<{
    optionId: number;
    label: string;
  } | null>(null);

  const characteristicIdNumber = useMemo(() => {
    const parsedId = characteristicId != null ? Number(characteristicId) : NaN;

    return Number.isFinite(parsedId) ? parsedId : null;
  }, [characteristicId]);

  const characteristicFromList = useMemo(
    () =>
      characteristicIdNumber != null
        ? store.items.find((item) => item.id === characteristicIdNumber)
        : undefined,
    [characteristicIdNumber, store.items],
  );

  const detailCharacteristic = useMemo(
    () =>
      store.activeCharacteristic?.id === characteristicIdNumber
        ? store.activeCharacteristic
        : null,
    [characteristicIdNumber, store.activeCharacteristic],
  );

  const characteristic = useMemo<CharacteristicBase | undefined>(() => {
    const matchedCharacteristic =
      detailCharacteristic ?? characteristicFromList;

    return matchedCharacteristic;
  }, [characteristicFromList, detailCharacteristic]);

  const serverDisplayName = characteristic?.displayName?.trim() ?? "";
  const serverDisplayNameId = characteristic?.id ?? null;

  if (
    serverDisplayNameId !== syncedDisplayNameKey.id ||
    serverDisplayName !== syncedDisplayNameKey.displayName
  ) {
    setSyncedDisplayNameKey({
      id: serverDisplayNameId,
      displayName: serverDisplayName,
    });
    setDisplayNameValue(serverDisplayName);
  }

  useEffect(() => {
    if (store.items.length > 0 || store.listLoading) {
      return;
    }

    void store.loadCharacteristics();
  }, [store, store.items.length, store.listLoading]);

  useEffect(() => {
    if (characteristicIdNumber == null) {
      return;
    }

    void store.loadCharacteristicById(characteristicIdNumber);
  }, [characteristicIdNumber, store]);

  const options = useMemo<CharacteristicOption[]>(
    () =>
      detailCharacteristic?.type === "options"
        ? (detailCharacteristic.options ?? [])
        : [],
    [detailCharacteristic],
  );

  const topTextValues = useMemo<CharacteristicTopTextValue[]>(
    () =>
      detailCharacteristic?.type === "text"
        ? (detailCharacteristic.topTextValues ?? [])
        : [],
    [detailCharacteristic],
  );

  const totalProducts = detailCharacteristic?.totalProducts ?? 0;

  const validateCharacteristicLabel = useCallback(
    (label: string): boolean => {
      if (!label) {
        notification.error({ title: t("characteristics.nameRequired") });
        return false;
      }

      if (label.length > CHARACTERISTIC_NAME_MAX_LENGTH) {
        notification.error({ title: t("characteristics.nameTooLong") });
        return false;
      }

      return true;
    },
    [notification, t],
  );

  const validateOptionValue = useCallback(
    (value: string, excludeIndex?: number): boolean => {
      if (!value) {
        notification.error({ title: t("characteristics.optionValueRequired") });
        return false;
      }

      if (value.length > CHARACTERISTIC_OPTION_VALUE_MAX_LENGTH) {
        notification.error({ title: t("characteristics.optionValueTooLong") });
        return false;
      }

      if (
        hasDuplicateCharacteristicOptionValue(
          options.map((option) => option.label),
          value,
          excludeIndex,
        )
      ) {
        notification.error({
          title: t("characteristics.duplicateOptionValue"),
        });
        return false;
      }

      return true;
    },
    [notification, options, t],
  );

  const cancelRenameCharacteristic = useCallback(() => {
    setIsRenamingCharacteristic(false);
    setRenamingCharacteristicLabel("");
  }, []);

  const closeAddOption = useCallback(() => {
    setIsAddingOption(false);
    setOptionValue("");
  }, []);

  const cancelRenameOption = useCallback(() => {
    setRenamingOptionId(null);
    setRenamingOptionValue("");
  }, []);

  const openAddOption = useCallback(() => {
    cancelRenameCharacteristic();
    cancelRenameOption();
    setOptionValue("");
    setIsAddingOption(true);
  }, [cancelRenameCharacteristic, cancelRenameOption]);

  const openRenameOption = useCallback(
    (optionId: number, value: string) => {
      cancelRenameCharacteristic();
      closeAddOption();
      setRenamingOptionId(optionId);
      setRenamingOptionValue(value);
    },
    [cancelRenameCharacteristic, closeAddOption],
  );

  const openRenameCharacteristic = useCallback(() => {
    if (!characteristic) {
      return;
    }

    closeAddOption();
    cancelRenameOption();
    setIsRenamingCharacteristic(true);
    setRenamingCharacteristicLabel(characteristic.label);
  }, [cancelRenameOption, characteristic, closeAddOption]);

  const handleRenameCharacteristic = useCallback(async () => {
    if (!characteristic) {
      return;
    }

    const label = renamingCharacteristicLabel.trim();

    if (!validateCharacteristicLabel(label)) {
      return;
    }

    if (characteristic.label === label) {
      cancelRenameCharacteristic();
      return;
    }

    if (
      isCharacteristicLabelTaken(store.items, {
        label,
        groupId: characteristic.group?.id ?? null,
        excludeId: characteristic.id,
      })
    ) {
      notification.error({
        title: getFieldNameTakenMessage(t, characteristic.group?.name),
      });
      return;
    }

    try {
      await store.updateCharacteristic(characteristic.id, { label });
      notification.success({ title: t("characteristics.updated") });
      cancelRenameCharacteristic();
    } catch (error) {
      notification.error({
        title: getCharacteristicErrorMessage(
          error,
          t,
          t("characteristics.updateFailed"),
        ),
      });
    }
  }, [
    cancelRenameCharacteristic,
    characteristic,
    notification,
    renamingCharacteristicLabel,
    store,
    t,
    validateCharacteristicLabel,
  ]);

  const groupOptions = useMemo<CharacteristicGroupOption[]>(() => {
    if (!characteristic) {
      return [];
    }

    return [
      { id: null, name: t("characteristics.groups.none") },
      ...store.groups,
    ].map((group) => ({
      groupId: group.id,
      name: group.name,
      isNameTaken:
        group.id !== (characteristic.group?.id ?? null) &&
        isCharacteristicLabelTaken(store.items, {
          label: characteristic.label,
          groupId: group.id,
          excludeId: characteristic.id,
        }),
    }));
  }, [characteristic, store.groups, store.items, t]);

  const handleMoveToGroup = useCallback(
    async (groupId: number | null) => {
      if (!characteristic) {
        return;
      }

      try {
        await store.updateCharacteristic(characteristic.id, { groupId });
        notification.success({ title: t("characteristics.groups.moved") });
      } catch (error) {
        notification.error({
          title: getCharacteristicErrorMessage(
            error,
            t,
            t("characteristics.updateFailed"),
          ),
        });
      }
    },
    [characteristic, notification, store, t],
  );

  const handleSaveDisplayName = useCallback(async () => {
    if (!characteristic) {
      return;
    }

    const nextDisplayName = displayNameValue.trim();
    const currentDisplayName = characteristic.displayName?.trim() ?? "";

    if (nextDisplayName.length > CHARACTERISTIC_NAME_MAX_LENGTH) {
      notification.error({ title: t("characteristics.displayNameTooLong") });
      setDisplayNameValue(currentDisplayName);
      return;
    }

    if (nextDisplayName === currentDisplayName) {
      setDisplayNameValue(currentDisplayName);
      return;
    }

    try {
      await store.updateCharacteristic(characteristic.id, {
        displayName: nextDisplayName || null,
      });
      notification.success({ title: t("characteristics.updated") });
    } catch (error) {
      setDisplayNameValue(currentDisplayName);
      notification.error({
        title: getApiErrorMessage(error, t("characteristics.updateFailed")),
      });
    }
  }, [characteristic, displayNameValue, notification, store, t]);

  const handleCreateOption = useCallback(async () => {
    if (!characteristic || characteristic.type !== "options") {
      return;
    }

    const value = optionValue.trim();

    if (!validateOptionValue(value)) {
      return;
    }

    try {
      await store.createCharacteristicOption(characteristic.id, {
        label: value,
      });
      notification.success({ title: t("characteristics.valueAdded") });
      closeAddOption();
    } catch (error) {
      notification.error({
        title: getApiErrorMessage(error, t("characteristics.updateFailed")),
      });
    }
  }, [
    characteristic,
    closeAddOption,
    notification,
    optionValue,
    store,
    t,
    validateOptionValue,
  ]);

  const handleRenameOption = useCallback(
    async (optionId: number) => {
      if (!characteristic || characteristic.type !== "options") {
        return;
      }

      const value = renamingOptionValue.trim();
      const optionIndex = options.findIndex(
        (option) => option.optionId === optionId,
      );
      const currentValue = options[optionIndex]?.label;

      if (optionIndex === -1) {
        cancelRenameOption();
        return;
      }

      if (!validateOptionValue(value, optionIndex)) {
        return;
      }

      if (currentValue === value) {
        cancelRenameOption();
        return;
      }

      try {
        await store.updateCharacteristicOption(characteristic.id, optionId, {
          label: value,
        });
        notification.success({ title: t("characteristics.valueUpdated") });
        cancelRenameOption();
      } catch (error) {
        notification.error({
          title: getApiErrorMessage(error, t("characteristics.updateFailed")),
        });
      }
    },
    [
      cancelRenameOption,
      characteristic,
      notification,
      options,
      renamingOptionValue,
      store,
      t,
      validateOptionValue,
    ],
  );

  const handleDeleteOption = useCallback(
    async (optionId: number) => {
      if (!characteristic || characteristic.type !== "options") {
        return;
      }

      try {
        await store.deleteCharacteristicOption(characteristic.id, optionId);

        if (renamingOptionId === optionId) {
          cancelRenameOption();
        }

        notification.success({ title: t("characteristics.valueDeleted") });
      } catch (error) {
        notification.error({
          title: getApiErrorMessage(error, t("characteristics.updateFailed")),
        });
      }
    },
    [
      cancelRenameOption,
      characteristic,
      notification,
      renamingOptionId,
      store,
      t,
    ],
  );

  const handleDeleteCharacteristic = useCallback(async () => {
    if (!characteristic) {
      return;
    }

    const nextCharacteristicId = resolveNextCharacteristicIdAfterDelete(
      flattenCharacteristicSections(
        buildCharacteristicSections(store.items, store.groups),
      ),
      characteristic.id,
    );

    try {
      await store.deleteCharacteristic(characteristic.id);
      notification.success({ title: t("characteristics.deleted") });

      if (nextCharacteristicId != null) {
        navigate(getProductCharacteristicPath(nextCharacteristicId));
        return;
      }

      navigate(pagesMap.productsCharacteristics);
    } catch (error) {
      notification.error({
        title: getApiErrorMessage(error, t("characteristics.deleteFailed")),
      });
    }
  }, [characteristic, notification, navigate, store, t]);

  const openArchiveModal = useCallback(() => {
    setOptionArchiveTarget(null);
    setArchiveModalOpen(true);
  }, []);

  const closeArchiveModal = useCallback(() => {
    setArchiveModalOpen(false);
    setOptionArchiveTarget(null);
  }, []);

  const handleArchiveCharacteristic = useCallback(async () => {
    if (!characteristic) {
      return;
    }

    try {
      await store.archiveCharacteristic(characteristic.id);
      notification.success({ title: t("characteristics.archiveSuccess") });
      closeArchiveModal();
    } catch (error) {
      notification.error({
        title: getApiErrorMessage(error, t("characteristics.archiveFailed")),
      });
    }
  }, [characteristic, closeArchiveModal, notification, store, t]);

  const handleUnarchiveCharacteristic = useCallback(async () => {
    if (!characteristic) {
      return;
    }

    try {
      await store.unarchiveCharacteristic(characteristic.id);
      notification.success({ title: t("characteristics.unarchiveSuccess") });
    } catch (error) {
      notification.error({
        title: getApiErrorMessage(error, t("characteristics.unarchiveFailed")),
      });
    }
  }, [characteristic, notification, store, t]);

  const openOptionArchiveModal = useCallback(
    (optionId: number) => {
      const option = options.find((item) => item.optionId === optionId);

      if (option == null) {
        return;
      }

      setArchiveModalOpen(false);
      setOptionArchiveTarget({
        optionId: option.optionId,
        label: option.label,
      });
    },
    [options],
  );

  const handleArchiveOption = useCallback(async () => {
    if (!characteristic || optionArchiveTarget == null) {
      return;
    }

    try {
      await store.archiveCharacteristicOption(
        characteristic.id,
        optionArchiveTarget.optionId,
      );
      notification.success({
        title: t("characteristics.optionArchiveSuccess"),
      });
      closeArchiveModal();
    } catch (error) {
      notification.error({
        title: getApiErrorMessage(
          error,
          t("characteristics.optionArchiveFailed"),
        ),
      });
    }
  }, [
    characteristic,
    closeArchiveModal,
    notification,
    optionArchiveTarget,
    store,
    t,
  ]);

  const handleUnarchiveOption = useCallback(
    async (optionId: number) => {
      if (!characteristic) {
        return;
      }

      try {
        await store.unarchiveCharacteristicOption(characteristic.id, optionId);
        notification.success({
          title: t("characteristics.optionUnarchiveSuccess"),
        });
      } catch (error) {
        notification.error({
          title: getApiErrorMessage(
            error,
            t("characteristics.optionUnarchiveFailed"),
          ),
        });
      }
    },
    [characteristic, notification, store, t],
  );

  const handleConfirmArchive = useCallback(async () => {
    if (optionArchiveTarget != null) {
      await handleArchiveOption();
      return;
    }

    await handleArchiveCharacteristic();
  }, [handleArchiveCharacteristic, handleArchiveOption, optionArchiveTarget]);

  const archiveModalTarget =
    optionArchiveTarget != null
      ? ({
          type: "option" as const,
          label: optionArchiveTarget.label,
        } as const)
      : archiveModalOpen && characteristic != null
        ? ({
            type: "characteristic" as const,
            label: characteristic.label,
          } as const)
        : null;

  const archiveModalLoading =
    optionArchiveTarget != null
      ? store.optionArchiveLoadingId === optionArchiveTarget.optionId
      : characteristic != null && store.archiveLoadingId === characteristic.id;

  const navigateToCharacteristics = useCallback(() => {
    navigate(pagesMap.productsCharacteristics);
  }, [navigate]);

  const isArchived = characteristic?.archivedAt != null;

  return {
    characteristic,
    options,
    topTextValues,
    totalProducts,
    isInvalidCharacteristicId: characteristicIdNumber == null,
    isPageLoading:
      (store.listLoading && !characteristic) ||
      (store.detailLoading && !detailCharacteristic),
    detailError: store.detailError,
    isDetailUnavailable: store.detailError != null && !detailCharacteristic,
    isNotFound: !store.listLoading && !store.detailLoading && !characteristic,
    saveLoading: store.saveLoading,
    deleteLoadingId: store.deleteLoadingId,
    archiveLoadingId: store.archiveLoadingId,
    optionArchiveLoadingId: store.optionArchiveLoadingId,
    optionDeleteLoadingId: store.optionDeleteLoadingId,
    isArchived,
    archiveModalOpen: archiveModalTarget != null,
    archiveModalTarget,
    archiveModalLoading,
    navigateToCharacteristics,
    characteristicLabelEdit: {
      isEditing: isRenamingCharacteristic,
      value: renamingCharacteristicLabel,
      onChange: setRenamingCharacteristicLabel,
      onOpen: openRenameCharacteristic,
      onCancel: cancelRenameCharacteristic,
      onSave: handleRenameCharacteristic,
    },
    displayNameEdit: {
      value: displayNameValue,
      onChange: setDisplayNameValue,
      onSave: handleSaveDisplayName,
    },
    groupEdit: {
      value: characteristic?.group?.id ?? null,
      options: groupOptions,
      onChange: handleMoveToGroup,
    },
    optionCreate: {
      isAdding: isAddingOption,
      value: optionValue,
      onChange: setOptionValue,
      onOpen: openAddOption,
      onCancel: closeAddOption,
      onCreate: handleCreateOption,
    },
    optionRename: {
      optionId: renamingOptionId,
      value: renamingOptionValue,
      onChange: setRenamingOptionValue,
      onOpen: openRenameOption,
      onCancel: cancelRenameOption,
      onSave: handleRenameOption,
    },
    onDeleteCharacteristic: handleDeleteCharacteristic,
    onDeleteOption: handleDeleteOption,
    onRequestArchiveCharacteristic: openArchiveModal,
    onRequestArchiveOption: openOptionArchiveModal,
    onCloseArchiveModal: closeArchiveModal,
    onConfirmArchive: handleConfirmArchive,
    onUnarchiveCharacteristic: handleUnarchiveCharacteristic,
    onUnarchiveOption: handleUnarchiveOption,
  };
};
