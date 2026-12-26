import { CheckIcon, XIcon } from "@phosphor-icons/react";
import { Button, Flex, Input, Typography } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { CHARACTERISTIC_GROUP_NAME_MAX_LENGTH } from "../products-characteristics.constants";

const { Text } = Typography;

type CharacteristicGroupNameFormProps = {
  initialName?: string;
  submitLabel: string;
  loading: boolean;
  getError: (name: string) => string | null;
  onSubmit: (name: string) => Promise<boolean>;
  onClose: () => void;
};

export const CharacteristicGroupNameForm = ({
  initialName = "",
  submitLabel,
  loading,
  getError,
  onSubmit,
  onClose,
}: CharacteristicGroupNameFormProps) => {
  const { t } = useTranslation();
  const [name, setName] = useState(initialName);
  const error = getError(name);
  const visibleError = name.trim() ? error : null;

  const handleSubmit = async () => {
    if (error || loading) {
      return;
    }

    if (name.trim() === initialName || (await onSubmit(name))) {
      onClose();
    }
  };

  return (
    <Flex vertical gap={4} style={{ width: "100%" }}>
      <Flex gap={8}>
        <Input
          autoFocus
          value={name}
          maxLength={CHARACTERISTIC_GROUP_NAME_MAX_LENGTH}
          placeholder={t("characteristics.groups.namePlaceholder")}
          aria-label={t("characteristics.groups.label")}
          status={visibleError ? "error" : undefined}
          onChange={(event) => setName(event.target.value)}
          onPressEnter={() => void handleSubmit()}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              onClose();
            }
          }}
          style={{ flex: 1, minWidth: 0 }}
        />
        <Button
          type="primary"
          disabled={error != null}
          loading={loading}
          icon={<CheckIcon size={16} />}
          aria-label={submitLabel}
          title={submitLabel}
          onClick={() => void handleSubmit()}
        />
        <Button
          icon={<XIcon size={16} />}
          aria-label={t("characteristics.groups.cancel")}
          title={t("characteristics.groups.cancel")}
          onClick={onClose}
        />
      </Flex>
      {visibleError && <Text type="danger">{visibleError}</Text>}
    </Flex>
  );
};
