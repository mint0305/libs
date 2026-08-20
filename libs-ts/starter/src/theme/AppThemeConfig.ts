import { zhCN } from "@libs/ui";

export const DEFAULT_THEME_PRESET = {
  locale: zhCN,
  theme: { cssVar: { key: "app" }, token: { borderRadius: 2 } },
  message: { maxCount: 3, duration: 3, top: 60 },
  notification: { top: 60, placement: "topRight" as const, maxCount: 5, duration: 4.5 },
};
