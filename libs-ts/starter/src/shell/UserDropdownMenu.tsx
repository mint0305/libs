import { useTranslation } from "@libs/i18n";
import { DropdownMenu } from "@libs/ui";
import { LogoutOutlined } from "@libs/ui/icons";
import { useMemo } from "react";

export interface UserDropdownMenuProps {
  username: string;
  onLogout: () => Promise<unknown>;
}

export const UserDropdownMenu = ({ username, onLogout }: UserDropdownMenuProps) => {
  const { t } = useTranslation();

  const items = useMemo(
    () => [
      { type: "divider" as const },
      { key: "logout", label: t("starter:userMenu.logout"), type: "button" as const, icon: <LogoutOutlined />, danger: true },
    ],
    [t],
  );

  return (
    <DropdownMenu
      label={username}
      items={items}
      onClick={({ key }) => {
        if (key === "logout") onLogout();
      }}
    />
  );
};
