import type { ConfigProviderAdapterProps } from "../adapters/ConfigProviderAdapter";

export const v4ThemeConfig = (_dark: boolean): Partial<ConfigProviderAdapterProps> => ({
  theme: {
    token: {
      colorPrimary: "#1890ff",
      colorSuccess: "#52c41a",
      colorWarning: "#faad14",
      colorError: "#ff4d4f",
      colorInfo: "#1890ff",
      borderRadius: 4,
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'",
    },
    components: {
      Layout: {
        bodyBg: "#f0f2f5",
        footerBg: "#f0f2f5",
        headerBg: "#001529",
        headerColor: "#ffffff",
        siderBg: "#ffffff",
        triggerBg: "#e6f4ff",
        triggerColor: "#000000d9",
      },
      Menu: {
        activeBarBorderWidth: 0,
        itemBg: "transparent",
        subMenuItemBg: "transparent",
      },
      Progress: {
        circleTextColor: "#000000d9",
        defaultColor: "#1890ff",
        remainingColor: "#f5f5f5",
      },
    },
  },
});
