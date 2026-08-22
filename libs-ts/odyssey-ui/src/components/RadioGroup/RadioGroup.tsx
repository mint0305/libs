import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { type ComponentPropsWithoutRef, type ComponentRef, type ForwardedRef, forwardRef, useRef } from "react";
import { useOutlineWave } from "../../internal/useOutlineWave";
import { cx } from "../../utils";
import styles from "./RadioGroup.module.css";

export interface RadioGroupProps extends ComponentPropsWithoutRef<typeof BaseRadioGroup> {
  orientation?: "horizontal" | "vertical";
}
export function RadioGroup({ className, orientation = "vertical", ...props }: RadioGroupProps) {
  return <BaseRadioGroup data-od-slot="radio-group" data-orientation={orientation} className={cx(styles.group, className)} {...props} />;
}
export interface RadioGroupItemProps extends ComponentPropsWithoutRef<typeof Radio.Root> {
  disablePressFeedback?: boolean;
}
function setRef<T>(ref: ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}
export const RadioGroupItem = forwardRef<ComponentRef<typeof Radio.Root>, RadioGroupItemProps>(function RadioGroupItem(
  { children, className, disabled = false, disablePressFeedback = false, ...props },
  ref,
) {
  const targetRef = useRef<ComponentRef<typeof Radio.Root>>(null);
  const layerRef = useRef<HTMLSpanElement>(null);
  useOutlineWave({
    className: styles.outlineWave,
    disabled: disabled || disablePressFeedback,
    effectSlot: "radio-group-item-feedback-effect",
    layerRef,
    requireChecked: true,
    targetRef,
  });
  return (
    <Radio.Root
      ref={(node) => {
        targetRef.current = node;
        setRef(ref, node);
      }}
      data-od-slot="radio-group-item"
      className={cx(styles.control, className)}
      disabled={disabled}
      {...props}
    >
      {children}
      <span ref={layerRef} data-od-slot="radio-group-item-outline-feedback" className={styles.outlineFeedbackLayer} aria-hidden="true" />
    </Radio.Root>
  );
});
export type RadioGroupIndicatorProps = ComponentPropsWithoutRef<typeof Radio.Indicator>;
export function RadioGroupIndicator({ className, ...props }: RadioGroupIndicatorProps) {
  return <Radio.Indicator aria-hidden="true" data-od-slot="radio-group-indicator" className={cx(styles.indicator, className)} {...props} />;
}
