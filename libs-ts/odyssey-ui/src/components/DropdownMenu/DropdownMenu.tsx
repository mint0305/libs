import { Menu as BaseMenu } from "@base-ui/react/menu";
import type { ComponentPropsWithoutRef } from "react";
import { OverlayLayerProvider, useOverlayLayerStyle } from "../../internal/overlay-layer";
import { useOdysseyPortalContainer } from "../../OdysseyProvider";
import { cx } from "../../utils";
import styles from "./DropdownMenu.module.css";

export type DropdownMenuProps = ComponentPropsWithoutRef<typeof BaseMenu.Root>;
export function DropdownMenu(props: DropdownMenuProps) {
  return (
    <OverlayLayerProvider layerRole="consumer">
      <BaseMenu.Root {...props} />
    </OverlayLayerProvider>
  );
}
export type DropdownMenuTriggerProps = ComponentPropsWithoutRef<typeof BaseMenu.Trigger>;
export function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <BaseMenu.Trigger data-od-slot="dropdown-menu-trigger" {...props} />;
}
export type DropdownMenuPortalProps = ComponentPropsWithoutRef<typeof BaseMenu.Portal>;
export function DropdownMenuPortal({ container, ...props }: DropdownMenuPortalProps) {
  const inherited = useOdysseyPortalContainer();
  return <BaseMenu.Portal container={container ?? inherited ?? undefined} {...props} />;
}
export type DropdownMenuPositionerProps = ComponentPropsWithoutRef<typeof BaseMenu.Positioner>;
export function DropdownMenuPositioner({ className, sideOffset = 8, style, ...props }: DropdownMenuPositionerProps) {
  return (
    <BaseMenu.Positioner
      data-od-slot="dropdown-menu-positioner"
      className={cx(styles.positioner, className)}
      sideOffset={sideOffset}
      style={useOverlayLayerStyle(style)}
      {...props}
    />
  );
}
export type DropdownMenuContentProps = ComponentPropsWithoutRef<typeof BaseMenu.Popup>;
export function DropdownMenuContent({ className, ...props }: DropdownMenuContentProps) {
  return <BaseMenu.Popup data-od-slot="dropdown-menu-content" data-od-portal="" className={cx(styles.content, className)} {...props} />;
}
export type DropdownMenuItemProps = ComponentPropsWithoutRef<typeof BaseMenu.Item>;
export function DropdownMenuItem({ className, ...props }: DropdownMenuItemProps) {
  return <BaseMenu.Item data-od-slot="dropdown-menu-item" className={cx(styles.item, className)} {...props} />;
}
export type DropdownMenuSeparatorProps = ComponentPropsWithoutRef<"hr">;
export function DropdownMenuSeparator({ className, ...props }: DropdownMenuSeparatorProps) {
  return <hr data-od-slot="dropdown-menu-separator" className={cx(styles.separator, className)} {...props} />;
}
export type DropdownMenuGroupProps = ComponentPropsWithoutRef<typeof BaseMenu.Group>;
export function DropdownMenuGroup(props: DropdownMenuGroupProps) {
  return <BaseMenu.Group data-od-slot="dropdown-menu-group" {...props} />;
}
export type DropdownMenuGroupLabelProps = ComponentPropsWithoutRef<typeof BaseMenu.GroupLabel>;
export function DropdownMenuGroupLabel({ className, ...props }: DropdownMenuGroupLabelProps) {
  return <BaseMenu.GroupLabel data-od-slot="dropdown-menu-group-label" className={cx(styles.groupLabel, className)} {...props} />;
}
export type DropdownMenuRadioGroupProps = ComponentPropsWithoutRef<typeof BaseMenu.RadioGroup>;
export function DropdownMenuRadioGroup(props: DropdownMenuRadioGroupProps) {
  return <BaseMenu.RadioGroup data-od-slot="dropdown-menu-radio-group" {...props} />;
}
export type DropdownMenuRadioItemProps = ComponentPropsWithoutRef<typeof BaseMenu.RadioItem>;
export function DropdownMenuRadioItem({ className, ...props }: DropdownMenuRadioItemProps) {
  return <BaseMenu.RadioItem data-od-slot="dropdown-menu-radio-item" className={cx(styles.item, className)} {...props} />;
}
export type DropdownMenuRadioItemIndicatorProps = ComponentPropsWithoutRef<typeof BaseMenu.RadioItemIndicator>;
export function DropdownMenuRadioItemIndicator({ children = "✓", className, ...props }: DropdownMenuRadioItemIndicatorProps) {
  return (
    <BaseMenu.RadioItemIndicator data-od-slot="dropdown-menu-radio-item-indicator" className={cx(styles.indicator, className)} {...props}>
      {children}
    </BaseMenu.RadioItemIndicator>
  );
}
