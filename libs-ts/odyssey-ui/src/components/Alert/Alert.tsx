import { forwardRef, type HTMLAttributes } from "react";
import type { OdysseyFeedbackTone } from "../../types";
import { cx } from "../../utils";
import styles from "./Alert.module.css";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone?: OdysseyFeedbackTone;
}
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert({ className, tone = "neutral", ...props }, ref) {
  return <div ref={ref} role="alert" data-od-slot="alert" data-tone={tone} className={cx(styles.alert, className)} {...props} />;
});
function part(slot: string, partClass: string) {
  return forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AlertPart({ className, ...props }, ref) {
    return <div ref={ref} data-od-slot={slot} className={cx(partClass, className)} {...props} />;
  });
}
export const AlertTitle = part("alert-title", styles.title);
export const AlertDescription = part("alert-description", styles.description);
export const AlertAction = part("alert-action", styles.action);
