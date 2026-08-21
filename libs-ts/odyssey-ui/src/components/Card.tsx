import { forwardRef, type HTMLAttributes } from "react";
import { cx } from "../utils";
import styles from "./core.module.css";

export type CardProps = HTMLAttributes<HTMLDivElement>;
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ className, ...props }, ref) {
  return <div ref={ref} data-od-slot="card" className={cx(styles.card, className)} {...props} />;
});
