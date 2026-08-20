import { Button } from "@libs/ui";
import type { ReactNode } from "react";

export interface HeaderLinkButtonProps {
  href: string;
  icon: ReactNode;
  label?: ReactNode;
}

export const HeaderLinkButton = ({ href, icon, label }: HeaderLinkButtonProps) => {
  return (
    <Button
      type="text"
      href={href}
      target="_blank"
      rel="noreferrer"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        color: "inherit",
        fontWeight: 500,
        justifyContent: "center",
        height: "var(--shell-header-action-height, 32px)",
        paddingInline: label ? 8 : 0,
        minWidth: label ? undefined : "var(--shell-header-action-height, 32px)",
        lineHeight: 1,
        textDecoration: "none",
      }}
    >
      {icon}
      {label}
    </Button>
  );
};
