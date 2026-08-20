import type { AppLang } from "@libs/i18n";
import enUS from "antd/es/locale/en_US";
import zhCN from "antd/es/locale/zh_CN";
import en from "./en";
import zh from "./zh";

export const uiResources: Record<string, Record<string, object>> = { zh, en };

export function getAntdLocale(lang: AppLang) {
  switch (lang) {
    case "en":
      return enUS;
    default:
      return zhCN;
  }
}
