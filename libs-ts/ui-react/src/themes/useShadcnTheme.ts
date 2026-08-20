import { createStyles } from "antd-style";
import type { ConfigProviderAdapterProps } from "../adapters/ConfigProviderAdapter";

export const useShadcnStyles = createStyles(({ css }) => ({
  buttonPrimary: css`
    background-color: #18181b;
    color: #ffffff;
    border: 1px solid #18181b;
    font-weight: 500;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  `,
  buttonDefault: css`
    background-color: #ffffff;
    color: #18181b;
    border: 1px solid #e4e4e7;
    font-weight: 500;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  `,
  buttonDanger: css`
    background-color: #dc2626;
    color: #ffffff;
    border: 1px solid #dc2626;
    font-weight: 500;
  `,
  inputRoot: css`
    border-color: #e4e4e7;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  `,
  inputElement: css`
    color: #18181b;
  `,
  inputError: css`
    border-color: #dc2626;
  `,
  selectRoot: css`
    border-color: #e4e4e7;
  `,
  notificationRoot: css`
    &.ant-notification-notice,
    & .ant-notification-notice {
      border: 1px solid #e4e4e7;
      border-radius: 8px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
    }
  `,
  notificationTitle: css`
    font-weight: 600;
  `,
  notificationDescription: css`
    color: #525252;
  `,
}));

export const shadcnThemeConfig = (_dark: boolean, styles: Record<string, string>): Partial<ConfigProviderAdapterProps> => ({
  theme: {
    token: {
      colorPrimary: "#262626",
      colorSuccess: "#22c55e",
      colorWarning: "#f97316",
      colorError: "#ef4444",
      colorInfo: "#262626",
      colorTextBase: "#262626",
      colorBgBase: "#ffffff",
      borderRadius: 10,
      borderRadiusXS: 2,
      borderRadiusSM: 6,
      borderRadiusLG: 14,
      padding: 16,
      paddingSM: 12,
      paddingLG: 24,
      margin: 16,
      marginSM: 12,
      marginLG: 24,
      boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)",
      boxShadowSecondary: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)",
    },
    components: {
      Button: {
        primaryShadow: "none",
        defaultShadow: "none",
        dangerShadow: "none",
        defaultBorderColor: "#e4e4e7",
        defaultColor: "#18181b",
        defaultBg: "#ffffff",
        defaultHoverBg: "#f4f4f5",
        defaultHoverBorderColor: "#d4d4d8",
        defaultHoverColor: "#18181b",
        defaultActiveBg: "#e4e4e7",
        defaultActiveBorderColor: "#d4d4d8",
        borderRadius: 6,
      },
      Input: {
        activeShadow: "none",
        hoverBorderColor: "#a1a1aa",
        activeBorderColor: "#18181b",
        borderRadius: 6,
      },
      Select: {
        optionSelectedBg: "#f4f4f5",
        optionActiveBg: "#fafafa",
        optionSelectedFontWeight: 500,
        borderRadius: 6,
      },
      Modal: {
        borderRadiusLG: 12,
      },
      Progress: {
        circleTextColor: "#262626",
        defaultColor: "#18181b",
        remainingColor: "#f4f4f5",
      },
      Switch: {
        trackHeight: 22,
        trackMinWidth: 44,
        innerMinMargin: 4,
        innerMaxMargin: 24,
      },
      Checkbox: {
        borderRadiusSM: 4,
      },
      Slider: {
        trackBg: "#f4f4f5",
        trackHoverBg: "#e4e4e7",
        handleSize: 18,
        handleSizeHover: 20,
        railSize: 6,
      },
      Layout: {
        bodyBg: "#fafafa",
        footerBg: "#fafafa",
        headerBg: "#ffffff",
        headerColor: "#18181b",
        siderBg: "#ffffff",
        triggerBg: "#f4f4f5",
        triggerColor: "#18181b",
      },
      Menu: {
        activeBarBorderWidth: 0,
        itemBg: "transparent",
        subMenuItemBg: "transparent",
      },
    },
  },
  button: {
    classNames: ({ props }: { props: { type?: string; danger?: boolean } }) => ({
      root: [
        props.type === "primary" ? styles.buttonPrimary : "",
        props.type === "default" ? styles.buttonDefault : "",
        props.danger ? styles.buttonDanger : "",
      ]
        .filter(Boolean)
        .join(" "),
    }),
  },
  input: {
    classNames: ({ props }: { props: { status?: string } }) => ({
      root: [styles.inputRoot, props.status === "error" ? styles.inputError : ""].filter(Boolean).join(" "),
      input: styles.inputElement,
    }),
  },
  select: {
    classNames: {
      root: styles.selectRoot,
    },
  },
});
