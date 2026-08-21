import { ThemeActionsMenu, ThemeModeToggle } from "@libs/starter";
import { Button, Layout, Menu, Space, Typography } from "@libs/ui";
import type { ReactNode } from "react";
import type { NavbarItem } from "../docs/types";

export interface DocsAppHeaderProps {
  brandText: string;
  subtitle?: string;
  homeDocId?: string;
  navbar: NavbarItem[];
  activeNavbarItem?: NavbarItem;
  headerActions?: ReactNode;
  username?: string;
  onLogout?: () => Promise<unknown>;
  onSelectHome: () => void;
  onSelectNavbar: (key: string) => void;
}

export function DocsAppHeader({
  brandText,
  subtitle,
  homeDocId,
  navbar,
  activeNavbarItem,
  headerActions,
  username,
  onLogout,
  onSelectHome,
  onSelectNavbar,
}: DocsAppHeaderProps) {
  return (
    <Layout.Header className="app-header">
      {homeDocId ? (
        <Button className="header-brand header-brand-action" htmlType="button" type="text" onClick={onSelectHome}>
          <Typography.Title level={4}>{brandText}</Typography.Title>
          {subtitle ? <Typography.Text type="secondary">{subtitle}</Typography.Text> : null}
        </Button>
      ) : (
        <div className="header-brand">
          <Typography.Title level={4}>{brandText}</Typography.Title>
          {subtitle ? <Typography.Text type="secondary">{subtitle}</Typography.Text> : null}
        </div>
      )}
      <div className="header-menu">
        <Menu
          style={{
            height: 47,
            flexGrow: 1,
            borderBottom: 0,
            margin: 0,
            lineHeight: "47px",
          }}
          items={navbar.map((item) => ({ key: item.docId, label: item.label }))}
          mode="horizontal"
          selectedKeys={activeNavbarItem ? [activeNavbarItem.docId] : []}
          onClick={({ key }) => onSelectNavbar(String(key))}
        />
      </div>
      <Space className="header-actions">
        {headerActions}
        {username && onLogout ? (
          <ThemeActionsMenu
            extraItems={[
              {
                type: "divider",
              },
              {
                danger: true,
                key: "logout",
                label: "退出登录",
                onClick: onLogout,
              },
            ]}
          >
            <div className="header-user">
              <Typography.Text>{username}</Typography.Text>
            </div>
          </ThemeActionsMenu>
        ) : (
          <ThemeModeToggle />
        )}
      </Space>
    </Layout.Header>
  );
}
