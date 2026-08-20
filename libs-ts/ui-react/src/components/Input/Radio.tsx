import { type RadioGroupProps as AntdRadioGroupProps, type RadioProps as AntdRadioProps, Radio as AntRadio } from "antd";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

export interface RadioProps extends BaseComponentProps {
  /** 是否选中 */
  checked?: boolean;
  /** 初始是否选中 */
  defaultChecked?: boolean;
  /** 变化时的回调 */
  onChange?: AntdRadioProps["onChange"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 (通过禁用实现) */
  readOnly?: boolean;
  /** 值 */
  value?: AntdRadioProps["value"];
}

export interface RadioGroupProps extends BaseComponentProps {
  /** 默认选中的选项 */
  defaultValue?: AntdRadioGroupProps["defaultValue"];
  /** (受控) 选中的选项 */
  value?: AntdRadioGroupProps["value"];
  /** 指定可选项 */
  options?: AntdRadioGroupProps["options"];
  /** 变化时的回调 */
  onChange?: AntdRadioGroupProps["onChange"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 (通过禁用实现) */
  readOnly?: boolean;
  /** 单选框组合的尺寸 */
  size?: AntdRadioGroupProps["size"];
  /** 组合类型 */
  optionType?: "default" | "button";
  /** 按钮风格 */
  buttonStyle?: "outline" | "solid";
}

const RadioBase = (props: RadioProps) => {
  const { readOnly = false, disabled, style, ...restProps } = props;

  return <AntRadio {...(restProps as AntdRadioProps)} disabled={Boolean(disabled || readOnly)} style={getReadOnlyStyle(readOnly, style)} />;
};

const Group = (props: RadioGroupProps) => {
  const { readOnly = false, disabled, style, ...restProps } = props;

  return <AntRadio.Group {...(restProps as AntdRadioGroupProps)} disabled={Boolean(disabled || readOnly)} style={getReadOnlyStyle(readOnly, style)} />;
};

export const Radio = Object.assign(RadioBase, {
  Button: AntRadio.Button,
  Group,
});
