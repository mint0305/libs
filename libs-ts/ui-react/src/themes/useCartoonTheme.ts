import { createStyles } from "antd-style";
import type { ConfigProviderAdapterProps } from "../adapters/ConfigProviderAdapter";

export const useCartoonStyles = createStyles(({ css, cssVar }) => {
  const lw = cssVar.lineWidth;
  const lt = cssVar.lineType;
  const cb = cssVar.colorBorder;
  const border = `${lw} ${lt} ${cb}`;

  return {
    progressTrack: css`
      border: ${border};
      margin-inline-start: calc(-1 * ${lw});
      margin-block-start: calc(-1 * ${lw});
    `,
  };
});

export const cartoonThemeConfig = (dark: boolean, styles: Record<string, string>): Partial<ConfigProviderAdapterProps> => ({
  theme: {
    token: {
      colorPrimary: "#225555",
      colorError: "#DA8787",
      colorInfo: "#9CD3D3",
      colorTextBase: "#51463B",
      colorBgBase: "#FAFAEE",
      colorBorder: "#225555",
      colorBorderSecondary: "#225555",
      lineWidth: 2,
      lineWidthBold: 2,
      borderRadius: 4,
      borderRadiusLG: 4,
      borderRadiusSM: 4,
      controlHeightSM: 28,
      controlHeight: 36,
    },
    components: {
      Button: {
        primaryShadow: "none",
        dangerShadow: "none",
        defaultShadow: "none",
      },
      Modal: {
        boxShadow: "none",
      },
      Card: {
        colorBgContainer: dark ? "#556677" : "#BBAA99",
      },
      Tooltip: {
        borderRadius: 6,
        colorBorder: "#225555",
      },
      Select: {
        optionSelectedBg: "#CBC4AF",
      },
    },
  },
  progress: {
    classNames: {
      track: styles.progressTrack,
    },
    styles: {
      rail: { height: 16 },
      track: { height: 16 },
    },
  },
});
