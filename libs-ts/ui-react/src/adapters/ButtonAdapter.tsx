import { Button as AntButton } from "antd";
import type { MouseEventHandler, ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export interface ButtonAdapterProps extends BaseComponentProps {
  type?: "primary" | "default" | "dashed" | "text" | "link";
  size?: "large" | "middle" | "small";
  danger?: boolean;
  loading?: boolean | { delay?: number };
  disabled?: boolean;
  icon?: ReactNode;
  onClick?: MouseEventHandler<HTMLElement>;
  htmlType?: "submit" | "button" | "reset";
  block?: boolean;
  shape?: "default" | "circle" | "round";
  href?: string;
  target?: string;
  rel?: string;
}

export const ButtonAdapter = (props: ButtonAdapterProps) => <AntButton {...props} />;
