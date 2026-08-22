import { type HTMLAttributes, type LabelHTMLAttributes, useMemo } from "react";
import { cx } from "../../utils";
import styles from "./Field.module.css";

export function FieldSet({ className, ...props }: React.FieldsetHTMLAttributes<HTMLFieldSetElement>) {
  return <fieldset data-od-slot="field-set" className={cx(styles.set, className)} {...props} />;
}
export interface FieldLegendProps extends React.HTMLAttributes<HTMLLegendElement> {
  variant?: "legend" | "label";
}
export function FieldLegend({ className, variant = "legend", ...props }: FieldLegendProps) {
  return <legend data-od-slot="field-legend" data-variant={variant} className={cx(styles.legend, className)} {...props} />;
}
export function FieldGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-od-slot="field-group" className={cx(styles.group, className)} {...props} />;
}
export interface FieldProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal" | "responsive";
  invalid?: boolean;
}
export function Field({ className, invalid, orientation = "vertical", ...props }: FieldProps) {
  return <div data-od-slot="field" data-invalid={invalid || undefined} data-orientation={orientation} className={cx(styles.field, className)} {...props} />;
}
export function FieldLabel({ className, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  // biome-ignore lint/a11y/noLabelWithoutControl: The consumer associates this composable label using htmlFor or nested content.
  return <label data-od-slot="field-label" className={cx(styles.label, className)} {...props} />;
}
export function FieldContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div data-od-slot="field-content" className={cx(styles.content, className)} {...props} />;
}
export function FieldDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p data-od-slot="field-description" className={cx(styles.description, className)} {...props} />;
}
export interface FieldErrorProps extends HTMLAttributes<HTMLDivElement> {
  errors?: Array<{ message?: string } | undefined>;
}
export function FieldError({ children, className, errors, ...props }: FieldErrorProps) {
  const content = useMemo(() => {
    if (children) return children;
    const messages = [...new Set(errors?.map((error) => error?.message).filter(Boolean) as string[])];
    if (messages.length === 0) return null;
    if (messages.length === 1) return messages[0];
    return (
      <ul>
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    );
  }, [children, errors]);
  if (!content) return null;
  return (
    <div role="alert" data-od-slot="field-error" className={cx(styles.error, className)} {...props}>
      {content}
    </div>
  );
}
