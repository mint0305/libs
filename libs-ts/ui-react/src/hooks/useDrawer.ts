import { useConfirmAdapter, type useConfirmAdapterProps } from "../adapters/hooks/useConfirmAdapter";

export const useDrawer = () => {
  const confirm = useConfirmAdapter();
  return confirm;
};

export type { useConfirmAdapterProps as DrawerConfirmProps };
