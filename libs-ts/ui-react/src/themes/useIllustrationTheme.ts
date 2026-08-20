import { createStyles } from "antd-style";
import type { ConfigProviderAdapterProps } from "../adapters/ConfigProviderAdapter";

export const useIllustrationStyles = createStyles(({ css, cssVar }) => {
  const boxBorder = `${cssVar.lineWidth} solid ${cssVar.colorBorder}`;
  const boxShadow = `4px 4px 0 ${cssVar.colorBorder}`;

  return {
    illustrationBorder: css`
      border: ${boxBorder};
    `,
    illustrationBox: css`
      border: ${boxBorder};
      box-shadow: ${boxShadow};
    `,
    buttonRoot: css`
      border: ${boxBorder};
      box-shadow: ${boxShadow};
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    `,
    modalContainer: css`
      border: ${boxBorder};
      box-shadow: ${boxShadow};
    `,
    tooltipRoot: css`
      padding: ${cssVar.padding};
    `,
    popupBox: css`
      border: ${boxBorder};
      box-shadow: ${boxShadow};
      border-radius: ${cssVar.borderRadiusLG};
      background-color: ${cssVar.colorBgContainer};
    `,
    progressRail: css`
      border: ${boxBorder};
      box-shadow: 2px 2px 0 ${cssVar.colorBorder};
    `,
    progressTrack: css`
      border: none;
    `,
    inputNumberActions: css`
      width: 12px;
    `,
  };
});

export const illustrationThemeConfig = (_dark: boolean, styles: Record<string, string>): Partial<ConfigProviderAdapterProps> => ({
  theme: {
    token: {
      colorTextBase: "#2C2C2C",
      colorPrimary: "#52C41A",
      colorSuccess: "#51CF66",
      colorWarning: "#FFD93D",
      colorError: "#FA5252",
      colorInfo: "#4DABF7",
      colorBorder: "#2C2C2C",
      colorBorderSecondary: "#2C2C2C",
      lineWidth: 3,
      lineWidthBold: 3,
      borderRadius: 12,
      borderRadiusLG: 16,
      borderRadiusSM: 8,
      controlHeight: 40,
      controlHeightSM: 34,
      controlHeightLG: 48,
      fontSize: 15,
      fontWeightStrong: 600,
      colorBgBase: "#FFF9F0",
      colorBgContainer: "#FFFFFF",
    },
    components: {
      Button: {
        primaryShadow: "none",
        dangerShadow: "none",
        defaultShadow: "none",
        fontWeight: 600,
      },
      Modal: {
        boxShadow: "none",
      },
      Card: {
        boxShadow: "4px 4px 0 #2C2C2C",
        colorBgContainer: "#FFF0F6",
      },
      Tooltip: {
        colorBorder: "#2C2C2C",
        colorBgSpotlight: "rgba(100, 100, 100, 0.95)",
        borderRadius: 8,
      },
      Select: {
        optionSelectedBg: "transparent",
      },
      Slider: {
        dotBorderColor: "#237804",
        dotActiveBorderColor: "#237804",
        colorPrimaryBorder: "#237804",
        colorPrimaryBorderHover: "#237804",
      },
    },
  },
  button: {
    classNames: {
      root: styles.buttonRoot,
    },
  },
  modal: {
    classNames: {
      container: styles.modalContainer,
    },
  },
  alert: {
    className: styles.illustrationBorder,
  },
  colorPicker: {
    arrow: false,
    classNames: {
      root: styles.illustrationBox,
    },
  },
  popover: {
    classNames: {
      container: styles.illustrationBox,
    },
  },
  tooltip: {
    arrow: false,
    classNames: {
      root: styles.tooltipRoot,
      container: styles.illustrationBox,
    },
  },
  dropdown: {
    classNames: {
      root: styles.popupBox,
    },
  },
  select: {
    classNames: {
      root: styles.illustrationBox,
      popup: {
        root: styles.popupBox,
      },
    },
  },
  input: {
    classNames: {
      root: styles.illustrationBox,
    },
  },
  inputNumber: {
    classNames: {
      root: styles.illustrationBox,
      actions: styles.inputNumberActions,
    },
  },
  progress: {
    classNames: {
      rail: styles.progressRail,
      track: styles.progressTrack,
    },
    styles: {
      rail: { height: 16 },
      track: { height: 10 },
    },
  },
});
