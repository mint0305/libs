import { createContext } from "react";
import type { MenuTreeData } from "../menu";

type AppMenuContextType = {
  currentMenu?: MenuTreeData;
};

export const AppMenuContext = createContext<AppMenuContextType | null>(null);

export const AppMenuProvider = ({ children, currentMenu }: { children: React.ReactNode; currentMenu?: MenuTreeData }) => {
  return <AppMenuContext.Provider value={{ currentMenu }}>{children}</AppMenuContext.Provider>;
};
