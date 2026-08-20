import { useTranslation } from "@libs/i18n";
import { DropdownMenu } from "@libs/ui";
import { BgColorsOutlined } from "@libs/ui/icons";
import { useMemo } from "react";
import { useAppTheme } from "../theme/context";
import { PRESET_META, type ThemePresetName } from "../theme/types";

export const ThemeDropdownMenu = () => {
  const { t } = useTranslation();
  const { preset, compact, happyWork, setPreset, toggleCompact, toggleHappyWork } = useAppTheme();
  const presetList = useMemo(() => Object.keys(PRESET_META) as ThemePresetName[], []);

  const items = useMemo(
    () => [
      ...presetList.map((key) => ({
        key: `preset-${key}`,
        label: t(`starter:theme.preset.${key}`) ?? key,
        type: "select" as const,
      })),
      { type: "divider" as const },
      {
        key: "compact",
        label: t("starter:theme.compact.on"),
        type: "select" as const,
      },
      { type: "divider" as const },
      {
        key: "happy-work",
        label: t("starter:theme.happyWork.on"),
        type: "select" as const,
      },
    ],
    [presetList, t],
  );

  return (
    <DropdownMenu
      icon={<BgColorsOutlined style={{ fontSize: 16 }} />}
      items={items}
      selectedKeys={[
        `preset-${preset}`,
        compact ? "compact" : "",
        happyWork ? "happy-work" : "",
      ]}
      onClick={({ key }) => {
        if (key.startsWith("preset-")) {
          setPreset(key.replace("preset-", "") as ThemePresetName);
          return;
        }
        if (key === "compact") {
          toggleCompact();
          return;
        }
        if (key === "happy-work") {
          toggleHappyWork();
        }
      }}
    />
  );
};
