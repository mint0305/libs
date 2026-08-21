import { Card as AntCard } from "antd";
import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export interface CardAdapterProps extends BaseComponentProps {
  title?: ReactNode;
  extra?: ReactNode;
  size?: "default" | "small";
  styles?: { header?: CSSProperties; body?: CSSProperties; extra?: CSSProperties };
  bordered?: boolean;
  hoverable?: boolean;
  loading?: boolean;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

export interface CardMetaAdapterProps {
  title?: ReactNode;
  description?: ReactNode;
  avatar?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const CardMetaAdapter = (props: CardMetaAdapterProps) => <AntCard.Meta {...props} />;

export const CardAdapter = Object.assign((props: CardAdapterProps) => <AntCard {...props} />, { Meta: CardMetaAdapter });
