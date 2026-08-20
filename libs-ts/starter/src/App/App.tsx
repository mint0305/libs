import { type AppProps, useMessage, useModal, useNotification } from "@libs/ui";
import type { FC } from "react";
import React from "react";
import { AppMenuProvider } from "../Navigation/AppMenuContext";
import { AppContext, type useAppProps } from "./context";
import { setGlobalAntdInstances } from "./globalAntd";
import { useApp } from "./hooks";

type AppComponent = FC<AppProps> & {
  useApp: typeof useApp;
};

export const App: AppComponent = ({ children }) => {
  const messageApi = useMessage();
  const notificationApi = useNotification();
  const ModalApi = useModal();

  const memorizedContextValue = React.useMemo<useAppProps>(
    () => ({
      message: messageApi,
      notification: notificationApi,
      modal: ModalApi,
    }),
    [messageApi, notificationApi, ModalApi],
  );

  setGlobalAntdInstances({ message: messageApi, modal: ModalApi, notification: notificationApi });

  return (
    <AppContext.Provider value={memorizedContextValue}>
      <AppMenuProvider>{children}</AppMenuProvider>
    </AppContext.Provider>
  );
};

App.useApp = useApp;
