import { useContext } from "react";
import { AppContext, type useAppProps } from "./context";

export const useApp = () => useContext<useAppProps>(AppContext);
