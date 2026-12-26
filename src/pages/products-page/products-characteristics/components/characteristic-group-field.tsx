import { Flex, Select, Typography } from "antd";
import { useTranslation } from "react-i18next";

const { Text } = Typography;

const NO_GROUP_VALUE = "none";

export type CharacteristicGroupOption = {
  groupId: number | null;
  name: string;
  /** The group already has a field with the same name. */
  isNameTaken: boolean;
};

type CharacteristicGroupFieldProps = {
  value: number | null;
  options: CharacteristicGroupOption[];
  loading: boolean;
  onChange: (groupId: number | null) => void;
};

export const CharacteristicGroupField = ({
  value,
  options,
  loading,
  onChange,
}: CharacteristicGroupFieldProps) => {
  const { t } = useTranslation();

  return (
    <Flex align="center" gap={16} wrap="wrap">
      <Text strong style={{ flex: "0 1 auto" }}>
        {t("characteristics.groups.label")}
      </Text>

      <Select<number | typeof NO_GROUP_VALUE>
        value={value ?? NO_GROUP_VALUE}
        disabled={loading}
        aria-label={t("characteristics.groups.label")}
        data-qa="characteristic-group-select"
        options={options.map((option) => ({
          value: option.groupId ?? NO_GROUP_VALUE,
          label: option.isNameTaken
            ? t("characteristics.groups.optionNameTaken", {
                group: option.name,
              })
            : option.name,
          disabled: option.isNameTaken,
        }))}
        onChange={(next) => onChange(next === NO_GROUP_VALUE ? null : next)}
        style={{ flex: "1 1 240px", minWidth: 0 }}
      />
    </Flex>
  );
};
