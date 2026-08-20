import type { MessageInstance, ModalStaticFunctions, NotificationInstance } from "@libs/ui";
import { createContext } from "react";

export interface useAppProps {
  message: MessageInstance;
  notification: NotificationInstance;
  modal: Omit<ModalStaticFunctions, "warn">;
}

export const AppContext = createContext<useAppProps>({
  message: {} as MessageInstance,
  notification: {} as NotificationInstance,
  modal: {} as Omit<ModalStaticFunctions, "warn">,
});
