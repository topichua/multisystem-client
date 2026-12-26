import { PlusIcon } from "@phosphor-icons/react";
import { Button } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { CharacteristicGroupsController } from "../controllers/use-characteristic-groups-controller";
import { CharacteristicGroupNameForm } from "./characteristic-group-name-form";

type CharacteristicNewGroupProps = {
  controller: CharacteristicGroupsController;
};

export const CharacteristicNewGroup = ({
  controller,
}: CharacteristicNewGroupProps) => {
  const { t } = useTranslation();
  const [isAdding, setIsAdding] = useState(false);

  if (isAdding) {
    return (
      <CharacteristicGroupNameForm
        submitLabel={t("characteristics.groups.add")}
        loading={controller.saveLoading}
        getError={controller.getGroupNameError}
        onSubmit={controller.createGroup}
        onClose={() => setIsAdding(false)}
      />
    );
  }

  return (
    <Button
      block
      type="dashed"
      icon={<PlusIcon size={14} />}
      data-qa="characteristics-new-group"
      onClick={() => setIsAdding(true)}
    >
      {t("characteristics.groups.create")}
    </Button>
  );
};
