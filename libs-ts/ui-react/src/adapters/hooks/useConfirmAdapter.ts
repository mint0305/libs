import { App as AntApp } from "antd";
import type { ReactNode } from "react";

export interface useConfirmAdapterProps {
  title?: ReactNode;
  content?: ReactNode;
  onOk?: () => void | Promise<void>;
  onCancel?: () => void;
  okText?: string;
  cancelText?: string;
  icon?: ReactNode;
  type?: "confirm" | "info" | "success" | "warning" | "error";
  width?: number | string;
  closable?: boolean;
  footer?: ReactNode;
}

export const useConfirmAdapter = () => {
  const { modal } = AntApp.useApp();

  return (props: useConfirmAdapterProps) =>
    modal.confirm({
      maskClosable: false,
      ...props,
    });
};
