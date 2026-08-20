import { Modal as AntModal } from "antd";
import type { ReactNode } from "react";

export interface ModalAdapterProps {
  open: boolean;
  onClose: () => void;
  onOk?: () => void;
  onAnimationEnd: (open: boolean) => void;
  title?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  maskClosable?: boolean;
  width?: number | string;
  closable?: boolean;
  confirmLoading?: boolean;
  modalRender?: (node: ReactNode) => ReactNode;
}

export const ModalAdapter = ({
  open,
  onClose,
  onOk,
  onAnimationEnd,
  title,
  footer,
  children,
  maskClosable = false,
  width = 800,
  closable = true,
  confirmLoading,
  modalRender,
}: ModalAdapterProps) => (
  <AntModal
    width={width}
    closable={closable}
    mask={{ closable: maskClosable }}
    title={title}
    footer={footer}
    open={open}
    onCancel={onClose}
    onOk={onOk}
    confirmLoading={confirmLoading}
    modalRender={modalRender}
    afterOpenChange={onAnimationEnd}
  >
    {children}
  </AntModal>
);
