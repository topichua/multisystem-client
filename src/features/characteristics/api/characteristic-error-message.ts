import type { TFunction } from "i18next";

import { getApiErrorCode } from "@/api/get-api-error-code";
import { getApiErrorMessage } from "@/api/get-api-error-message";

export const CHARACTERISTIC_ERROR_CODES = {
  fieldNameTaken: "field_name_taken",
  groupNameTaken: "field_group_name_taken",
  groupNotEmpty: "field_group_not_empty",
  groupNotFound: "field_group_not_found",
} as const;

export const getFieldNameTakenMessage = (
  t: TFunction,
  groupName: string | null | undefined,
): string =>
  groupName
    ? t("characteristics.nameTakenInGroup", { group: groupName })
    : t("characteristics.nameTakenWithoutGroup");

export const getCharacteristicErrorMessage = (
  error: unknown,
  t: TFunction,
  fallback: string,
): string => {
  switch (getApiErrorCode(error)) {
    case CHARACTERISTIC_ERROR_CODES.fieldNameTaken:
      return t("characteristics.nameTaken");
    case CHARACTERISTIC_ERROR_CODES.groupNameTaken:
      return t("characteristics.groups.nameTaken");
    case CHARACTERISTIC_ERROR_CODES.groupNotEmpty:
      return t("characteristics.groups.notEmpty");
    case CHARACTERISTIC_ERROR_CODES.groupNotFound:
      return t("characteristics.groups.notFound");
    default:
      return getApiErrorMessage(error, fallback);
  }
};
