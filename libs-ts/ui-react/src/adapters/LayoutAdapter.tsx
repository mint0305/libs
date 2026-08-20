import { Layout as AntLayout } from "antd";
import type { BaseComponentProps } from "../types";

export interface LayoutAdapterProps extends BaseComponentProps {
  hasSider?: boolean;
}

export const LayoutAdapter = (props: LayoutAdapterProps) => <AntLayout {...props} />;

export const SiderAdapter = AntLayout.Sider;
export const HeaderAdapter = (props: BaseComponentProps) => <AntLayout.Header {...props} />;
export const ContentAdapter = (props: BaseComponentProps) => <AntLayout.Content {...props} />;
