import type { Category } from "@/features/categories/model/category.types";

export const flattenCategories = (roots: Category[]): Category[] => {
  const out: Category[] = [];

  const walk = (nodes: Category[]): void => {
    for (const node of nodes) {
      out.push(node);
      if (node.children?.length) {
        walk(node.children);
      }
    }
  };

  walk(roots);
  return out;
};

export const findCategoryById = (
  roots: Category[],
  id: number,
): Category | undefined => {
  for (const node of roots) {
    if (node.id === id) {
      return node;
    }
    if (node.children?.length) {
      const found = findCategoryById(node.children, id);
      if (found) {
        return found;
      }
    }
  }

  return undefined;
};

/** The category's own id plus the ids of all its subcategories. */
export const getCategoryBranchIds = (
  roots: Category[],
  id: number,
): number[] => {
  const category = findCategoryById(roots, id);

  return category ? flattenCategories([category]).map((item) => item.id) : [id];
};

export type SelectedCategoryGroup = {
  id: number;
  name: string | null;
  /** Every selected id the group stands for. */
  ids: number[];
};

/** Joins a category and its subcategories into one group when all are selected. */
export const groupSelectedCategories = (
  roots: Category[],
  selectedIds: number[],
): SelectedCategoryGroup[] => {
  const remainingIds = new Set(selectedIds);
  const groups: SelectedCategoryGroup[] = [];

  const walk = (nodes: Category[]): void => {
    for (const node of nodes) {
      const branchIds = flattenCategories([node]).map((item) => item.id);
      const isWholeBranch = branchIds.every((id) => remainingIds.has(id));

      if (remainingIds.has(node.id)) {
        const ids = isWholeBranch ? branchIds : [node.id];
        groups.push({ id: node.id, name: node.name, ids });
        ids.forEach((id) => remainingIds.delete(id));
      }

      if (!isWholeBranch) {
        walk(node.children);
      }
    }
  };

  walk(roots);

  // Ids missing from the tree, e.g. from an old link or before it is loaded.
  for (const id of remainingIds) {
    groups.push({ id, name: null, ids: [id] });
  }

  return groups;
};
