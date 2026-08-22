import { forwardRef, type HTMLAttributes } from "react";
import type { OdysseyFeedbackTone } from "../../types";
import { cx } from "../../utils";
import styles from "./Badge.module.css";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: OdysseyFeedbackTone;
}
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({ className, tone = "neutral", ...props }, ref) {
  return <span ref={ref} data-od-slot="badge" data-tone={tone} className={cx(styles.badge, className)} {...props} />;
});
