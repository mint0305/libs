import { useTranslation } from "@libs/i18n";
import { Badge, Dropdown, type DropdownMenuItem, theme } from "@libs/ui";
import type { ReactElement } from "react";
import { useAppTheme } from "./context";
import { PRESET_META, type ThemePresetName } from "./types";

export type ThemeActionsMenuProps = {
  children: ReactElement;
  extraItems?: DropdownMenuItem[];
  availablePresets?: ThemePresetName[];
};

export const ThemeActionsMenu = ({ children, extraItems = [], availablePresets }: ThemeActionsMenuProps) => {
  const { t } = useTranslation();
  const { compact, preset, setPreset, toggleCompact } = useAppTheme();
  const {
    token: { colorPrimary },
  } = theme.useToken();

  const presetList = availablePresets ?? (Object.keys(PRESET_META) as ThemePresetName[]);

  const selectedDot = <Badge color={colorPrimary} style={{ marginTop: -1 }} />;

  const presetItems: DropdownMenuItem[] = presetList.map((key) => ({
    key: `preset-${key}`,
    label: t(`starter:theme.preset.${key}`) ?? key,
    extra: preset === key ? selectedDot : undefined,
    onClick: () => setPreset(key),
  }));

  const compactItems: DropdownMenuItem[] = [
    {
      key: "compact-true",
      label: t("starter:theme.compact.on"),
      extra: compact ? selectedDot : undefined,
      onClick: () => {
        if (!compact) toggleCompact();
      },
    },
    {
      key: "compact-false",
      label: t("starter:theme.compact.off"),
      extra: !compact ? selectedDot : undefined,
      onClick: () => {
        if (compact) toggleCompact();
      },
    },
  ];

  const items: DropdownMenuItem[] = [...presetItems, { type: "divider" }, ...compactItems, ...extraItems];

  return (
    <Dropdown menu={{ items }} trigger={["hover"]}>
      {children}
    </Dropdown>
  );
};
