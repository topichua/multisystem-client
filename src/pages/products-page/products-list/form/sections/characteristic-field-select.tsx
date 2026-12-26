import {
  ListBulletsIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  TagIcon,
  TextTIcon,
} from "@phosphor-icons/react";
import { Button, Flex, Select, Tooltip, Typography } from "antd";
import { observer } from "mobx-react-lite";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";

import { CharacteristicTypeTag } from "@/features/characteristics/components/characteristic-type-tag";
import { getFieldNameTakenMessage } from "@/features/characteristics/api/characteristic-error-message";
import { useCharacteristicsStore } from "@/features/characteristics/model/use-characteristics-store";
import { getCharacteristicFullLabel } from "@/features/characteristics/utils/characteristic-label";
import type { VariantCustomField } from "@/features/products/model/product-create-api.types";

import type { CharacteristicFieldRef } from "../variants/product-add-variant.types";
import {
  getCharacteristicFieldStableKey,
  mapResponseFieldTypeToCreateFieldType,
  normalizeCharacteristicName,
} from "../variants/product-add-variant.utils";

const { Text } = Typography;

const DropdownHeader = styled.div`
  padding: 8px 12px;
  color: ${(props) => props.theme.colors.functional.text.subdued};
  font-size: 12px;
  letter-spacing: 0;
  text-transform: uppercase;
`;

const OptionContent = styled(Flex)`
  width: 100%;
`;

const CreatePanel = styled.div`
  padding: 12px;
`;

const GroupPicker = styled(Flex)`
  max-height: 96px;
  overflow-y: auto;
`;

const CreateTypeButton = styled(Button)`
  height: auto;
  min-height: 72px;
  padding: 12px;
  justify-content: flex-start;
`;

type CharacteristicFieldSelectProps = {
  value?: CharacteristicFieldRef;
  availableFields: VariantCustomField[];
  selectedFields: CharacteristicFieldRef[];
  loading?: boolean;
  disabled?: boolean;
  locked?: boolean;
  lockedReason?: string;
  disableOptionCharacteristics?: boolean;
  disableOptionCharacteristicsReason?: string;
  placeholder: string;
  onChange?: (value: CharacteristicFieldRef | undefined) => void;
};

function getExistingOptionValue(field: VariantCustomField): string {
  return `existing:${field.id}`;
}

function getFieldValue(field: CharacteristicFieldRef): string {
  return getCharacteristicFieldStableKey(field);
}

function isSameField(
  left: CharacteristicFieldRef,
  right: CharacteristicFieldRef,
): boolean {
  return getFieldValue(left) === getFieldValue(right);
}

export const CharacteristicFieldSelect = observer(
  function CharacteristicFieldSelect({
    value,
    availableFields,
    selectedFields,
    loading,
    disabled,
    locked,
    lockedReason,
    disableOptionCharacteristics,
    disableOptionCharacteristicsReason,
    placeholder,
    onChange,
  }: CharacteristicFieldSelectProps) {
    const { t } = useTranslation();
    const [searchValue, setSearchValue] = useState("");
    const [open, setOpen] = useState(false);
    const [newFieldGroupId, setNewFieldGroupId] = useState<number | null>(null);
    const { groups } = useCharacteristicsStore();
    const newFieldGroup = groups.find((group) => group.id === newFieldGroupId);

    const selectedExceptCurrent = useMemo(
      () =>
        selectedFields.filter(
          (selectedField) => !value || !isSameField(selectedField, value),
        ),
      [selectedFields, value],
    );

    const selectedExistingIds = useMemo(
      () =>
        new Set(
          selectedExceptCurrent.flatMap((field) =>
            field.kind === "existing" ? [field.id] : [],
          ),
        ),
      [selectedExceptCurrent],
    );

    const normalizedSearch = normalizeCharacteristicName(searchValue);
    const isCreating = normalizedSearch.length > 0;
    // Only the same name in the same group blocks a new field.
    const isNewNameTaken = [
      ...availableFields.map((field) => ({
        name: field.label,
        groupId: field.group?.id,
      })),
      ...selectedExceptCurrent.flatMap((field) =>
        field.kind === "new"
          ? [{ name: field.name, groupId: field.group?.id }]
          : [],
      ),
    ].some(
      (field) =>
        (field.groupId ?? null) === (newFieldGroup?.id ?? null) &&
        normalizeCharacteristicName(field.name) === normalizedSearch,
    );

    const options = [
      ...availableFields.map((field) => {
        const createType = mapResponseFieldTypeToCreateFieldType(field.type);
        const optionCount = field.options?.length ?? 0;

        return {
          value: getExistingOptionValue(field),
          label: getCharacteristicFullLabel(field),
          disabled:
            selectedExistingIds.has(field.id) ||
            (disableOptionCharacteristics && createType === "OPTION"),
          field,
          createType,
          optionCount,
        };
      }),
      ...(value?.kind === "new"
        ? [
            {
              value: getFieldValue(value),
              label: getCharacteristicFullLabel({
                label: value.name,
                group: value.group,
              }),
              disabled: false,
              field: null,
              createType: value.type,
              optionCount: 0,
            },
          ]
        : []),
    ];

    const matchesSearch = (label: string, input: string) =>
      label.toLocaleLowerCase().includes(input.trim().toLocaleLowerCase());
    const hasMatchingOption = options.some((option) =>
      matchesSearch(option.label, searchValue),
    );

    const handleCreate = (type: "OPTION" | "TEXT") => {
      if (type === "OPTION" && disableOptionCharacteristics) {
        return;
      }

      const name = searchValue.trim();
      if (!name || isNewNameTaken) {
        return;
      }

      onChange?.({
        kind: "new",
        clientKey: crypto.randomUUID(),
        name,
        type,
        ...(newFieldGroup
          ? { group: { id: newFieldGroup.id, name: newFieldGroup.name } }
          : {}),
      });
      setSearchValue("");
      setNewFieldGroupId(null);
      setOpen(false);
    };

    const select = (
      <Select
        open={open}
        onOpenChange={setOpen}
        showSearch={{
          searchValue,
          onSearch: setSearchValue,
          filterOption: (input, option) =>
            matchesSearch(String(option?.label ?? ""), input),
        }}
        allowClear
        value={value ? getFieldValue(value) : undefined}
        placeholder={placeholder}
        loading={loading}
        disabled={disabled || locked}
        suffixIcon={<MagnifyingGlassIcon />}
        optionLabelProp="label"
        onClear={() => {
          if (locked) {
            return;
          }

          onChange?.(undefined);
        }}
        onChange={(nextValue) => {
          if (locked) {
            return;
          }

          const existingField = availableFields.find(
            (field) => getExistingOptionValue(field) === nextValue,
          );

          onChange?.(
            existingField
              ? {
                  kind: "existing",
                  id: existingField.id,
                }
              : undefined,
          );
        }}
        popupRender={(menu) => (
          <>
            {(!isCreating || hasMatchingOption) && (
              <>
                <DropdownHeader>
                  {t("products.characteristics.savedCharacteristics")}
                </DropdownHeader>
                {menu}
              </>
            )}
            <CreatePanel>
              {isCreating ? (
                <Flex vertical gap={12}>
                  <Text>
                    {t("products.characteristics.createAs", {
                      name: searchValue.trim(),
                    })}
                  </Text>
                  {groups.length > 0 && (
                    <GroupPicker
                      gap={6}
                      wrap="wrap"
                      role="group"
                      aria-label={t("products.characteristics.createInGroup")}
                    >
                      {[
                        { id: null, name: t("characteristics.groups.none") },
                        ...groups,
                      ].map((group) => {
                        const isSelected =
                          group.id === (newFieldGroup?.id ?? null);

                        return (
                          <Button
                            key={group.id ?? "none"}
                            size="small"
                            type={isSelected ? "primary" : "default"}
                            aria-pressed={isSelected}
                            onClick={() => setNewFieldGroupId(group.id)}
                          >
                            {group.name}
                          </Button>
                        );
                      })}
                    </GroupPicker>
                  )}
                  {isNewNameTaken ? (
                    <Text type="secondary">
                      {getFieldNameTakenMessage(t, newFieldGroup?.name)}
                    </Text>
                  ) : (
                    <Flex gap={12}>
                      <CreateTypeButton
                        block
                        icon={<TextTIcon size={20} />}
                        onClick={() => handleCreate("TEXT")}
                      >
                        <Flex vertical align="flex-start">
                          <Text strong>
                            {t("products.characteristics.text")}
                          </Text>
                          <Text type="secondary">
                            {t("products.characteristics.freeField")}
                          </Text>
                        </Flex>
                      </CreateTypeButton>
                      <Tooltip
                        title={
                          disableOptionCharacteristics
                            ? disableOptionCharacteristicsReason
                            : undefined
                        }
                      >
                        <span style={{ flex: 1 }}>
                          <CreateTypeButton
                            block
                            icon={<ListBulletsIcon size={20} />}
                            disabled={disableOptionCharacteristics}
                            onClick={() => handleCreate("OPTION")}
                          >
                            <Flex vertical align="flex-start">
                              <Text strong>
                                {t("products.characteristics.option")}
                              </Text>
                              <Text type="secondary">
                                {t("products.characteristics.optionValues")}
                              </Text>
                            </Flex>
                          </CreateTypeButton>
                        </span>
                      </Tooltip>
                    </Flex>
                  )}
                </Flex>
              ) : (
                <Flex align="center" gap={8}>
                  <PlusIcon />
                  <Text type="secondary">
                    {t("products.characteristics.enterNameToCreate")}
                  </Text>
                </Flex>
              )}
            </CreatePanel>
          </>
        )}
        options={options}
        optionRender={(option) => {
          const data = option.data as (typeof options)[number];
          return (
            <OptionContent align="center" justify="space-between" gap={12}>
              <Flex align="center" gap={8}>
                <TagIcon />
                <Text>{data.label}</Text>
              </Flex>
              <Flex align="center" gap={8}>
                {data.createType === "OPTION" && (
                  <Tooltip
                    title={
                      data.disabled && disableOptionCharacteristics
                        ? disableOptionCharacteristicsReason
                        : undefined
                    }
                  >
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {t("products.characteristics.optionCount", {
                        count: data.optionCount,
                      })}
                    </Text>
                  </Tooltip>
                )}
                <CharacteristicTypeTag
                  type={data.createType === "OPTION" ? "options" : "text"}
                />
              </Flex>
            </OptionContent>
          );
        }}
      />
    );

    return locked && lockedReason ? (
      <Tooltip title={lockedReason}>
        <span>{select}</span>
      </Tooltip>
    ) : (
      select
    );
  },
);
