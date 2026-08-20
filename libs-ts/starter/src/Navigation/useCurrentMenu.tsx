import { useContext } from "react";
import { AppMenuContext } from "./AppMenuContext";

export const useCurrentMenu = () => {
  const context = useContext(AppMenuContext);
  if (!context) {
    throw new Error("useCurrentMenu must be used within a AppMenuProvider");
  }
  return context;
};
