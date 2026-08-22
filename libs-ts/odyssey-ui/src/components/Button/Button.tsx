import { type ButtonHTMLAttributes, forwardRef } from "react";
import type { OdysseySize, OdysseyTone } from "../../types";
import { cx } from "../../utils";
import styles from "./Button.module.css";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual treatment. @defaultValue "outline" */
  variant?: "solid" | "outline" | "soft" | "ghost" | "link";
  /** Control size. @defaultValue "md" */
  size?: OdysseySize;
  /** Semantic color. @defaultValue "neutral" */
  tone?: OdysseyTone;
  /** Shows progress and prevents interaction. @defaultValue false */
  loading?: boolean;
  /** Expands to the available width. @defaultValue false */
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, className, disabled, fullWidth = false, loading = false, size = "md", tone = "neutral", variant = "outline", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      data-od-slot="button"
      data-size={size}
      data-tone={tone}
      data-variant={variant}
      className={cx(styles.control, styles.button, styles[size], styles[variant], styles[tone], fullWidth && styles.fullWidth, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
});
