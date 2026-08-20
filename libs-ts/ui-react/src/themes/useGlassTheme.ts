import { createStyles } from "antd-style";
import type { ConfigProviderAdapterProps } from "../adapters/ConfigProviderAdapter";

const glassBorder = {
  boxShadow: ["0 8px 24px rgba(85, 85,85, 0.1)", "inset 0 0 5px 2px rgba(255, 255, 255, 0.3)", "inset 0 5px 2px rgba(255, 255, 255, 0.2)"].join(","),
};

export const useGlassStyles = createStyles(({ css, cssVar }) => {
  const glassBox = {
    ...glassBorder,
    background: `color-mix(in srgb, ${cssVar.colorBgContainer} 15%, transparent)`,
    backdropFilter: "blur(12px)",
  };

  return {
    glassBorder,
    glassBox,
    notBackdropFilter: css`
      backdrop-filter: none;
    `,
    app: css`
      text-shadow: 0 1px rgba(0, 0, 0, 0.1);
    `,
    cardRoot: css`
      ${glassBox};
      background-color: color-mix(in srgb, ${cssVar.colorBgContainer} 40%, transparent);
    `,
    modalContainer: css`
      ${glassBox};
      backdrop-filter: none;
    `,
    buttonRoot: css`
      ${glassBorder};
    `,
    buttonRootDefaultColor: css`
      background: transparent;
      color: ${cssVar.colorText};

      &:hover {
        background: rgba(255, 255, 255, 0.2);
        color: color-mix(in srgb, ${cssVar.colorText} 90%, transparent);
      }

      &:active {
        background: rgba(255, 255, 255, 0.1);
        color: color-mix(in srgb, ${cssVar.colorText} 80%, transparent);
      }
    `,
    buttonRootDangerColor: css`
      background: rgba(255, 120, 117, 0.1);
      border-color: rgba(255, 120, 117, 0.24);
      color: ${cssVar.colorError};

      &:hover {
        background: rgba(255, 120, 117, 0.16);
        border-color: rgba(255, 120, 117, 0.32);
        color: ${cssVar.colorErrorHover};
      }

      &:active {
        background: rgba(255, 120, 117, 0.12);
        border-color: rgba(255, 120, 117, 0.28);
        color: ${cssVar.colorErrorActive};
      }
    `,
    dropdownRoot: css`
      ${glassBox};
      border-radius: ${cssVar.borderRadiusLG};

      ul {
        background: transparent;
      }
    `,
    notificationRoot: css`
      &.ant-notification-notice,
      & .ant-notification-notice {
        ${glassBox};
        background: color-mix(in srgb, ${cssVar.colorBgContainer} 25%, transparent);
      }
    `,
    switchRoot: css`
      ${glassBorder};
      border: none;
    `,
    segmentedRoot: css`
      ${glassBorder};
      background: transparent;
      backdrop-filter: none;

      & .ant-segmented-thumb {
        ${glassBox};
      }

      & .ant-segmented-item-selected {
        ${glassBox};
      }
    `,
    radioButtonRoot: css`
      &.ant-radio-button-wrapper {
        ${glassBorder};
        background: transparent;
        border-color: rgba(255, 255, 255, 0.2);
        color: ${cssVar.colorText};

        &:hover {
          border-color: rgba(255, 255, 255, 0.24);
          color: ${cssVar.colorText};
        }

        &.ant-radio-button-wrapper-checked:not(.ant-radio-button-wrapper-disabled) {
          ${glassBox};
          border-color: rgba(255, 255, 255, 0.28);
          color: ${cssVar.colorText};

          &::before {
            background-color: rgba(255, 255, 255, 0.18);
          }

          &:hover {
            color: ${cssVar.colorText};
          }
        }
      }
    `,
  };
});

export const glassThemeConfig = (_dark: boolean, styles: Record<string, string>): Partial<ConfigProviderAdapterProps> => ({
  theme: {
    token: {
      borderRadius: 12,
      borderRadiusLG: 12,
      borderRadiusSM: 12,
      borderRadiusXS: 12,
      motionDurationSlow: "0.2s",
      motionDurationMid: "0.1s",
      motionDurationFast: "0.05s",
    },
    components: {
      Button: {
        primaryShadow: "none",
        dangerShadow: "none",
        defaultShadow: "none",
        colorError: "#ff7875",
        colorErrorHover: "#ffa39e",
        colorErrorActive: "#ff4d4f",
        colorErrorBg: "rgba(255, 120, 117, 0.1)",
        colorErrorBgFilledHover: "rgba(255, 120, 117, 0.16)",
        colorErrorBgActive: "rgba(255, 120, 117, 0.12)",
        colorErrorBorder: "rgba(255, 120, 117, 0.24)",
        colorErrorBorderHover: "rgba(255, 120, 117, 0.32)",
        colorErrorText: "#ff7875",
        colorErrorTextHover: "#ffa39e",
        colorErrorTextActive: "#ff4d4f",
        defaultBg: "rgba(255, 255, 255, 0.1)",
        defaultBorderColor: "rgba(255, 255, 255, 0.1)",
        defaultHoverBg: "rgba(255, 255, 255, 0.2)",
        defaultHoverBorderColor: "rgba(255, 255, 255, 0.1)",
        defaultActiveBg: "rgba(255, 255, 255, 0.1)",
        defaultActiveBorderColor: "rgba(255, 255, 255, 0.18)",
      },
      Notification: {
        colorSuccessBg: "rgba(183, 235, 143, 0.18)",
        colorErrorBg: "rgba(255, 120, 117, 0.16)",
        colorInfoBg: "rgba(145, 202, 255, 0.18)",
        colorWarningBg: "rgba(255, 229, 143, 0.18)",
      },
      Layout: {
        bodyBg: "rgba(255, 255, 255, 0.12)",
        footerBg: "rgba(255, 255, 255, 0.12)",
        headerBg: "rgba(255, 255, 255, 0.32)",
        headerColor: "rgba(0, 0, 0, 0.88)",
        siderBg: "rgba(255, 255, 255, 0.18)",
        triggerBg: "rgba(255, 255, 255, 0.28)",
        triggerColor: "rgba(0, 0, 0, 0.88)",
      },
      Menu: {
        activeBarBorderWidth: 0,
        groupTitleColor: "rgba(0, 0, 0, 0.55)",
        itemActiveBg: "rgba(255, 255, 255, 0.24)",
        itemBg: "transparent",
        itemColor: "rgba(0, 0, 0, 0.78)",
        itemHoverBg: "rgba(255, 255, 255, 0.28)",
        itemHoverColor: "rgba(0, 0, 0, 0.88)",
        itemSelectedBg: "rgba(255, 255, 255, 0.36)",
        itemSelectedColor: "rgba(0, 0, 0, 0.88)",
        subMenuItemBg: "transparent",
      },
      Progress: {
        circleTextColor: "rgba(0, 0, 0, 0.88)",
        defaultColor: "#1677ff",
        remainingColor: "rgba(255, 255, 255, 0.28)",
      },
    },
  },
  app: {
    className: styles.app,
  },
  card: {
    classNames: {
      root: styles.cardRoot,
    },
  },
  modal: {
    classNames: {
      container: styles.modalContainer,
    },
  },
  button: {
    classNames: ({ props }: { props: { color?: string } }) => ({
      root: [styles.buttonRoot, props.color === "default" ? styles.buttonRootDefaultColor : "", props.color === "danger" ? styles.buttonRootDangerColor : ""]
        .filter(Boolean)
        .join(" "),
    }),
  },
  dropdown: {
    classNames: {
      root: styles.dropdownRoot,
    },
  },
  select: {
    classNames: {
      root: [styles.glassBox, styles.notBackdropFilter].join(" "),
    },
  },
  input: {
    classNames: {
      root: [styles.glassBox, styles.notBackdropFilter].join(" "),
    },
  },
  inputNumber: {
    classNames: {
      root: [styles.glassBox, styles.notBackdropFilter].join(" "),
    },
  },
  switch: {
    classNames: {
      root: styles.switchRoot,
    },
  },
  radio: {
    classNames: {
      root: styles.radioButtonRoot,
    },
  },
  segmented: {
    className: styles.segmentedRoot,
  },
  progress: {
    classNames: {
      track: styles.glassBorder,
    },
    styles: {
      track: { height: 12 },
      rail: { height: 12 },
    },
  },
});
