import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../../utils";
import styles from "./Tabs.module.css";

export type TabsProps = ComponentPropsWithoutRef<typeof BaseTabs.Root>;
export function Tabs({ className, ...props }: TabsProps) {
  return <BaseTabs.Root data-od-slot="tabs" className={cx(styles.root, className)} {...props} />;
}
export type TabsListProps = ComponentPropsWithoutRef<typeof BaseTabs.List>;
export function TabsList({ className, ...props }: TabsListProps) {
  return <BaseTabs.List data-od-slot="tabs-list" className={cx(styles.list, className)} {...props} />;
}
export type TabsTabProps = ComponentPropsWithoutRef<typeof BaseTabs.Tab>;
export function TabsTab({ className, ...props }: TabsTabProps) {
  return <BaseTabs.Tab data-od-slot="tabs-tab" className={cx(styles.tab, className)} {...props} />;
}
export type TabsIndicatorProps = ComponentPropsWithoutRef<typeof BaseTabs.Indicator>;
export function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
  return <BaseTabs.Indicator data-od-slot="tabs-indicator" className={cx(styles.indicator, className)} {...props} />;
}
export type TabsPanelProps = ComponentPropsWithoutRef<typeof BaseTabs.Panel>;
export function TabsPanel({ className, ...props }: TabsPanelProps) {
  return <BaseTabs.Panel data-od-slot="tabs-panel" className={cx(styles.panel, className)} {...props} />;
}
