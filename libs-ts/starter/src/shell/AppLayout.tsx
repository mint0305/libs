import { Layout, type MenuProps, theme, Watermark } from "@libs/ui";
import { format } from "@libs/utilities";
import type { ReactNode } from "react";
import styled from "styled-components";
import type { AppMenuNode } from "../Navigation/types";
import { AppHeader } from "./AppHeader";
import { AppMain } from "./AppMain";
import { AppSider } from "./AppSider";
import { HEADER_HEIGHT, HEADER_HEIGHT_COMPACT } from "./headerLayout";
import { useShellTheme } from "./ShellThemeContext";

export interface LayoutMenu {
  headerMenu: AppMenuNode[];
  siderMenu: AppMenuNode[];
  onMenuItemClick: MenuProps["onClick"];
  selectedKeys: string[];
}

const SLayout = styled(Layout)`
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: var(--ant-color-border-secondary);
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb {
    background: var(--ant-color-border);
    border-radius: 4px;
    transition: background 0.2s ease;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--ant-color-text-quaternary);
  }

  ::-webkit-scrollbar-corner {
    background: var(--ant-color-border-secondary);
  }

  * {
    scrollbar-width: auto;
    scrollbar-color: var(--ant-color-text-tertiary) var(--ant-color-fill-secondary);
  }
`;

/**
 * 应用主布局
 * 响应式设计：小屏幕时自动切换到移动端布局（顶栏内联菜单）
 * PermissionGuard 已整合认证 + 权限检查
 */
export const AppLayout = ({
  username,
  appName,
  headerMenus,
  siderMenus,
  selectedKey,
  openKeys,
  onMenuItemClick,
  onLogout,
  onLogoClick,
  headerActions,
  children,
}: {
  username: string;
  appName: string;
  headerMenus: AppMenuNode[];
  siderMenus: AppMenuNode[];
  selectedKey?: string;
  openKeys: string[];
  onMenuItemClick: MenuProps["onClick"];
  onLogout: () => Promise<unknown>;
  onLogoClick?: () => void;
  headerActions?: ReactNode;
  children: ReactNode;
}) => {
  const { compact, dark } = useShellTheme();
  const height = compact ? HEADER_HEIGHT_COMPACT : HEADER_HEIGHT;
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  return (
    <SLayout style={{ height: "100%", width: "100%" }}>
      <Watermark
        content={[username, format(new Date())]}
        style={{ height: "100%" }}
        font={{
          color: dark ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.05)",
          fontSize: 20,
        }}
      >
        <AppHeader
          onLogout={onLogout}
          appName={appName}
          menuItems={headerMenus}
          selectedKey={selectedKey}
          openKeys={openKeys}
          onMenuItemClick={onMenuItemClick}
          username={username}
          onLogoClick={onLogoClick}
          headerActions={headerActions}
        />
        <Layout style={{ height: `calc(100% - ${height}px)` }}>
          <AppSider menuItems={siderMenus} selectedKey={selectedKey} openKeys={openKeys} onMenuItemClick={onMenuItemClick} />
          <AppMain colorBgContainer={colorBgContainer} borderRadiusLG={borderRadiusLG}>
            {children}
          </AppMain>
        </Layout>
      </Watermark>
    </SLayout>
  );
};
