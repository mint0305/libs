import { Flex, Menu, type MenuProps, Typography, theme } from "@libs/ui";
import type React from "react";
import { memo, useMemo } from "react";
import type { AppMenuNode } from "../Navigation/types";
import { useShellTheme } from "./ShellThemeContext";
import { HEADER_ACTION_HEIGHT, HEADER_HEIGHT, HEADER_HEIGHT_COMPACT } from "./headerLayout";
import { UserDropdownMenu } from "./UserDropdownMenu";

export interface AppHeaderProps {
  menuItems: AppMenuNode[];
  selectedKey?: string;
  openKeys: string[];
  onMenuItemClick: MenuProps["onClick"];
  username: string;
  appName: string;
  onLogout: () => Promise<unknown>;
  onLogoClick?: () => void;
  headerActions?: React.ReactNode;
}

type MenuItem = NonNullable<MenuProps["items"]>[number];

const mapMenuItems = (items: AppMenuNode[]): MenuItem[] =>
  items.map((item) => ({
    key: item.code,
    label: (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          height: "100%",
        }}
      >
        {item.title}
      </span>
    ),
    children: item.children?.length ? mapMenuItems(item.children) : undefined,
  }));

export const AppHeader = memo(
  ({ onLogout, menuItems, selectedKey, openKeys, onMenuItemClick, username, appName, onLogoClick, headerActions }: AppHeaderProps) => {
    const { dark, compact } = useShellTheme();
    const height = compact ? HEADER_HEIGHT_COMPACT : HEADER_HEIGHT;

    const {
      token: { colorBgContainer, colorBorder },
    } = theme.useToken();

    const menuItemsConfig = useMemo(() => mapMenuItems(menuItems), [menuItems]);
    const headerStyle = {
      height,
      flexShrink: 0,
      background: colorBgContainer,
      borderBottom: `1px solid ${colorBorder}`,
      zIndex: 1,
      paddingRight: 16,
      boxShadow: dark ? "0 2px 8px rgba(0, 0, 0, 0.3), 0 4px 16px rgba(0, 0, 0, 0.02)" : "0 2px 8px rgba(0, 0, 0, 0.15), 0 4px 16px rgba(0, 0, 0, 0.05)",
      ["--shell-header-height"]: `${height}px`,
      ["--shell-header-action-height"]: `${HEADER_ACTION_HEIGHT}px`,
    } as React.CSSProperties & Record<string, string | number>;

    return (
      <Flex style={headerStyle} align="center">
        <Flex flex={1} align="center">
          <Typography.Text
            onClick={onLogoClick}
            style={{
              fontSize: "19px",
              fontWeight: 800,
              fontFamily: "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
              letterSpacing: "-0.03em",
              background: "linear-gradient(135deg, #096dd9 0%, #1890ff 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              userSelect: "none",
              cursor: onLogoClick ? "pointer" : "default",
              display: "flex",
              justifyContent: "center",
              width: 200,
            }}
          >
            {appName}
          </Typography.Text>
          <Menu
            style={{
              flexGrow: 1,
              height: height - 1,
              borderBottom: 0,
              margin: 0,
              lineHeight: `${height - 1}px`,
            }}
            mode="horizontal"
            triggerSubMenuAction="click"
            onClick={onMenuItemClick}
            items={menuItemsConfig}
            selectedKeys={selectedKey ? [selectedKey, ...openKeys] : openKeys}
          />
        </Flex>
        <Flex gap={4} align="center">
          {headerActions}
          <UserDropdownMenu username={username} onLogout={onLogout} />
        </Flex>
      </Flex>
    );
  },
);
