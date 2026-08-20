import { createStyles } from "antd-style";
import type { ReactNode } from "react";
import { Flex } from "../Flex";
import { PageHeader } from "./PageHeader";

export type PageLayout = "default" | "narrow" | "medium" | "wide" | "full";

const useStyles = createStyles(({ css, token }) => ({
  container: css`
    max-width: 1280px;
    width: 1280px;
    min-width: 1280px;
    margin: 0 auto;
    padding: ${token.paddingXS}px;
    display: flex;
  `,
  stretch: css`
    max-width: 100%;
    width: 100%;
    padding: 0;
  `,
  fullHeight: css`
    height: 100%;
  `,
}));

const LAYOUT_CONTENT_WIDTH: Record<PageLayout, number | undefined> = {
  default: undefined,
  narrow: 720,
  medium: 960,
  wide: 1280,
  full: undefined,
};

interface PageContainerProps {
  /** 页面标题 */
  title?: string;
  /** 页面描述 */
  description?: string;
  /** 页面内容 */
  extra?: ReactNode;
  children: ReactNode;
  hideHeader?: true;
  layout?: PageLayout;
  fullHeight?: true;
}

/**
 * Analytics 页面容器组件
 * 统一封装分析页面的外层容器、页面头部和内容布局
 */
export const PageContainer = ({ hideHeader, fullHeight, layout, title, extra, description, children }: PageContainerProps) => {
  const { styles, cx } = useStyles();
  const contentWidth = LAYOUT_CONTENT_WIDTH[layout ?? "default"];

  return (
    <Flex orientation="vertical" className={cx(styles.container, layout && layout !== "default" && styles.stretch, fullHeight && styles.fullHeight)}>
      {!hideHeader && title && <PageHeader title={title} description={description} extra={extra} />}
      {contentWidth ? <div style={{ maxWidth: contentWidth, margin: "0 auto", width: "100%" }}>{children}</div> : children}
    </Flex>
  );
};
