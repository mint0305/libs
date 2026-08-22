import { forwardRef, type HTMLAttributes } from "react";
import type { OdysseySize } from "../../types";
import { cx } from "../../utils";
import styles from "./Spinner.module.css";

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: OdysseySize;
  label?: string;
}
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner({ className, label = "加载中", size = "md", ...props }, ref) {
  return (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      data-od-slot="spinner"
      data-size={size}
      className={cx(styles.spinner, styles[size], className)}
      {...props}
    />
  );
});
