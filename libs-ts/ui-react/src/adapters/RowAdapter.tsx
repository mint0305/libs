import { Row as AntRow } from "antd";
import type { BaseComponentProps } from "../types";

export interface RowAdapterProps extends BaseComponentProps {
  align?: "top" | "middle" | "bottom" | "stretch";
  gutter?: number | [number, number];
  justify?: "start" | "end" | "center" | "space-around" | "space-between" | "space-evenly";
  wrap?: boolean;
}

export const RowAdapter = (props: RowAdapterProps) => <AntRow {...props} />;
