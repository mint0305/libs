import { Drawer as AntDrawer } from "antd";
import type { CSSProperties, ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export interface DrawerAdapterProps extends BaseComponentProps {
  open: boolean;
  onClose: () => void;
  onAnimationEnd: (open: boolean) => void;
  title?: ReactNode;
  extra?: ReactNode;
  maskClosable?: boolean;
  width?: number | string;
  placement?: "top" | "right" | "bottom" | "left";
  bodyStyle?: CSSProperties;
}

export const DrawerAdapter = ({
  open,
  onClose,
  onAnimationEnd,
  title,
  extra,
  children,
  maskClosable = false,
  width = 1280,
  placement,
  bodyStyle,
  style,
  className,
}: DrawerAdapterProps) => (
  <AntDrawer
    title={title}
    size={width}
    destroyOnHidden
    mask={{ closable: maskClosable }}
    open={open}
    onClose={onClose}
    afterOpenChange={onAnimationEnd}
    extra={extra}
    placement={placement}
    style={style}
    className={className}
    styles={bodyStyle ? { body: bodyStyle } : undefined}
  >
    {children}
  </AntDrawer>
);
