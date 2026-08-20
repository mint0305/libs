import type { ModalProps as AntModalProps } from "antd";
import { createStyles } from "antd-style";
import { forwardRef, type ReactNode, type SyntheticEvent, useImperativeHandle } from "react";
import { ModalAdapter } from "../adapters/ModalAdapter";
import { useClosingSnapshot } from "../hooks";
import { useOverlayOpenState } from "../hooks/useOverlayOpenState";
import type { BaseComponentProps } from "../types";

const useStyles = createStyles(({ css }) => ({
  trigger: css`
    all: unset;
    cursor: pointer;
    display: inline-flex;
  `,
  closing: css`
    pointer-events: none;
  `,
}));

export interface ModalProps extends BaseComponentProps {
  /** 标题 */
  title?: ReactNode;
  /** 触发元素 */
  trigger?: ReactNode;
  /** 打开前的回调 */
  beforeOpen?: () => void | boolean | Promise<boolean | void>;
  /** 打开后的回调 */
  afterOpen?: () => void | Promise<void>;
  /** 点击取消按钮或关闭图标的回调 */
  onCancel?: () => void | boolean | Promise<boolean | void>;
  /** 点击确定按钮的回调 */
  onOk?: () => void | boolean | Promise<boolean | void>;
  /** 关闭前的回调 */
  beforeClose?: () => void | boolean | Promise<boolean | void>;
  /** 关闭后的回调 */
  afterClose?: () => void | boolean | Promise<void | boolean>;
  /** 打开状态改变后的回调 */
  afterOpenChange?: (open: boolean) => void;
  /** 打开状态改变时的回调 */
  onOpenChange?: (open: boolean) => void;
  /** 点击蒙层是否允许关闭 */
  maskClosable?: boolean;
  /** 底部内容 */
  footer?: ReactNode;
  /** 宽度 */
  width?: string | number;
  /** (受控) 是否显示 */
  open?: boolean;
  /** 是否显示右上角的关闭按钮 */
  closable?: boolean;
  /** 垂直居中展示 Modal */
  centered?: boolean;
  /** 确定按钮文字 */
  okText?: ReactNode;
  /** 取消按钮文字 */
  cancelText?: ReactNode;
  /** 确认按钮加载状态 */
  confirmLoading?: boolean;
  /** 销毁时是否卸载子组件 */
  destroyOnClose?: boolean;
  /** 弹出框的 z-index */
  zIndex?: number;
  /** 语义化结构样式 */
  styles?: AntModalProps["styles"];
}

export interface ModalRef {
  open: () => void;
  close: () => void;
}

export const Modal = forwardRef<ModalRef, ModalProps>((props, ref) => {
  const {
    trigger,
    beforeOpen,
    afterOpen,
    onOk,
    width = 800,
    maskClosable = false,
    beforeClose,
    afterClose,
    onCancel,
    onOpenChange,
    open: controlledOpen,
    afterOpenChange,
    title,
    footer,
    children,
    ...restProps
  } = props;
  const { open, handleOpen, handleClose } = useOverlayOpenState({
    open: controlledOpen,
    beforeOpen,
    beforeClose,
    onCancel,
    onOpenChange,
  });
  const { displayValue: snapshot, isClosing, completeCloseTransition } = useClosingSnapshot(open, { title, footer, children });
  const { styles, cx } = useStyles();

  const handleOk = async () => {
    try {
      if ((await onOk?.()) !== false) {
        await handleClose("ok");
      }
    } catch (error) {
      // 如果 onOk 返回错误，不关闭 Modal
      if (import.meta.env.DEV) {
        console.error("[Modal onOk error]:", error);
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

  const renderWithInteractionGuard = (node: ReactNode) => (
    <div onClickCapture={blockClosingInteraction} className={cx(isClosing && styles.closing)}>
      {node}
    </div>
  );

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
      <ModalAdapter
        width={width}
        closable={true}
        maskClosable={maskClosable}
        title={snapshot.title}
        footer={snapshot.footer}
        onOk={onOk ? handleOk : undefined}
        open={open}
        onClose={() => {
          void handleClose("cancel");
        }}
        modalRender={renderWithInteractionGuard}
        onAnimationEnd={(isOpen) => {
          if (isOpen) {
            afterOpen?.();
          } else {
            completeCloseTransition();
            afterClose?.();
          }
          afterOpenChange?.(isOpen);
        }}
        confirmLoading={restProps.confirmLoading}
      >
        {snapshot.children}
      </ModalAdapter>
    </>
  );
});

Modal.displayName = "Modal";
