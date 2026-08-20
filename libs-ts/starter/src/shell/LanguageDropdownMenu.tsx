import type { AppLang } from "@libs/i18n";
import { useTranslation } from "@libs/i18n";
import { DropdownMenu } from "@libs/ui";
import { useMemo } from "react";
import { LanguageStateIcon } from "./LanguageStateIcon";

const LANG_OPTIONS: { key: AppLang; label: string }[] = [
  { key: "zh", label: "中文" },
  { key: "en", label: "English" },
];

export const LanguageDropdownMenu = () => {
  const { i18n } = useTranslation();

  const currentLang = (i18n.language?.startsWith("zh") ? "zh" : "en") as AppLang;

  const items = useMemo(
    () =>
      LANG_OPTIONS.map(({ key, label }) => ({
        key,
        label,
        type: "select" as const,
      })),
    [],
  );

  return (
    <DropdownMenu
      icon={<LanguageStateIcon lang={currentLang} />}
      items={items}
      selectedKeys={[currentLang]}
      onClick={({ key }) => {
        if (key === "zh" || key === "en") i18n.changeLanguage(key);
      }}
    />
  );
};
