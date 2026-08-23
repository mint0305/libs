import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import type { ComponentPropsWithoutRef, HTMLAttributes, ReactNode } from "react";
import { OverlayLayerProvider, useOverlayLayerStyle } from "../../internal/overlay-layer";
import { useOdysseyPortalContainer } from "../../OdysseyProvider";
import { cx } from "../../utils";
import styles from "./Drawer.module.css";

export type DrawerProps = ComponentPropsWithoutRef<typeof BaseDrawer.Root>;
export function Drawer({ swipeDirection = "right", ...props }: DrawerProps) {
  return (
    <OverlayLayerProvider layerRole="container">
      <BaseDrawer.Root {...props} swipeDirection={swipeDirection} />
    </OverlayLayerProvider>
  );
}
export type DrawerTriggerProps = ComponentPropsWithoutRef<typeof BaseDrawer.Trigger>;
export function DrawerTrigger(props: DrawerTriggerProps) {
  return <BaseDrawer.Trigger data-od-slot="drawer-trigger" {...props} />;
}
export type DrawerPortalProps = ComponentPropsWithoutRef<typeof BaseDrawer.Portal>;
export function DrawerPortal({ container, ...props }: DrawerPortalProps) {
  const inherited = useOdysseyPortalContainer();
  return <BaseDrawer.Portal container={container ?? inherited ?? undefined} {...props} />;
}
export type DrawerBackdropProps = ComponentPropsWithoutRef<typeof BaseDrawer.Backdrop>;
export function DrawerBackdrop({ className, style, ...props }: DrawerBackdropProps) {
  return (
    <BaseDrawer.Backdrop
      data-od-slot="drawer-backdrop"
      data-od-portal=""
      className={cx(styles.backdrop, className)}
      style={useOverlayLayerStyle(style)}
      {...props}
    />
  );
}
export type DrawerViewportProps = ComponentPropsWithoutRef<typeof BaseDrawer.Viewport>;
export function DrawerViewport({ className, style, ...props }: DrawerViewportProps) {
  return <BaseDrawer.Viewport data-od-slot="drawer-viewport" className={cx(styles.viewport, className)} style={useOverlayLayerStyle(style)} {...props} />;
}
export type DrawerPopupProps = ComponentPropsWithoutRef<typeof BaseDrawer.Popup>;
export function DrawerPopup({ className, ...props }: DrawerPopupProps) {
  return <BaseDrawer.Popup data-od-slot="drawer-popup" data-od-portal="" className={cx(styles.popup, className)} {...props} />;
}
export type DrawerTitleProps = ComponentPropsWithoutRef<typeof BaseDrawer.Title>;
export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return <BaseDrawer.Title data-od-slot="drawer-title" className={cx(styles.title, className)} {...props} />;
}
export type DrawerDescriptionProps = ComponentPropsWithoutRef<typeof BaseDrawer.Description>;
export function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return <BaseDrawer.Description data-od-slot="drawer-description" className={cx(styles.description, className)} {...props} />;
}
export type DrawerCloseProps = ComponentPropsWithoutRef<typeof BaseDrawer.Close>;
export function DrawerClose(props: DrawerCloseProps) {
  return <BaseDrawer.Close data-od-slot="drawer-close" {...props} />;
}
export function DrawerHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-od-slot="drawer-header" className={cx(styles.header, className)} {...props} />;
}
export function DrawerBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-od-slot="drawer-body" className={cx(styles.body, className)} {...props} />;
}
export function DrawerContent({ children }: { children: ReactNode }) {
  return (
    <DrawerPortal>
      <DrawerBackdrop />
      <DrawerViewport>
        <DrawerPopup>{children}</DrawerPopup>
      </DrawerViewport>
    </DrawerPortal>
  );
}
