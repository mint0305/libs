import { forwardRef, type InputHTMLAttributes } from "react";
import type { OdysseySize } from "../../types";
import { cx } from "../../utils";
import styles from "./Input.module.css";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: OdysseySize;
}
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ className, size = "md", ...props }, ref) {
  return <input ref={ref} data-od-slot="input" data-size={size} className={cx(styles.field, styles[size], className)} {...props} />;
});
