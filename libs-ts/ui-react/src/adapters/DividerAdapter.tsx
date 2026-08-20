import { Divider as AntDivider } from "antd";
import type { BaseComponentProps } from "../types";

export interface DividerAdapterProps extends BaseComponentProps {
  type?: "horizontal" | "vertical";
  titlePlacement?: "left" | "right" | "center" | "start" | "end";
  dashed?: boolean;
  plain?: boolean;
  variant?: "dashed" | "dotted" | "solid";
  size?: "small" | "middle" | "large";
}

export const DividerAdapter = ({ type, titlePlacement, dashed, plain, variant, size, className, style, children }: DividerAdapterProps) => (
  <AntDivider type={type} titlePlacement={titlePlacement} dashed={dashed} plain={plain} variant={variant} size={size} className={className} style={style}>
    {children}
  </AntDivider>
);
