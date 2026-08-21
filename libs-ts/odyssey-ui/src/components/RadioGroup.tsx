import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../utils";
import styles from "./choice.module.css";

export interface RadioGroupProps extends ComponentPropsWithoutRef<typeof BaseRadioGroup> {
  orientation?: "horizontal" | "vertical";
}
export function RadioGroup({ className, orientation = "vertical", ...props }: RadioGroupProps) {
  return <BaseRadioGroup data-od-slot="radio-group" data-orientation={orientation} className={cx(styles.radioGroup, className)} {...props} />;
}
export type RadioGroupItemProps = ComponentPropsWithoutRef<typeof Radio.Root>;
export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  return <Radio.Root data-od-slot="radio-group-item" className={cx(styles.control, styles.radio, className)} {...props} />;
}
export type RadioGroupIndicatorProps = ComponentPropsWithoutRef<typeof Radio.Indicator>;
export function RadioGroupIndicator({ className, ...props }: RadioGroupIndicatorProps) {
  return <Radio.Indicator aria-hidden="true" data-od-slot="radio-group-indicator" className={cx(styles.indicator, className)} {...props} />;
}
