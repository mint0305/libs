import { type ComponentProps, type ReactNode, useMemo } from "react";
import { Drawer, type DrawerProps } from "../components/Drawer";

export type WithDrawerProps<T> = {
  title?: ReactNode;
  extra?: ReactNode;
  trigger?: ReactNode;
  drawerProps?: DrawerProps;
} & T;

export const withDrawer = <T extends React.ElementType>(Component: T) => {
  const WrappedComponent = (props: WithDrawerProps<ComponentProps<T>>) => {
    const { title, extra, trigger, drawerProps = {}, ...restProps } = props;

    const finalDrawerProps = useMemo(
      () => ({
        title,
        extra,
        trigger,
        closable: false,
        destroyOnHidden: true,
        maskClosable: false,
        ...drawerProps,
      }),
      [title, extra, trigger, drawerProps],
    );

    return (
      <Drawer {...finalDrawerProps}>
        <Component {...(restProps as ComponentProps<T>)} />
      </Drawer>
    );
  };

  const componentName =
    typeof Component === "string"
      ? Component
      : (Component as { displayName?: string; name?: string }).displayName || (Component as { displayName?: string; name?: string }).name || "Component";

  WrappedComponent.displayName = `withDrawer(${componentName})`;

  return WrappedComponent;
};
