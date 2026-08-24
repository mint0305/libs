import {
  Button, Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerHeader, DrawerPopup, DrawerTitle, DrawerTrigger,
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuGroupLabel, DropdownMenuItem, DropdownMenuPortal,
  DropdownMenuPositioner, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuRadioItemIndicator,
  DropdownMenuSeparator, DropdownMenuTrigger, IconButton, Stack,
} from "@libs/odyssey-ui";
import { ChevronDown, CircleUserRound, LogOut, Menu as MenuIcon, Palette } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useAppearance } from "./appearance";
import type { AppNavigationItem, AppShellUser } from "./types";
import "./styles.css";

const schemeLabels = { system: "跟随系统", light: "浅色", dark: "深色" } as const;
const densityLabels = { comfortable: "舒适", compact: "紧凑" } as const;
const presetLabels: Record<string, string> = { default: "Default", shadcn: "Shadcn", "ant-design": "Ant Design", "material-ui": "Material UI" };

function Navigation({ activeKey, items, onNavigate, onNavigated }: { activeKey: string; items: readonly AppNavigationItem[]; onNavigate: (key: string) => void; onNavigated?: () => void }) {
  return <nav className="ods-app-navigation" aria-label="主导航">{items.map(item => <button key={item.key} type="button" disabled={item.disabled} aria-current={item.key === activeKey ? "page" : undefined} onClick={() => { onNavigate(item.key); onNavigated?.(); }}>{item.icon}<span>{item.label}</span></button>)}</nav>;
}
function ThemeMenu() {
  const appearance = useAppearance();
  return <DropdownMenu><DropdownMenuTrigger render={<IconButton variant="ghost" size="sm" aria-label="主题设置"><Palette size={18} /></IconButton>} />
    <DropdownMenuPortal><DropdownMenuPositioner align="end"><DropdownMenuContent>
      <DropdownMenuRadioGroup value={appearance.colorScheme} onValueChange={value => appearance.setColorScheme(value as typeof appearance.colorScheme)}><DropdownMenuGroupLabel>色彩模式</DropdownMenuGroupLabel>{Object.entries(schemeLabels).map(([value, label]) => <DropdownMenuRadioItem key={value} value={value}>{label}<DropdownMenuRadioItemIndicator /></DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>
      <DropdownMenuSeparator /><DropdownMenuRadioGroup value={appearance.preset} onValueChange={appearance.setPreset}><DropdownMenuGroupLabel>视觉预设</DropdownMenuGroupLabel>{appearance.presets.map(value => <DropdownMenuRadioItem key={value} value={value}>{presetLabels[value] ?? value}<DropdownMenuRadioItemIndicator /></DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>
      <DropdownMenuSeparator /><DropdownMenuRadioGroup value={appearance.density} onValueChange={value => appearance.setDensity(value as typeof appearance.density)}><DropdownMenuGroupLabel>界面密度</DropdownMenuGroupLabel>{Object.entries(densityLabels).map(([value, label]) => <DropdownMenuRadioItem key={value} value={value}>{label}<DropdownMenuRadioItemIndicator /></DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>
    </DropdownMenuContent></DropdownMenuPositioner></DropdownMenuPortal></DropdownMenu>;
}
function UserMenu({ onLogout, user }: { onLogout: () => Promise<unknown>; user: AppShellUser }) {
  const [loggingOut, setLoggingOut] = useState(false); const [error, setError] = useState(false);
  const logout = async () => { if (loggingOut) return; setLoggingOut(true); setError(false); try { await onLogout(); } catch { setError(true); } finally { setLoggingOut(false); } };
  return <DropdownMenu><DropdownMenuTrigger render={<Button className="ods-user-trigger" variant="ghost" size="sm" aria-label="用户菜单" />}><CircleUserRound size={18} /><span>{user.displayName}</span><ChevronDown size={14} /></DropdownMenuTrigger>
    <DropdownMenuPortal><DropdownMenuPositioner align="end"><DropdownMenuContent><DropdownMenuGroup><DropdownMenuGroupLabel>{user.displayName}</DropdownMenuGroupLabel><DropdownMenuGroupLabel>{user.roleLabel}{user.secondaryText ? ` · ${user.secondaryText}` : ""}</DropdownMenuGroupLabel>{error && <DropdownMenuGroupLabel className="ods-menu-error">退出失败，请重试</DropdownMenuGroupLabel>}</DropdownMenuGroup><DropdownMenuSeparator /><DropdownMenuItem disabled={loggingOut} onClick={() => void logout()}><LogOut size={16} />{loggingOut ? "正在退出…" : "退出登录"}</DropdownMenuItem></DropdownMenuContent></DropdownMenuPositioner></DropdownMenuPortal>
  </DropdownMenu>;
}
export interface AppShellProps { appName: string; navigation: readonly AppNavigationItem[]; activeKey: string; onNavigate: (key: string) => void; user: AppShellUser; onLogout: () => Promise<unknown>; contextualNavigation?: readonly AppNavigationItem[]; contextualActiveKey?: string; headerActions?: ReactNode; children: ReactNode }
export function AppShell({ appName, navigation, activeKey, onNavigate, user, onLogout, contextualNavigation = [], contextualActiveKey = "", headerActions, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  return <div className="ods-app-shell"><header className="ods-app-header"><div className="ods-header-leading"><Drawer open={mobileOpen} onOpenChange={setMobileOpen} swipeDirection="left"><DrawerTrigger render={<IconButton className="ods-mobile-trigger" variant="ghost" size="sm" aria-label="打开菜单"><MenuIcon size={19} /></IconButton>} /><DrawerContent><DrawerPopup className="ods-mobile-drawer"><DrawerHeader><DrawerTitle>{appName}</DrawerTitle><DrawerClose render={<IconButton variant="ghost" aria-label="关闭菜单">×</IconButton>} /></DrawerHeader><DrawerBody><Navigation activeKey={activeKey} items={navigation} onNavigate={onNavigate} onNavigated={() => setMobileOpen(false)} /></DrawerBody></DrawerPopup></DrawerContent></Drawer><button type="button" className="ods-app-brand" onClick={() => navigation[0] && onNavigate(navigation[0].key)}>{appName}</button><div className="ods-desktop-navigation"><Navigation activeKey={activeKey} items={navigation} onNavigate={onNavigate} /></div></div><Stack className="ods-header-actions" direction="row" gap={1} align="center">{headerActions}<ThemeMenu /><UserMenu user={user} onLogout={onLogout} /></Stack></header>
    <div className="ods-app-body">{contextualNavigation.length > 0 && <aside className="ods-app-sidebar"><Navigation activeKey={contextualActiveKey} items={contextualNavigation} onNavigate={onNavigate} /></aside>}<main className="ods-app-content">{children}</main></div></div>;
}
