import type { MenuProps as AntMenuProps } from "antd";
import { Menu as AntMenu } from "antd";
import type { ItemType } from "antd/es/menu/interface";
import type { BaseComponentProps } from "../types";

export interface MenuAdapterProps extends BaseComponentProps {
  mode: "horizontal" | "vertical" | "inline";
  items?: ItemType[];
  onClick?: Required<AntMenuProps>["onClick"];
  onOpenChange?: (keys: string[]) => void;
  openKeys?: string[];
  selectable?: boolean;
  selectedKeys?: string[];
  disabledOverflow?: boolean;
  triggerSubMenuAction?: "click" | "hover";
  theme?: "light" | "dark";
  inlineCollapsed?: boolean;
}

export const MenuAdapter = (props: MenuAdapterProps) => <AntMenu {...props} />;
