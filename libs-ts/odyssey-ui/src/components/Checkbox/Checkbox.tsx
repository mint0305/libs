import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../../utils";
import styles from "./Checkbox.module.css";

export type CheckboxProps = ComponentPropsWithoutRef<typeof BaseCheckbox.Root>;
export function Checkbox({ className, ...props }: CheckboxProps) {
  return <BaseCheckbox.Root data-od-slot="checkbox" className={cx(styles.control, styles.checkbox, className)} {...props} />;
}
export type CheckboxIndicatorProps = ComponentPropsWithoutRef<typeof BaseCheckbox.Indicator>;
export function CheckboxIndicator({ children = "✓", className, ...props }: CheckboxIndicatorProps) {
  return (
    <BaseCheckbox.Indicator aria-hidden="true" data-od-slot="checkbox-indicator" className={cx(styles.indicator, className)} {...props}>
      {children}
    </BaseCheckbox.Indicator>
  );
}
