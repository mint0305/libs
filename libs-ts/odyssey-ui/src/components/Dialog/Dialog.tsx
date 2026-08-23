import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentPropsWithoutRef, HTMLAttributes } from "react";
import { OverlayLayerProvider, useOverlayLayerStyle } from "../../internal/overlay-layer";
import { useOdysseyPortalContainer } from "../../OdysseyProvider";
import { cx } from "../../utils";
import styles from "./Dialog.module.css";

export type DialogProps = ComponentPropsWithoutRef<typeof BaseDialog.Root>;
export function Dialog(props: DialogProps) {
  return (
    <OverlayLayerProvider layerRole="container">
      <BaseDialog.Root data-od-slot="dialog" {...props} />
    </OverlayLayerProvider>
  );
}
export type DialogTriggerProps = ComponentPropsWithoutRef<typeof BaseDialog.Trigger>;
export function DialogTrigger(props: DialogTriggerProps) {
  return <BaseDialog.Trigger data-od-slot="dialog-trigger" {...props} />;
}
export type DialogPortalProps = ComponentPropsWithoutRef<typeof BaseDialog.Portal>;
export function DialogPortal({ container, ...props }: DialogPortalProps) {
  const inheritedContainer = useOdysseyPortalContainer();
  return <BaseDialog.Portal container={container ?? inheritedContainer ?? undefined} {...props} />;
}
export type DialogOverlayProps = ComponentPropsWithoutRef<typeof BaseDialog.Backdrop>;
export function DialogOverlay({ className, style, ...props }: DialogOverlayProps) {
  return (
    <BaseDialog.Backdrop
      data-od-slot="dialog-overlay"
      data-od-portal=""
      className={cx(styles.backdrop, className)}
      style={useOverlayLayerStyle(style)}
      {...props}
    />
  );
}
export interface DialogContentProps extends ComponentPropsWithoutRef<typeof BaseDialog.Popup> {
  showOverlay?: boolean;
}
export function DialogContent({ children, className, showOverlay = true, style, ...props }: DialogContentProps) {
  return (
    <DialogPortal>
      {showOverlay && <DialogOverlay />}
      <BaseDialog.Popup
        data-od-slot="dialog-content"
        data-od-portal=""
        className={cx(styles.popup, styles.dialog, className)}
        style={useOverlayLayerStyle(style)}
        {...props}
      >
        {children}
      </BaseDialog.Popup>
    </DialogPortal>
  );
}
export type DialogCloseProps = ComponentPropsWithoutRef<typeof BaseDialog.Close>;
export function DialogClose(props: DialogCloseProps) {
  return <BaseDialog.Close data-od-slot="dialog-close" {...props} />;
}
export function DialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-od-slot="dialog-header" className={cx(styles.header, className)} {...props} />;
}
export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-od-slot="dialog-footer" className={cx(styles.actions, className)} {...props} />;
}
export type DialogTitleProps = ComponentPropsWithoutRef<typeof BaseDialog.Title>;
export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return <BaseDialog.Title data-od-slot="dialog-title" className={cx(styles.title, className)} {...props} />;
}
export type DialogDescriptionProps = ComponentPropsWithoutRef<typeof BaseDialog.Description>;
export function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return <BaseDialog.Description data-od-slot="dialog-description" className={cx(styles.description, className)} {...props} />;
}
