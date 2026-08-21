import { Layout, Menu, type MenuProps } from "@libs/ui";
import { memo } from "react";
import { useMenus } from "../Navigation/MenusContext";
import type { AppMenuNode } from "../Navigation/types";

export interface AppSiderProps {
  menuItems: AppMenuNode[];
  selectedKey?: string;
  openKeys: string[];
  onMenuItemClick: MenuProps["onClick"];
}

type MenuItem = NonNullable<MenuProps["items"]>[number];

const ContextualSider = memo(({ contextualMenus }: { contextualMenus: NonNullable<ReturnType<typeof useMenus>> }) => (
  <Layout.Sider width={200} style={{ overflowY: "auto" }}>
    <Menu
      style={{ height: "100%", borderInlineEnd: 0 }}
      mode="inline"
      selectedKeys={contextualMenus.activeKey ? [contextualMenus.activeKey] : []}
      onClick={contextualMenus.onItemClick}
      items={contextualMenus.items.map((v) => ({ key: v.key, label: v.label }) as MenuItem)}
    />
  </Layout.Sider>
));

export const AppSider = memo(({ menuItems, selectedKey, openKeys, onMenuItemClick }: AppSiderProps) => {
  const contextualMenus = useMenus();

  if (contextualMenus) {
    return <ContextualSider contextualMenus={contextualMenus} />;
  }

  if (!menuItems.length) return null;

  const menuItemsConfig = menuItems.map(
    (v) =>
      ({
        key: v.code,
        label: v.title,
      }) as MenuItem,
  );

  return (
    <Layout.Sider width={200} style={{ overflowY: "auto" }}>
      <Menu
        style={{ height: "100%", borderInlineEnd: 0 }}
        mode="inline"
        selectedKeys={selectedKey ? [selectedKey, ...openKeys] : openKeys}
        onClick={onMenuItemClick}
        items={menuItemsConfig}
      />
    </Layout.Sider>
  );
});
