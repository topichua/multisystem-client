import { flattenCategories } from "@/features/categories/model/category-tree";
import { isUncategorizedCategory } from "@/features/categories/model/category.constants";
import type { Category } from "@/features/categories/model/category.types";

/** Every category at every level, without the "Без категорії" row. */
const listRealCategories = (categories: Category[]): Category[] =>
  flattenCategories(categories).filter(
    (category) => !isUncategorizedCategory(category),
  );

export const countCategoryTreeItems = (categories: Category[]): number =>
  listRealCategories(categories).length;

export const countCategoryTreeProducts = (categories: Category[]): number =>
  listRealCategories(categories).reduce(
    (sum, category) => sum + category.productCount,
    0,
  );

export const countCategoryTreeVariants = (categories: Category[]): number =>
  listRealCategories(categories).reduce(
    (sum, category) => sum + category.productVariantCount,
    0,
  );

export const filterCategoryTreeBySearch = (
  categories: Category[],
  searchValue: string,
): Category[] => {
  const normalizedSearch = searchValue.trim().toLowerCase();

  if (!normalizedSearch) {
    return categories;
  }

  return categories.flatMap((category) =>
    filterCategoryTreeNode(category, normalizedSearch),
  );
};

const filterCategoryTreeNode = (
  category: Category,
  normalizedSearch: string,
): Category[] => {
  if (category.name.toLowerCase().includes(normalizedSearch)) {
    return [category];
  }

  const children = category.children.flatMap((child) =>
    filterCategoryTreeNode(child, normalizedSearch),
  );

  if (children.length === 0) {
    return [];
  }

  return [{ ...category, children }];
};

export const excludeCategoryBranchById = (
  categories: Category[],
  excludedCategoryId: number,
): Category[] =>
  categories.flatMap((category) => {
    if (category.id === excludedCategoryId) {
      return [];
    }

    return [
      {
        ...category,
        children: excludeCategoryBranchById(
          category.children,
          excludedCategoryId,
        ),
      },
    ];
  });

/** True when the category or any of its subcategories has products. */
export const hasCategoryBranchUsage = (category: Category): boolean =>
  countCategoryTreeProducts([category]) > 0 ||
  countCategoryTreeVariants([category]) > 0;

export const getExpandableCategoryKeys = (categories: Category[]): string[] =>
  categories.flatMap((category) => {
    if (category.children.length === 0) {
      return [];
    }

    return [
      String(category.id),
      ...getExpandableCategoryKeys(category.children),
    ];
  });
