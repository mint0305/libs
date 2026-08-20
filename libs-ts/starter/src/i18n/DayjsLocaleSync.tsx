import { useTranslation } from "@libs/i18n";
import dayjs from "dayjs";
import "dayjs/locale/zh-cn";
import { useEffect } from "react";

export function DayjsLocaleSync() {
  const { i18n } = useTranslation();

  useEffect(() => {
    dayjs.locale(i18n.language.startsWith("zh") ? "zh-cn" : "en");
  }, [i18n.language]);

  return null;
}
