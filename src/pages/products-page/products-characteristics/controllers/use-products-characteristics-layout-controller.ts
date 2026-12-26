import { Form } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { matchPath, useLocation, useNavigate } from "react-router";

import { getApiErrorCode } from "@/api/get-api-error-code";
import { getProductCharacteristicPath, pagesMap } from "@/app/router/pages-map";
import {
  CHARACTERISTIC_ERROR_CODES,
  getCharacteristicErrorMessage,
} from "@/features/characteristics/api/characteristic-error-message";
import type { CharacteristicFieldType } from "@/features/characteristics/model/characteristic.types";
import { useCharacteristicsStore } from "@/features/characteristics/model/use-characteristics-store";
import { useIsMobileViewport } from "@/utils/use-media-query";
import { useNotification } from "@/shared/components/notification/use-notification";

import {
  type CharacteristicOptionsValue,
  EMPTY_CHARACTERISTIC_OPTIONS,
  buildUniqueCharacteristicKey,
  getNextCharacteristicSortOrder,
  mergeCharacteristicOptions,
} from "../products-characteristics.utils";
import { useCharacteristicGroupsController } from "./use-characteristic-groups-controller";

/** An existing group id, no group, or a group to create together with the field. */
export type CharacteristicGroupChoice = number | "none" | "new";

export type CharacteristicCreateFormValues = {
  label: string;
  groupChoice: CharacteristicGroupChoice;
  newGroupName?: string;
  displayName?: string;
  type: CharacteristicFieldType;
  options?: CharacteristicOptionsValue;
};

export const defaultCreateValues: CharacteristicCreateFormValues = {
  label: "",
  groupChoice: "none",
  newGroupName: "",
  displayName: "",
  type: "options",
  options: EMPTY_CHARACTERISTIC_OPTIONS,
};

export const useProductsCharacteristicsLayoutController = () => {
  const { t } = useTranslation();
  const store = useCharacteristicsStore();
  const navigate = useNavigate();
  const location = useLocation();
  const notification = useNotification();
  const isMobileViewport = useIsMobileViewport();
  const [form] = Form.useForm<CharacteristicCreateFormValues>();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const groupsController = useCharacteristicGroupsController(searchValue);
  const { expandGroup } = groupsController;

  useEffect(() => {
    void store.loadCharacteristics();
  }, [store]);

  const activeCharacteristicId = useMemo(() => {
    const match = matchPath(
      {
        path: `${pagesMap.productsCharacteristics}/:characteristicId`,
        end: true,
      },
      location.pathname,
    );
    const parsedId = match?.params.characteristicId
      ? Number(match.params.characteristicId)
      : NaN;

    return Number.isFinite(parsedId) ? parsedId : null;
  }, [location.pathname]);

  const openCreate = useCallback(
    (groupId?: number) => {
      form.setFieldsValue({
        ...defaultCreateValues,
        groupChoice: groupId ?? "none",
      });
      setCreateModalOpen(true);
    },
    [form],
  );

  const closeCreate = useCallback(() => {
    setCreateModalOpen(false);
    form.resetFields();
  }, [form]);

  const handleCreate = useCallback(async () => {
    let values: CharacteristicCreateFormValues;

    try {
      values = await form.validateFields();
    } catch {
      return Promise.reject();
    }

    const label = values.label.trim();
    const displayName = values.displayName?.trim();

    try {
      let groupId =
        typeof values.groupChoice === "number" ? values.groupChoice : null;

      if (values.groupChoice === "new") {
        const group = await store.createGroup(
          values.newGroupName?.trim() ?? "",
        );
        groupId = group.id;
        // If the field itself fails to save, a retry must reuse this group.
        form.setFieldsValue({ groupChoice: group.id });
      }

      const createdCharacteristic = await store.createCharacteristic({
        key: buildUniqueCharacteristicKey(label, store.items),
        label,
        ...(displayName ? { displayName } : {}),
        type: values.type,
        groupId,
        options:
          values.type === "options"
            ? mergeCharacteristicOptions(
                values.options?.items ?? [],
                values.options?.draft ?? "",
              )
            : undefined,
        sortOrder: getNextCharacteristicSortOrder(store.items),
      });

      notification.success({ title: t("characteristics.createSuccess") });
      closeCreate();

      if (groupId != null) {
        expandGroup(groupId);
      }

      if (!isMobileViewport) {
        navigate(getProductCharacteristicPath(createdCharacteristic.id));
      }
    } catch (error) {
      const message = getCharacteristicErrorMessage(
        error,
        t,
        t("characteristics.createFailed"),
      );
      const invalidField = {
        [CHARACTERISTIC_ERROR_CODES.fieldNameTaken]: "label" as const,
        [CHARACTERISTIC_ERROR_CODES.groupNameTaken]: "newGroupName" as const,
      }[getApiErrorCode(error) ?? ""];

      if (invalidField) {
        form.setFields([{ name: invalidField, errors: [message] }]);
      } else {
        notification.error({ title: message });
      }

      return Promise.reject();
    }
  }, [
    closeCreate,
    expandGroup,
    form,
    isMobileViewport,
    notification,
    navigate,
    store,
    t,
  ]);

  const navigateToCharacteristic = useCallback(
    (characteristicId: number) => {
      navigate(getProductCharacteristicPath(characteristicId));
    },
    [navigate],
  );

  return {
    store,
    form,
    createModalOpen,
    searchValue,
    activeCharacteristicId,
    groupsController,
    openCreate,
    closeCreate,
    setSearchValue,
    handleCreate,
    navigateToCharacteristic,
  };
};
