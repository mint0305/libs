import { createContext, useContext, useState, type ReactNode } from "react";

export type ContextMenuItem = {
  key: string;
  label: string;
};

export type ContextMenuData = {
  items: ContextMenuItem[];
  activeKey?: string;
  onItemClick: (info: { key: string }) => void;
};

const MenusContext = createContext<ContextMenuData | null>(null);
const SetMenusContext = createContext<(data: ContextMenuData | null) => void>(() => {});

export function MenusProvider({ children }: { children: ReactNode }) {
  const [menus, setMenus] = useState<ContextMenuData | null>(null);
  return (
    <SetMenusContext.Provider value={setMenus}>
      <MenusContext.Provider value={menus}>
        {children}
      </MenusContext.Provider>
    </SetMenusContext.Provider>
  );
}

export function useSetMenus(): (data: ContextMenuData | null) => void {
  return useContext(SetMenusContext);
}

export function useMenus(): ContextMenuData | null {
  return useContext(MenusContext);
}
