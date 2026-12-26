import {
  CaretRightIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Button, Tooltip } from "antd";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import type {
  Characteristic,
  CharacteristicGroup,
} from "@/features/characteristics/model/characteristic.types";

import type { CharacteristicGroupsController } from "../controllers/use-characteristic-groups-controller";
import { CharacteristicGroupNameForm } from "./characteristic-group-name-form";
import * as S from "./characteristic-sections.styled";

type CharacteristicSectionsProps = {
  controller: CharacteristicGroupsController;
  /** Bigger buttons for the mobile page. */
  touch?: boolean;
  onAddField: (groupId: number) => void;
  renderFields: (characteristics: Characteristic[]) => ReactNode;
};

export const CharacteristicSections = ({
  controller,
  touch = false,
  onAddField,
  renderFields,
}: CharacteristicSectionsProps) => {
  const { t } = useTranslation();

  return controller.sections.map(({ group, characteristics }) => {
    if (group == null) {
      return (
        <S.Section key="none">
          {controller.groupsCount > 0 && (
            <S.SectionTitle>{t("characteristics.groups.none")}</S.SectionTitle>
          )}
          {renderFields(characteristics)}
        </S.Section>
      );
    }

    const isOpen = controller.isGroupOpen(group.id);

    return (
      <S.Section key={group.id} data-qa={`characteristics-group-${group.id}`}>
        <CharacteristicGroupHead
          group={group}
          count={characteristics.length}
          isOpen={isOpen}
          touch={touch}
          controller={controller}
          onAddField={onAddField}
        />
        {isOpen &&
          (characteristics.length > 0 ? (
            renderFields(characteristics)
          ) : (
            <S.GroupEmpty>{t("characteristics.groups.empty")}</S.GroupEmpty>
          ))}
      </S.Section>
    );
  });
};

type CharacteristicGroupHeadProps = {
  group: CharacteristicGroup;
  count: number;
  isOpen: boolean;
  touch: boolean;
  controller: CharacteristicGroupsController;
  onAddField: (groupId: number) => void;
};

const CharacteristicGroupHead = ({
  group,
  count,
  isOpen,
  touch,
  controller,
  onAddField,
}: CharacteristicGroupHeadProps) => {
  const { t } = useTranslation();
  const [isRenaming, setIsRenaming] = useState(false);

  if (isRenaming) {
    return (
      <CharacteristicGroupNameForm
        initialName={group.name}
        submitLabel={t("characteristics.groups.save")}
        loading={controller.saveLoading}
        getError={(name) => controller.getGroupNameError(name, group.id)}
        onSubmit={(name) => controller.renameGroup(group.id, name)}
        onClose={() => setIsRenaming(false)}
      />
    );
  }

  const actions = [
    {
      key: "rename",
      label: t("characteristics.groups.rename", { group: group.name }),
      icon: <PencilSimpleIcon size={16} />,
      visible: true,
      onClick: () => setIsRenaming(true),
    },
    {
      key: "delete",
      label: t("characteristics.groups.delete", { group: group.name }),
      icon: <TrashIcon size={16} />,
      visible: group.fieldCount === 0,
      onClick: () => void controller.deleteGroup(group.id),
    },
    {
      key: "add",
      label: t("characteristics.groups.addField", { group: group.name }),
      icon: <PlusIcon size={16} />,
      visible: true,
      onClick: () => onAddField(group.id),
    },
  ];

  return (
    <S.GroupHead $touch={touch}>
      <S.GroupToggle
        type="button"
        aria-expanded={isOpen}
        onClick={() => controller.toggleGroup(group.id)}
      >
        <S.GroupChevron $open={isOpen} aria-hidden>
          <CaretRightIcon size={14} />
        </S.GroupChevron>
        <S.GroupName title={group.name}>{group.name}</S.GroupName>
        <S.GroupCount>{count}</S.GroupCount>
      </S.GroupToggle>

      {actions
        .filter((action) => action.visible)
        .map((action) => (
          <Tooltip key={action.key} title={touch ? undefined : action.label}>
            <Button
              type="text"
              icon={action.icon}
              aria-label={action.label}
              disabled={controller.saveLoading}
              data-qa={`characteristics-group-${action.key}-${group.id}`}
              onClick={action.onClick}
            />
          </Tooltip>
        ))}
    </S.GroupHead>
  );
};
