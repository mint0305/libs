import { Col as AntCol } from "antd";
import type { BaseComponentProps } from "../types";

export interface ColAdapterProps extends BaseComponentProps {
  flex?: string | number;
  offset?: number;
  order?: number;
  pull?: number;
  push?: number;
  span?: number;
  xs?: number | { span?: number; offset?: number };
  sm?: number | { span?: number; offset?: number };
  md?: number | { span?: number; offset?: number };
  lg?: number | { span?: number; offset?: number };
  xl?: number | { span?: number; offset?: number };
  xxl?: number | { span?: number; offset?: number };
}

export const ColAdapter = (props: ColAdapterProps) => <AntCol {...props} />;
