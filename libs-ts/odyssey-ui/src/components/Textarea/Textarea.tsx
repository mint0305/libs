import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cx } from "../../utils";
import styles from "./Textarea.module.css";

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} data-od-slot="textarea" className={cx(styles.field, className)} rows={4} {...props} />;
});
