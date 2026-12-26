import { Flex, Input, Typography } from "antd";
import { useTranslation } from "react-i18next";

import { Tag } from "@/components/tag/tag";

import {
  type CharacteristicOptionsValue,
  EMPTY_CHARACTERISTIC_OPTIONS,
  mergeCharacteristicOptions,
} from "../products-characteristics.utils";

const { Text } = Typography;

type CharacteristicOptionsInputProps = {
  id?: string;
  value?: CharacteristicOptionsValue;
  onChange?: (value: CharacteristicOptionsValue) => void;
};

export const CharacteristicOptionsInput = ({
  id,
  value = EMPTY_CHARACTERISTIC_OPTIONS,
  onChange,
}: CharacteristicOptionsInputProps) => {
  const { t } = useTranslation();
  const { items, draft } = value;

  return (
    <Flex vertical gap={8}>
      <Input
        id={id}
        value={draft}
        placeholder={t("characteristics.optionsInput.placeholder")}
        onChange={(event) => onChange?.({ items, draft: event.target.value })}
        onPressEnter={(event) => {
          event.preventDefault();
          onChange?.({
            items: mergeCharacteristicOptions(items, draft),
            draft: "",
          });
        }}
      />
      <Text type="secondary">{t("characteristics.optionsInput.hint")}</Text>
      {items.length > 0 && (
        <Flex gap={8} wrap="wrap">
          {items.map((option) => (
            <Tag
              key={option}
              closable
              onClose={(event) => {
                event.preventDefault();
                onChange?.({
                  items: items.filter((item) => item !== option),
                  draft,
                });
              }}
            >
              {option}
            </Tag>
          ))}
        </Flex>
      )}
    </Flex>
  );
};
