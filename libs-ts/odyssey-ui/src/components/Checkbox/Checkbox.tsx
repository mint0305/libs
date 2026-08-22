import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { type ComponentPropsWithoutRef, type ComponentRef, type ForwardedRef, forwardRef, useRef } from "react";
import { useOutlineWave } from "../../internal/useOutlineWave";
import { cx } from "../../utils";
import styles from "./Checkbox.module.css";

export interface CheckboxProps extends ComponentPropsWithoutRef<typeof BaseCheckbox.Root> {
  disablePressFeedback?: boolean;
}
function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}
export const Checkbox = forwardRef<ComponentRef<typeof BaseCheckbox.Root>, CheckboxProps>(function Checkbox(
  { children, className, disabled = false, disablePressFeedback = false, ...props },
  ref,
) {
  const targetRef = useRef<ComponentRef<typeof BaseCheckbox.Root>>(null);
  const layerRef = useRef<HTMLSpanElement>(null);
  useOutlineWave({
    className: styles.outlineWave,
    disabled: disabled || disablePressFeedback,
    effectSlot: "checkbox-feedback-effect",
    layerRef,
    requireChecked: true,
    targetRef,
  });
  return (
    <BaseCheckbox.Root
      ref={(node) => {
        targetRef.current = node;
        setRef(ref, node);
      }}
      data-od-slot="checkbox"
      className={cx(styles.control, styles.checkbox, className)}
      disabled={disabled}
      {...props}
    >
      {children}
      <span ref={layerRef} data-od-slot="checkbox-outline-feedback" className={styles.outlineFeedbackLayer} aria-hidden="true" />
    </BaseCheckbox.Root>
  );
});
export type CheckboxIndicatorProps = ComponentPropsWithoutRef<typeof BaseCheckbox.Indicator>;
export function CheckboxIndicator({ children = "✓", className, ...props }: CheckboxIndicatorProps) {
  return (
    <BaseCheckbox.Indicator aria-hidden="true" data-od-slot="checkbox-indicator" className={cx(styles.indicator, className)} {...props}>
      {children}
    </BaseCheckbox.Indicator>
  );
}
