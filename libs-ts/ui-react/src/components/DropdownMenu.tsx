import type { CSSProperties, ReactNode } from "react";
import { Badge, Button, theme } from "antd";
import { Dropdown, type DropdownMenuItem } from "./Dropdown";

export type DropdownMenuItemType = "button" | "select";

interface DropdownMenuItemConfig {
  key: string;
  label: ReactNode;
  type: DropdownMenuItemType;
  icon?: ReactNode;
  extra?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
}

export type DropdownMenuItems = Array<DropdownMenuItemConfig | { type: "divider" }>;

export interface DropdownMenuProps {
  label?: ReactNode;
  icon?: ReactNode;
  items: DropdownMenuItems;
  selectedKeys?: string[];
  onClick?: (info: { key: string; keyPath: string[] }) => void;
  style?: CSSProperties;
  className?: string;
  triggerSubMenuAction?: "click" | "hover";
}

export const DropdownMenu = ({ label, icon, items, selectedKeys, onClick, style, className, triggerSubMenuAction = "hover" }: DropdownMenuProps) => {
  const {
    token: { colorPrimary },
  } = theme.useToken();

  const selectedDot = (
    <Badge
      color={colorPrimary}
      style={{
        marginTop: -1,
      }}
    />
  );

  const menuItems: DropdownMenuItem[] = items.map((item) => {
    if ("type" in item && item.type === "divider") return { type: "divider" as const };
    const { key, label: itemLabel, type, icon: itemIcon, extra: itemExtra, disabled, danger } = item as DropdownMenuItemConfig;
    if (type === "select") {
      const selected = selectedKeys?.includes(key);
      return {
        key,
        label: itemLabel,
        extra: selected ? selectedDot : undefined,
        disabled,
        danger,
        onClick: () => onClick?.({ key, keyPath: [key] }),
      };
    }
    return {
      key,
      label: itemLabel,
      icon: itemIcon,
      extra: itemExtra,
      disabled,
      danger,
      onClick: () => onClick?.({ key, keyPath: [key] }),
    };
  });

  return (
    <Dropdown
      menu={{ items: menuItems }}
      trigger={[triggerSubMenuAction]}
      style={style}
      className={className}
    >
      <Button
        type="text"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          justifyContent: "center",
          height: "var(--shell-header-action-height, 32px)",
          paddingInline: label ? 8 : 0,
          minWidth: label ? undefined : "var(--shell-header-action-height, 32px)",
          lineHeight: 1,
        }}
      >
        {icon}
        {label}
      </Button>
    </Dropdown>
  );
};
