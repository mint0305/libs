import { Select as BaseSelect } from "@base-ui/react/select";
import type { ComponentPropsWithoutRef } from "react";
import { OverlayLayerProvider, useOverlayLayerStyle } from "../../internal/overlay-layer";
import { useOdysseyPortalContainer } from "../../OdysseyProvider";
import { cx } from "../../utils";
import styles from "./Select.module.css";

export type SelectProps = ComponentPropsWithoutRef<typeof BaseSelect.Root>;
export function Select(props: SelectProps) {
  return (
    <OverlayLayerProvider layerRole="consumer">
      <BaseSelect.Root data-od-slot="select" {...props} />
    </OverlayLayerProvider>
  );
}
export type SelectTriggerProps = ComponentPropsWithoutRef<typeof BaseSelect.Trigger>;
export function SelectTrigger({ className, ...props }: SelectTriggerProps) {
  return <BaseSelect.Trigger data-od-slot="select-trigger" className={cx(styles.trigger, className)} {...props} />;
}
export type SelectValueProps = ComponentPropsWithoutRef<typeof BaseSelect.Value>;
export function SelectValue(props: SelectValueProps) {
  return <BaseSelect.Value data-od-slot="select-value" {...props} />;
}
export type SelectIconProps = ComponentPropsWithoutRef<typeof BaseSelect.Icon>;
export function SelectIcon({ children = "⌄", className, ...props }: SelectIconProps) {
  return (
    <BaseSelect.Icon data-od-slot="select-icon" className={cx(styles.icon, className)} {...props}>
      {children}
    </BaseSelect.Icon>
  );
}
export type SelectPortalProps = ComponentPropsWithoutRef<typeof BaseSelect.Portal>;
export function SelectPortal({ container, ...props }: SelectPortalProps) {
  const inherited = useOdysseyPortalContainer();
  return <BaseSelect.Portal container={container ?? inherited ?? undefined} {...props} />;
}
export type SelectPositionerProps = ComponentPropsWithoutRef<typeof BaseSelect.Positioner>;
export function SelectPositioner({ className, sideOffset = 6, style, ...props }: SelectPositionerProps) {
  return (
    <BaseSelect.Positioner
      data-od-slot="select-positioner"
      className={cx(styles.positioner, className)}
      sideOffset={sideOffset}
      style={useOverlayLayerStyle(style)}
      {...props}
    />
  );
}
export type SelectContentProps = ComponentPropsWithoutRef<typeof BaseSelect.Popup>;
export function SelectContent({ className, ...props }: SelectContentProps) {
  return <BaseSelect.Popup data-od-slot="select-content" data-od-portal="" className={cx(styles.popup, className)} {...props} />;
}
export type SelectListProps = ComponentPropsWithoutRef<typeof BaseSelect.List>;
export function SelectList(props: SelectListProps) {
  return <BaseSelect.List data-od-slot="select-list" {...props} />;
}
export type SelectItemProps = ComponentPropsWithoutRef<typeof BaseSelect.Item>;
export function SelectItem({ className, ...props }: SelectItemProps) {
  return <BaseSelect.Item data-od-slot="select-item" className={cx(styles.item, className)} {...props} />;
}
export type SelectItemIndicatorProps = ComponentPropsWithoutRef<typeof BaseSelect.ItemIndicator>;
export function SelectItemIndicator({ children = "✓", className, ...props }: SelectItemIndicatorProps) {
  return (
    <BaseSelect.ItemIndicator data-od-slot="select-item-indicator" className={cx(styles.check, className)} {...props}>
      {children}
    </BaseSelect.ItemIndicator>
  );
}
export type SelectItemTextProps = ComponentPropsWithoutRef<typeof BaseSelect.ItemText>;
export function SelectItemText(props: SelectItemTextProps) {
  return <BaseSelect.ItemText data-od-slot="select-item-text" {...props} />;
}
export type SelectGroupProps = ComponentPropsWithoutRef<typeof BaseSelect.Group>;
export function SelectGroup(props: SelectGroupProps) {
  return <BaseSelect.Group data-od-slot="select-group" {...props} />;
}
export type SelectGroupLabelProps = ComponentPropsWithoutRef<typeof BaseSelect.GroupLabel>;
export function SelectGroupLabel(props: SelectGroupLabelProps) {
  return <BaseSelect.GroupLabel data-od-slot="select-group-label" {...props} />;
}
