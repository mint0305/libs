import { Flex as AntFlex } from "antd";
import type { CSSProperties } from "react";
import type { BaseComponentProps } from "../types";

export interface FlexAdapterProps extends BaseComponentProps {
  vertical?: boolean;
  orientation?: "vertical" | "horizontal";
  justify?: "flex-start" | "center" | "flex-end" | "space-between" | "space-around" | "space-evenly" | "start" | "end";
  align?: "flex-start" | "center" | "flex-end" | "stretch" | "baseline" | "start" | "end";
  gap?: number | "small" | "middle" | "large";
  wrap?: boolean;
  flex?: CSSProperties["flex"];
}

export const FlexAdapter = ({ orientation, ...rest }: FlexAdapterProps) => {
  return <AntFlex {...rest} vertical={rest.vertical ?? orientation === "vertical"} />;
};
