import { Space as AntSpace } from "antd";
import type { ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export interface SpaceAdapterProps extends BaseComponentProps {
  align?: "start" | "end" | "center" | "baseline";
  direction?: "vertical" | "horizontal";
  size?: "small" | "middle" | "large" | number | [number, number];
  split?: ReactNode;
  wrap?: boolean;
  onClickCapture?: (event: React.SyntheticEvent) => void;
}

export const SpaceAdapter = (props: SpaceAdapterProps) => <AntSpace {...props} />;

export interface SpaceCompactAdapterProps extends BaseComponentProps {
  block?: boolean;
  direction?: "vertical" | "horizontal";
  size?: "large" | "middle" | "small";
}

export const SpaceCompactAdapter = (props: SpaceCompactAdapterProps) => <AntSpace.Compact {...props} />;
