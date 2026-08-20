import { theme } from "antd";
import { type ReactNode, useMemo } from "react";
import type { BaseComponentProps } from "../types";
import { Space } from "./Space";
import { Typography } from "./Typography";

export interface FilledTextProps extends BaseComponentProps {
  children: React.ReactNode;
  color?: string;
  fontSize?: number | string;
  fontWeight?: number | string;
  textAlign?: "left" | "center" | "right";
  icon?: React.ReactNode;
}

export const FilledText = (props: FilledTextProps) => {
  const { children, color, fontSize, fontWeight, textAlign, icon, className, style } = props;
  return (
    <Typography.Text
      className={className}
      style={{
        color,
        fontSize,
        fontWeight,
        textAlign,
        width: "100%",
        height: "100%",
        display: "inline-block",
        ...style,
      }}
    >
      <Space>
        {icon}
        {children}
      </Space>
    </Typography.Text>
  );
};

export type TextColor = "error" | "default" | "warning" | "success";

export interface TextProps extends BaseComponentProps {
  color?: TextColor;
  icon?: ReactNode;
  link?: boolean;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}

export const Text = ({ onClick, icon, color, children, link, className, style }: TextProps) => {
  const { token } = theme.useToken();

  const colorMap = useMemo(
    () =>
      new Map<TextProps["color"], string>([
        ["error", token.colorError],
        ["default", token.colorText],
        ["success", token.colorSuccess],
        ["warning", token.colorWarning],
      ]),
    [token.colorWarning, token.colorText, token.colorSuccess, token.colorError],
  );

  const C = link ? Typography.Link : Typography.Text;

  return (
    <C
      className={className}
      onClick={onClick}
      style={{
        color: colorMap.get(color),
        ...style,
      }}
    >
      <Space>
        {icon}
        {children}
      </Space>
    </C>
  );
};
