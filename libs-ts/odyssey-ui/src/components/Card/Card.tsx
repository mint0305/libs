import { forwardRef, type HTMLAttributes } from "react";
import { cx } from "../../utils";
import styles from "./Card.module.css";

export type CardProps = HTMLAttributes<HTMLDivElement>;
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ className, ...props }, ref) {
  return <div ref={ref} data-od-slot="card" className={cx(styles.card, className)} {...props} />;
});

function cardPart(slot: string, className: string) {
  return forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardPart({ className: customClassName, ...props }, ref) {
    return <div ref={ref} data-od-slot={slot} className={cx(className, customClassName)} {...props} />;
  });
}

export const CardHeader = cardPart("card-header", styles.cardHeader);
export const CardTitle = cardPart("card-title", styles.cardTitle);
export const CardDescription = cardPart("card-description", styles.cardDescription);
export const CardAction = cardPart("card-action", styles.cardAction);
export const CardContent = cardPart("card-content", styles.cardContent);
export const CardFooter = cardPart("card-footer", styles.cardFooter);
