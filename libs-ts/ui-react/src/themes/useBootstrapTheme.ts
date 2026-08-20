import { createStyles } from "antd-style";
import type { ConfigProviderAdapterProps } from "../adapters/ConfigProviderAdapter";

export const useBootstrapStyles = createStyles(({ css, cssVar }) => ({
  boxBorder: css`
    border: ${cssVar.lineWidth} ${cssVar.lineType} color-mix(in srgb, ${cssVar.colorBorder} 80%, #000);
  `,
  alertRoot: css`
    color: ${cssVar.colorInfoText};
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.8);
  `,
  modalContainer: css`
    padding: 0;
    border-radius: ${cssVar.borderRadiusLG};
  `,
  modalHeader: css`
    border-bottom: ${cssVar.lineWidth} ${cssVar.lineType} ${cssVar.colorSplit};
    padding: ${cssVar.padding} ${cssVar.paddingLG};
  `,
  modalBody: css`
    padding: ${cssVar.padding} ${cssVar.paddingLG};
  `,
  modalFooter: css`
    border-top: ${cssVar.lineWidth} ${cssVar.lineType} ${cssVar.colorSplit};
    padding: ${cssVar.padding} ${cssVar.paddingLG};
    background-color: ${cssVar.colorBgContainerDisabled};
    box-shadow: inset 0 1px 0 ${cssVar.colorBgContainer};
  `,
  buttonRoot: css`
    background-image: linear-gradient(to bottom, transparent, rgba(0, 0, 0, 0.2));
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15);
    transition: none;
    border-color: rgba(0, 0, 0, 0.3);
    text-shadow: 0 -1px 0 rgba(0, 0, 0, 0.2);

    &:hover,
    &:active {
      background-image: linear-gradient(rgba(0, 0, 0, 0.15) 100%);
    }

    &:active {
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.15);
    }
  `,
  buttonColorDefault: css`
    text-shadow: none;
    color: ${cssVar.colorText};
    border-bottom-color: rgba(0, 0, 0, 0.5);
  `,
  popupBox: css`
    border-radius: ${cssVar.borderRadiusLG};
    background-color: ${cssVar.colorBgContainer};

    ul {
      padding-inline: 0;
    }
  `,
  dropdownItem: css`
    border-radius: 0;
    transition: none;
    padding-block: ${cssVar.paddingXXS};
    padding-inline: ${cssVar.padding};

    &:hover,
    &:active,
    &:focus {
      background-image: linear-gradient(to bottom, ${cssVar.colorPrimaryHover}, ${cssVar.colorPrimary});
      color: ${cssVar.colorTextLightSolid};
    }
  `,
  selectPopupRoot: css`
    padding-inline: 0;
  `,
  notificationRoot: css`
    &.ant-notification-notice,
    & .ant-notification-notice {
      border: ${cssVar.lineWidth} ${cssVar.lineType} color-mix(in srgb, ${cssVar.colorBorder} 80%, #000);
      border-radius: ${cssVar.borderRadiusLG};
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 2px 4px rgba(0, 0, 0, 0.16);
    }
  `,
  switchRoot: css`
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.4);
  `,
  progressTrack: css`
    background-image: linear-gradient(to bottom, ${cssVar.colorPrimaryHover}, ${cssVar.colorPrimary});
    border-radius: ${cssVar.borderRadiusSM};
  `,
  progressRail: css`
    border-radius: ${cssVar.borderRadiusSM};
  `,
}));

export const bootstrapThemeConfig = (_dark: boolean, styles: Record<string, string>): Partial<ConfigProviderAdapterProps> => ({
  theme: {
    token: {
      borderRadius: 4,
      borderRadiusLG: 6,
      colorInfo: "#3a87ad",
    },
    components: {
      Tooltip: {
        fontSize: 12,
      },
      Checkbox: {
        colorBorder: "#666",
        borderRadius: 2,
        algorithm: true,
      },
      Radio: {
        colorBorder: "#666",
        borderRadius: 2,
        algorithm: true,
      },
      Notification: {
        colorSuccessBg: "#dff0d8",
        colorErrorBg: "#f2dede",
        colorInfoBg: "#d9edf7",
        colorWarningBg: "#fcf8e3",
      },
      Layout: {
        bodyBg: "#f8f9fa",
        footerBg: "#f8f9fa",
        headerBg: "#ffffff",
        headerColor: "#212529",
        siderBg: "#ffffff",
        triggerBg: "#e9ecef",
        triggerColor: "#212529",
      },
      Menu: {
        activeBarBorderWidth: 0,
        itemBg: "transparent",
        subMenuItemBg: "transparent",
      },
      Progress: {
        circleTextColor: "#212529",
        defaultColor: "#337ab7",
        remainingColor: "#f5f5f5",
      },
    },
  },
  modal: {
    classNames: {
      container: [styles.boxBorder, styles.modalContainer].join(" "),
      header: styles.modalHeader,
      body: styles.modalBody,
      footer: styles.modalFooter,
    },
  },
  button: {
    classNames: ({ props }: { props: { color?: string } }) => ({
      root: [styles.buttonRoot, props.color === "default" ? styles.buttonColorDefault : ""].filter(Boolean).join(" "),
    }),
  },
  alert: {
    className: styles.alertRoot,
  },
  dropdown: {
    classNames: {
      root: [styles.boxBorder, styles.popupBox].join(" "),
      item: styles.dropdownItem,
    },
  },
  select: {
    classNames: {
      root: styles.boxBorder,
    },
  },
  switch: {
    classNames: {
      root: styles.switchRoot,
    },
  },
  progress: {
    classNames: {
      track: styles.progressTrack,
      rail: styles.progressRail,
    },
    styles: {
      rail: { height: 20 },
      track: { height: 20 },
    },
  },
});
