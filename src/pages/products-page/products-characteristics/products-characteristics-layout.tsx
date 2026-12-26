import { observer } from "mobx-react-lite";
import { Outlet } from "react-router";

import { PaneNavSplitLayout } from "@/components/layout/pane-nav-split-layout";
import { useIsMobileViewport } from "@/utils/use-media-query";

import { CharacteristicCreateModal } from "./components/characteristic-create-modal";
import { ProductsCharacteristicsSidebar } from "./components/products-characteristics-sidebar";
import type { CharacteristicGroupsController } from "./controllers/use-characteristic-groups-controller";
import { useProductsCharacteristicsLayoutController } from "./controllers/use-products-characteristics-layout-controller";

export const ProductsCharacteristicsLayout = observer(() => {
  const controller = useProductsCharacteristicsLayoutController();
  const isMobileViewport = useIsMobileViewport();

  const outletContext = {
    onCreateClick: controller.openCreate,
    searchValue: controller.searchValue,
    setSearchValue: controller.setSearchValue,
    groupsController: controller.groupsController,
    totalCount: controller.store.items.length,
  } satisfies ProductsCharacteristicsOutletContext;

  return (
    <>
      {isMobileViewport ? (
        <Outlet context={outletContext} />
      ) : (
        <PaneNavSplitLayout.Root
          data-qa="layout-products-characteristics-shell"
          customWidth={350}
        >
          <ProductsCharacteristicsSidebar
            groupsController={controller.groupsController}
            totalCount={controller.store.items.length}
            activeCharacteristicId={controller.activeCharacteristicId}
            searchValue={controller.searchValue}
            onSearchChange={controller.setSearchValue}
            onCreateClick={controller.openCreate}
            onCharacteristicClick={controller.navigateToCharacteristic}
          />
          <PaneNavSplitLayout.SubMain data-qa="layout-products-characteristics-main">
            <Outlet context={outletContext} />
          </PaneNavSplitLayout.SubMain>
        </PaneNavSplitLayout.Root>
      )}

      <CharacteristicCreateModal
        form={controller.form}
        characteristics={controller.store.items}
        groups={controller.store.groups}
        open={controller.createModalOpen}
        confirmLoading={controller.store.saveLoading}
        onCancel={controller.closeCreate}
        onCreate={controller.handleCreate}
      />
    </>
  );
});

export type ProductsCharacteristicsOutletContext = {
  onCreateClick: (groupId?: number) => void;
  searchValue: string;
  setSearchValue: (value: string) => void;
  groupsController: CharacteristicGroupsController;
  totalCount: number;
};
