import AntButtonGroup from "antd/es/button/ButtonGroup";
import { memo } from "react";
import type { ButtonAdapterProps } from "../adapters";
import { ButtonAdapter } from "../adapters";

export type ButtonProps = ButtonAdapterProps;

type ButtonComponent = typeof ButtonAdapter & {
  Group: typeof AntButtonGroup;
};

/** 按钮 */
export const Button = ButtonAdapter as ButtonComponent;
Button.Group = AntButtonGroup;

/** 小尺寸按钮 */
export const SmallButton = memo((props: ButtonProps) => {
  return <ButtonAdapter {...props} size="small" />;
});

SmallButton.displayName = "SmallButton";

/** 链接按钮 */
export const LinkButton = memo((props: ButtonProps) => {
  return <SmallButton {...props} type="link" />;
});

LinkButton.displayName = "LinkButton";
