import { type ComponentProps, type ReactNode, useMemo } from "react";
import { Modal, type ModalProps } from "../components/Modal";

export type WithModalProps<T> = {
  title?: ReactNode;
  extra?: ReactNode;
  trigger?: ReactNode;
  modalProps?: ModalProps;
} & T;

export const withModal = <T extends React.ElementType>(Component: T) => {
  const WrappedComponent = (props: WithModalProps<ComponentProps<T>>) => {
    const { title, extra, trigger, modalProps = {}, ...restProps } = props;

    const finalModalProps = useMemo(
      () => ({
        title,
        extra,
        trigger,
        closable: false,
        destroyOnHidden: true,
        maskClosable: false,
        ...modalProps,
      }),
      [title, extra, trigger, modalProps],
    );

    return (
      <Modal {...finalModalProps}>
        <Component {...(restProps as ComponentProps<T>)} />
      </Modal>
    );
  };

  const componentName =
    typeof Component === "string"
      ? Component
      : (Component as { displayName?: string; name?: string }).displayName || (Component as { displayName?: string; name?: string }).name || "Component";

  WrappedComponent.displayName = `withModal(${componentName})`;

  return WrappedComponent;
};
