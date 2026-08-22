import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../../utils";
import styles from "./Switch.module.css";

export type SwitchProps = ComponentPropsWithoutRef<typeof BaseSwitch.Root>;
export function Switch({ className, ...props }: SwitchProps) {
  return <BaseSwitch.Root data-od-slot="switch" className={cx(styles.switch, className)} {...props} />;
}
export type SwitchThumbProps = ComponentPropsWithoutRef<typeof BaseSwitch.Thumb>;
export function SwitchThumb({ className, ...props }: SwitchThumbProps) {
  return <BaseSwitch.Thumb data-od-slot="switch-thumb" className={cx(styles.thumb, className)} {...props} />;
}
