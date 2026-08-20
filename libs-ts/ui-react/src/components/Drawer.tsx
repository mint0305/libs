import { useTranslation } from "@libs/i18n";
import { createStyles } from "antd-style";
import { type CSSProperties, forwardRef, type ReactNode, type SyntheticEvent, useImperativeHandle } from "react";
import { DrawerAdapter } from "../adapters/DrawerAdapter";
import { useClosingSnapshot } from "../hooks/useClosingSnapshot";
import { useOverlayOpenState } from "../hooks/useOverlayOpenState";
import type { BaseComponentProps } from "../types";
import { Button } from "./Button";
import { Space } from "./Space";

const useStyles = createStyles(({ css }) => ({
  trigger: css`
    cursor: pointer;
    display: inline-flex;
  `,
  closing: css`
    pointer-events: none;
  `,
}));

export interface DrawerProps extends BaseComponentProps {
  /** 标题 */
  title?: ReactNode;
  /** 加载状态 */
  loading?: boolean;
  /** 触发元素 */
  trigger?: ReactNode;
  /** 打开前的回调 */
  beforeOpen?: () => void | boolean | Promise<boolean | void>;
  /** 打开后的回调 */
  afterOpen?: () => void | Promise<void>;
  /** 点击确认按钮的回调 */
  onOk?: () => void | boolean | Promise<boolean | void>;
  /** 点击取消按钮或关闭图标的回调 */
  onCancel?: () => void | boolean | Promise<boolean | void>;
  /** 关闭前的回调 */
  beforeClose?: () => void | boolean | Promise<boolean | void>;
  /** 关闭后的回调 */
  afterClose?: () => void | boolean | Promise<void | boolean>;
  /** 点击蒙层是否允许关闭 */
  maskClosable?: boolean;
  /** 尺寸 */
  size?: number | "large" | "default";
  /** 右上角额外区域 */
  extra?: ReactNode;
  /** (受控) 是否显示 */
  open?: boolean;
  /** 打开状态改变时的回调 */
  onOpenChange?: (open: boolean) => void;
  /** 宽度 */
  width?: number | string;
  /** 抽屉的方向 */
  placement?: "top" | "right" | "bottom" | "left";
  /** Drawer body 内联样式 */
  bodyStyle?: CSSProperties;
}

export interface DrawerRef {
  open: () => void;
  close: () => void;
}

export const Drawer = forwardRef<DrawerRef, DrawerProps>((props, ref) => {
  const { t } = useTranslation();
  const {
    beforeOpen,
    afterOpen,
    onOpenChange,
    onCancel,
    beforeClose,
    afterClose,
    maskClosable = false,
    trigger,
    size = 1280,
    onOk,
    title,
    children,
    extra,
    placement,
    bodyStyle,
    style,
    className,
    open: controlledOpen,
  } = props;
  const { open, handleOpen, handleClose } = useOverlayOpenState({
    open: controlledOpen,
    beforeOpen,
    beforeClose,
    onCancel,
    onOpenChange,
  });
  const { displayValue: snapshot, isClosing, completeCloseTransition } = useClosingSnapshot(open, { title, extra, children });
  const { styles, cx } = useStyles();

  const handleOk = async () => {
    try {
      const result = await onOk?.();
      if (result !== false) {
        await handleClose("ok");
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("[Drawer onOk error]:", error);
      }
    }
  };

  useImperativeHandle(ref, () => ({
    open: handleOpen,
    close: () => {
      void handleClose("programmatic");
    },
  }));

  const blockClosingInteraction = (event: SyntheticEvent) => {
    if (!isClosing) return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <>
      {trigger && (
        <span
          onClick={() => {
            void handleOpen();
          }}
          className={styles.trigger}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              void handleOpen();
            }
          }}
        >
          {trigger}
        </span>
      )}
      <DrawerAdapter
        title={snapshot.title}
        width={size}
        maskClosable={maskClosable}
        open={open}
        placement={placement}
        bodyStyle={bodyStyle}
        style={style}
        className={className}
        onClose={() => {
          void handleClose("cancel");
        }}
        onAnimationEnd={(nextOpen) => {
          if (nextOpen) {
            afterOpen?.();
          } else {
            completeCloseTransition();
            afterClose?.();
          }
        }}
        extra={
          <Space onClickCapture={blockClosingInteraction} className={cx(isClosing && styles.closing)}>
            {snapshot.extra}
            {onOk && (
              <Button type="primary" onClick={handleOk}>
                {t("ui:drawer.confirm")}
              </Button>
            )}
          </Space>
        }
      >
        <div onClickCapture={blockClosingInteraction} className={cx(isClosing && styles.closing)}>
          {snapshot.children}
        </div>
      </DrawerAdapter>
    </>
  );
});

Drawer.displayName = "Drawer";
