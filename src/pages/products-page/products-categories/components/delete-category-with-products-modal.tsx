import { XIcon } from "@phosphor-icons/react";
import { Modal, Typography } from "antd";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { UNCATEGORIZED_CATEGORY_ID } from "@/features/categories/model/category.constants";
import type { Category } from "@/features/categories/model/category.types";
import { useIsMobileViewport } from "@/utils/use-media-query";

import {
  countCategoryTreeProducts,
  countCategoryTreeVariants,
  excludeCategoryBranchById,
} from "../products-categories.utils";
import { CategoryTargetPicker } from "./category-target-picker";

type DeleteCategoryWithProductsModalProps = {
  categories: Category[];
  category: Category | null;
  loading: boolean;
  open: boolean;
  onCancel: () => void;
  onDelete: (targetCategoryId: number | null) => Promise<void>;
};

type DeleteCategorySelectionState = {
  categoryId: number | null;
  /** `undefined` until the user decides where the products go. */
  selectedCategoryId: number | null | undefined;
};

export const DeleteCategoryWithProductsModal = ({
  categories,
  category,
  loading,
  open,
  onCancel,
  onDelete,
}: DeleteCategoryWithProductsModalProps) => {
  const { t } = useTranslation();
  const isMobileViewport = useIsMobileViewport();
  const currentCategoryId = open ? (category?.id ?? null) : null;
  const [selectionState, setSelectionState] =
    useState<DeleteCategorySelectionState>({
      categoryId: currentCategoryId,
      selectedCategoryId: undefined,
    });
  let selectedCategoryId = selectionState.selectedCategoryId;

  if (selectionState.categoryId !== currentCategoryId) {
    const nextSelectionState = {
      categoryId: currentCategoryId,
      selectedCategoryId: undefined,
    };

    setSelectionState(nextSelectionState);
    selectedCategoryId = nextSelectionState.selectedCategoryId;
  }

  const branch = category ? [category] : [];

  const availableCategories = useMemo(() => {
    const categoriesWithoutDeletedBranch = category
      ? excludeCategoryBranchById(categories, category.id)
      : categories;

    return excludeCategoryBranchById(
      categoriesWithoutDeletedBranch,
      UNCATEGORIZED_CATEGORY_ID,
    );
  }, [categories, category]);

  return (
    <Modal
      destroyOnHidden
      centered
      title={
        category
          ? t("categories.deleteTransferTitle", { name: category.name })
          : t("categories.deleteCategory")
      }
      width={isMobileViewport ? "calc(100vw - 32px)" : 440}
      open={open}
      closable={!loading}
      keyboard={!loading}
      mask={{ closable: !loading }}
      styles={
        isMobileViewport
          ? {
              body: {
                maxHeight: "calc(100dvh - 12rem)",
                overflowY: "auto",
              },
            }
          : undefined
      }
      onCancel={onCancel}
      okText={t("categories.deleteCategory")}
      cancelText={t("categories.cancel")}
      confirmLoading={loading}
      okButtonProps={{
        danger: true,
        disabled: selectedCategoryId === undefined,
      }}
      cancelButtonProps={{ disabled: loading }}
      onOk={() => {
        if (selectedCategoryId !== undefined) {
          void onDelete(selectedCategoryId);
        }
      }}
    >
      <Typography.Paragraph>
        {t("categories.deleteTransferDescription", {
          productCount: countCategoryTreeProducts(branch),
          productVariantCount: countCategoryTreeVariants(branch),
        })}
      </Typography.Paragraph>

      {category != null && category.children.length > 0 ? (
        <Typography.Paragraph type="warning">
          {t("categories.deleteTransferCascadeWarning")}
        </Typography.Paragraph>
      ) : null}

      <CategoryTargetPicker
        categories={availableCategories}
        disabled={loading}
        emptyDescription={t("categories.deleteTransferEmpty")}
        nullableOptionIcon={<XIcon size={16} />}
        nullableOptionLabel={t("categories.deleteTransferNoCategory")}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={(categoryId) =>
          setSelectionState((currentState) => ({
            ...currentState,
            selectedCategoryId: categoryId,
          }))
        }
      />
    </Modal>
  );
};
