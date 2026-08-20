/**
 * 核心菜单组件
 * 统一处理菜单的渲染逻辑，支持水平、垂直、内联三种模式
 */
import { type FC, useState } from "react";
import type { BaseComponentProps } from "../types";
import { Menu, type MenuProps } from "./Menu";

export interface AccordionProps extends BaseComponentProps {
  items: MenuProps["items"];
  mode: MenuProps["mode"];
  onClick?: MenuProps["onClick"];
  onOpenChange?: MenuProps["onOpenChange"];
  openKey?: string;
  selectedKey?: string;
  triggerSubMenuAction?: MenuProps["triggerSubMenuAction"];
}

export const Accordion: FC<AccordionProps> = (props) => {
  const [openKey, setOpenKey] = useState<string>();
  const [selectedKey, setSelectedKey] = useState<string>();

  return (
    <Menu
      openKeys={openKey ? [openKey] : []}
      selectedKeys={selectedKey ? [selectedKey] : []}
      onOpenChange={(keys) => setOpenKey(keys[0])}
      onClick={(item) => setSelectedKey(item.key)}
      {...props}
    />
  );
};
