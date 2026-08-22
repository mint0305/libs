import { Slider as BaseSlider } from "@base-ui/react/slider";
import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../../utils";
import styles from "./Slider.module.css";

export type SliderProps = ComponentPropsWithoutRef<typeof BaseSlider.Root>;
export function Slider({ className, ...props }: SliderProps) {
  return <BaseSlider.Root data-od-slot="slider" className={cx(styles.root, className)} {...props} />;
}
export type SliderLabelProps = ComponentPropsWithoutRef<typeof BaseSlider.Label>;
export function SliderLabel({ className, ...props }: SliderLabelProps) {
  return <BaseSlider.Label data-od-slot="slider-label" className={cx(styles.label, className)} {...props} />;
}
export type SliderValueProps = ComponentPropsWithoutRef<typeof BaseSlider.Value>;
export function SliderValue({ className, ...props }: SliderValueProps) {
  return <BaseSlider.Value data-od-slot="slider-value" className={cx(styles.value, className)} {...props} />;
}
export type SliderControlProps = ComponentPropsWithoutRef<typeof BaseSlider.Control>;
export function SliderControl({ className, ...props }: SliderControlProps) {
  return <BaseSlider.Control data-od-slot="slider-control" className={cx(styles.control, className)} {...props} />;
}
export type SliderTrackProps = ComponentPropsWithoutRef<typeof BaseSlider.Track>;
export function SliderTrack({ className, ...props }: SliderTrackProps) {
  return <BaseSlider.Track data-od-slot="slider-track" className={cx(styles.track, className)} {...props} />;
}
export type SliderIndicatorProps = ComponentPropsWithoutRef<typeof BaseSlider.Indicator>;
export function SliderIndicator({ className, ...props }: SliderIndicatorProps) {
  return <BaseSlider.Indicator data-od-slot="slider-indicator" className={cx(styles.indicator, className)} {...props} />;
}
export type SliderThumbProps = ComponentPropsWithoutRef<typeof BaseSlider.Thumb>;
export function SliderThumb({ className, ...props }: SliderThumbProps) {
  return <BaseSlider.Thumb data-od-slot="slider-thumb" className={cx(styles.thumb, className)} {...props} />;
}
