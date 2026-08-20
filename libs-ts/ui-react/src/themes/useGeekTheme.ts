import { createStyles } from "antd-style";
import type { ConfigProviderAdapterProps } from "../adapters/ConfigProviderAdapter";

export const useGeekStyles = createStyles(({ css, cssVar }) => {
  const neonBorder = `${cssVar.lineWidth} solid ${cssVar.colorPrimary}`;
  const neonGlow = `0 0 3px ${cssVar.colorPrimary}, inset 0 0 10px ${cssVar.colorPrimary}`;

  return {
    app: css`
      text-shadow: 0 0 5px color-mix(in srgb, currentColor 50%, transparent);
    `,
    modalContainer: css`
      border: ${neonBorder};
      box-shadow: ${neonGlow};
    `,
    modalHeader: css`
      padding: ${cssVar.padding} ${cssVar.paddingLG};
      position: relative;

      &:after {
        content: "";
        position: absolute;
        inset-inline: 0;
        bottom: 0;
        height: ${cssVar.lineWidth};
        background: ${cssVar.colorPrimary};
        box-shadow: ${neonGlow};
      }
    `,
    modalBody: css`
      padding: ${cssVar.padding} ${cssVar.paddingLG};
    `,
    modalFooter: css`
      padding: ${cssVar.padding} ${cssVar.paddingLG};
    `,
    buttonRoot: css`
      box-shadow: ${neonGlow};
    `,
    buttonRootSolid: css`
      font-weight: bolder;
    `,
    buttonRootSolidDanger: css`
      box-shadow: 0 0 5px ${cssVar.colorError};
    `,
    tooltipRoot: css`
      padding: ${cssVar.padding};
    `,
    tooltipContainer: css`
      border: ${neonBorder};
      box-shadow: ${neonGlow};
    `,
    progressTrack: css`
      background-color: ${cssVar.colorPrimary};
    `,
  };
});

export const geekThemeConfig = (_dark: boolean, styles: Record<string, string>): Partial<ConfigProviderAdapterProps> => ({
  theme: {
    token: {
      borderRadius: 0,
      lineWidth: 2,
      colorPrimary: "#39ff14",
      colorTextBase: "#39ff14",
      colorInfo: "#39ff14",
      controlHeightSM: 26,
      controlHeight: 34,
    },
  },
  app: {
    className: styles.app,
  },
  modal: {
    classNames: {
      container: styles.modalContainer,
      header: styles.modalHeader,
      body: styles.modalBody,
      footer: styles.modalFooter,
    },
  },
  button: {
    classNames: ({ props }: { props: { variant?: string; danger?: boolean } }) => ({
      root: [
        styles.buttonRoot,
        props.variant === "solid" ? styles.buttonRootSolid : "",
        props.variant === "solid" && props.danger ? styles.buttonRootSolidDanger : "",
      ]
        .filter(Boolean)
        .join(" "),
    }),
  },
  tooltip: {
    arrow: false,
    classNames: {
      root: styles.tooltipRoot,
      container: styles.tooltipContainer,
    },
  },
  progress: {
    classNames: {
      track: styles.progressTrack,
    },
  },
});
