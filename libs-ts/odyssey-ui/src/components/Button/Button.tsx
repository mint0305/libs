import { type ButtonHTMLAttributes, type ForwardedRef, forwardRef, useRef } from "react";
import type { OdysseySize, OdysseyTone } from "../../types";
import { cx } from "../../utils";
import styles from "./Button.module.css";
import { usePressFeedback } from "./PressFeedback";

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
  /** Disables the interaction feedback selected by the active preset. @defaultValue false */
  disablePressFeedback?: boolean;
}

function setForwardedRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    children,
    className,
    disabled,
    disablePressFeedback = false,
    fullWidth = false,
    loading = false,
    size = "md",
    tone = "neutral",
    variant = "outline",
    ...props
  },
  ref,
) {
  const targetRef = useRef<HTMLButtonElement>(null);
  const outlineLayerRef = useRef<HTMLSpanElement>(null);
  const rippleLayerRef = useRef<HTMLSpanElement>(null);
  const interactionDisabled = Boolean(disabled || loading || disablePressFeedback || variant === "link");
  usePressFeedback({ disabled: interactionDisabled, outlineLayerRef, rippleLayerRef, targetRef });

  return (
    <button
      ref={(node) => {
        targetRef.current = node;
        setForwardedRef(ref, node);
      }}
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
      <span ref={outlineLayerRef} data-od-slot="button-outline-feedback" className={styles.outlineFeedbackLayer} aria-hidden="true" />
      <span ref={rippleLayerRef} data-od-slot="button-radial-feedback" className={styles.radialFeedbackLayer} aria-hidden="true" />
    </button>
  );
});
