import { forwardRef } from "react";
import { Button, type ButtonProps } from "../Button/Button";
import styles from "./IconButton.module.css";

export interface IconButtonProps extends Omit<ButtonProps, "children"> {
  /** Accessible label describing the icon action. */
  "aria-label": string;
  children: React.ReactNode;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ className, ...props }, ref) {
  return <Button ref={ref} data-od-slot="icon-button" className={`${styles.iconButton} ${className ?? ""}`} {...props} />;
});
