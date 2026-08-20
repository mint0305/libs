import { Checkbox as AntCheckbox, type CheckboxProps as AntdCheckboxProps } from "antd";
import type { CheckboxGroupProps as AntdCheckboxGroupProps } from "antd/es/checkbox";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

export interface CheckboxProps extends BaseComponentProps {
  /** 是否选中 */
  checked?: boolean;
  /** 初始是否选中 */
  defaultChecked?: boolean;
  /** 变化时的回调 */
  onChange?: AntdCheckboxProps["onChange"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 (通过禁用实现) */
  readOnly?: boolean;
  /** 设置不确定状态 */
  indeterminate?: boolean;
  /** 值 */
  value?: AntdCheckboxProps["value"];
}

export interface CheckboxGroupProps extends BaseComponentProps {
  /** 默认选中的选项 */
  defaultValue?: AntdCheckboxGroupProps["defaultValue"];
  /** (受控) 选中的选项 */
  value?: AntdCheckboxGroupProps["value"];
  /** 指定可选项 */
  options?: AntdCheckboxGroupProps["options"];
  /** 变化时的回调 */
  onChange?: AntdCheckboxGroupProps["onChange"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 (通过禁用实现) */
  readOnly?: boolean;
}

const CheckboxBase = (props: CheckboxProps) => {
  const { readOnly = false, disabled, style, ...restProps } = props;

  return <AntCheckbox {...(restProps as AntdCheckboxProps)} disabled={Boolean(disabled || readOnly)} style={getReadOnlyStyle(readOnly, style)} />;
};

const Group = (props: CheckboxGroupProps) => {
  const { readOnly = false, disabled, style, ...restProps } = props;

  return <AntCheckbox.Group {...(restProps as AntdCheckboxGroupProps)} disabled={Boolean(disabled || readOnly)} style={getReadOnlyStyle(readOnly, style)} />;
};

export const Checkbox = Object.assign(CheckboxBase, {
  Group,
});
