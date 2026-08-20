import { Typography as AntTypography } from "antd";
import type { MouseEvent } from "react";
import type { BaseComponentProps } from "../types";

export interface TypographyTextAdapterProps extends BaseComponentProps {
  type?: "secondary" | "success" | "warning" | "danger";
  copyable?: boolean | { text?: string; onCopy?: () => void };
  ellipsis?: boolean;
  code?: boolean;
  mark?: boolean;
  keyboard?: boolean;
  underline?: boolean;
  delete?: boolean;
  disabled?: boolean;
  italic?: boolean;
  strong?: boolean;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  id?: string;
}

export const TypographyTextAdapter = ({
  type,
  copyable,
  ellipsis,
  code,
  mark,
  keyboard,
  underline,
  delete: del,
  disabled,
  italic,
  strong,
  onClick,
  id,
  className,
  style,
  children,
}: TypographyTextAdapterProps) => (
  <AntTypography.Text
    type={type}
    copyable={copyable}
    ellipsis={ellipsis}
    code={code}
    mark={mark}
    keyboard={keyboard}
    underline={underline}
    delete={del}
    disabled={disabled}
    italic={italic}
    strong={strong}
    onClick={onClick}
    id={id}
    className={className}
    style={style}
  >
    {children}
  </AntTypography.Text>
);

export interface TypographyTitleAdapterProps extends BaseComponentProps {
  level?: 1 | 2 | 3 | 4 | 5;
  type?: "secondary" | "success" | "warning" | "danger";
  copyable?: boolean | { text?: string; onCopy?: () => void };
  ellipsis?: boolean;
  disabled?: boolean;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  id?: string;
}

export const TypographyTitleAdapter = ({ level, type, copyable, ellipsis, disabled, onClick, id, className, style, children }: TypographyTitleAdapterProps) => (
  <AntTypography.Title
    level={level}
    type={type}
    copyable={copyable}
    ellipsis={ellipsis}
    disabled={disabled}
    onClick={onClick}
    id={id}
    className={className}
    style={style}
  >
    {children}
  </AntTypography.Title>
);

export interface TypographyParagraphAdapterProps extends BaseComponentProps {
  type?: "secondary" | "success" | "warning" | "danger";
  copyable?: boolean | { text?: string; onCopy?: () => void };
  ellipsis?: boolean;
  disabled?: boolean;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  id?: string;
}

export const TypographyParagraphAdapter = ({
  type,
  copyable,
  ellipsis,
  disabled,
  onClick,
  id,
  className,
  style,
  children,
}: TypographyParagraphAdapterProps) => (
  <AntTypography.Paragraph
    type={type}
    copyable={copyable}
    ellipsis={ellipsis}
    disabled={disabled}
    onClick={onClick}
    id={id}
    className={className}
    style={style}
  >
    {children}
  </AntTypography.Paragraph>
);

export interface TypographyLinkAdapterProps extends BaseComponentProps {
  href?: string;
  target?: string;
  disabled?: boolean;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  id?: string;
}

export const TypographyLinkAdapter = ({ href, target, disabled, onClick, id, className, style, children }: TypographyLinkAdapterProps) => (
  <AntTypography.Link href={href} target={target} disabled={disabled} onClick={onClick} id={id} className={className} style={style}>
    {children}
  </AntTypography.Link>
);
