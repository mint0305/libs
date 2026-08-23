import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import type { ComponentPropsWithoutRef, HTMLAttributes, ReactNode } from "react";
import { OverlayLayerProvider, useOverlayLayerStyle } from "../../internal/overlay-layer";
import { useOdysseyPortalContainer } from "../../OdysseyProvider";
import { cx } from "../../utils";
import styles from "./AlertDialog.module.css";

export type AlertDialogProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Root>;
export function AlertDialog(props: AlertDialogProps) {
  return (
    <OverlayLayerProvider layerRole="container">
      <BaseAlertDialog.Root {...props} />
    </OverlayLayerProvider>
  );
}
export type AlertDialogTriggerProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Trigger>;
export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return <BaseAlertDialog.Trigger data-od-slot="alert-dialog-trigger" {...props} />;
}
export type AlertDialogPortalProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Portal>;
export function AlertDialogPortal({ container, ...props }: AlertDialogPortalProps) {
  const inherited = useOdysseyPortalContainer();
  return <BaseAlertDialog.Portal container={container ?? inherited ?? undefined} {...props} />;
}
export type AlertDialogBackdropProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Backdrop>;
export function AlertDialogBackdrop({ className, style, ...props }: AlertDialogBackdropProps) {
  return (
    <BaseAlertDialog.Backdrop
      data-od-slot="alert-dialog-backdrop"
      data-od-portal=""
      className={cx(styles.backdrop, className)}
      style={useOverlayLayerStyle(style)}
      {...props}
    />
  );
}
export type AlertDialogPopupProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Popup>;
export function AlertDialogPopup({ className, style, ...props }: AlertDialogPopupProps) {
  return (
    <BaseAlertDialog.Popup
      data-od-slot="alert-dialog-popup"
      data-od-portal=""
      className={cx(styles.popup, className)}
      style={useOverlayLayerStyle(style)}
      {...props}
    />
  );
}
export function AlertDialogContent({ children }: { children: ReactNode }) {
  return (
    <AlertDialogPortal>
      <AlertDialogBackdrop />
      <AlertDialogPopup>{children}</AlertDialogPopup>
    </AlertDialogPortal>
  );
}
export type AlertDialogTitleProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Title>;
export function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return <BaseAlertDialog.Title data-od-slot="alert-dialog-title" className={cx(styles.title, className)} {...props} />;
}
export type AlertDialogDescriptionProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Description>;
export function AlertDialogDescription({ className, ...props }: AlertDialogDescriptionProps) {
  return <BaseAlertDialog.Description data-od-slot="alert-dialog-description" className={cx(styles.description, className)} {...props} />;
}
export type AlertDialogCloseProps = ComponentPropsWithoutRef<typeof BaseAlertDialog.Close>;
export function AlertDialogClose(props: AlertDialogCloseProps) {
  return <BaseAlertDialog.Close data-od-slot="alert-dialog-close" {...props} />;
}
export function AlertDialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-od-slot="alert-dialog-footer" className={cx(styles.footer, className)} {...props} />;
}
