import type { CSSProperties, ReactNode } from "react";

export interface BaseComponentProps {
  /** 样式类名 */
  className?: string;
  /** 内联样式 */
  style?: CSSProperties;
  /** 子元素 */
  children?: ReactNode;
  /** E2E 测试标识 */
  "data-testid"?: string;
}

/** 获取只读样式 */
export const getReadOnlyStyle = (readOnly: boolean, style?: CSSProperties): CSSProperties | undefined => {
  if (!readOnly) return style;

  return {
    ...style,
    pointerEvents: "none",
    cursor: "default",
  };
};
