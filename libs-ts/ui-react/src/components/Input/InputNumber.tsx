import { type InputNumberProps as AntdInputNumberProps, InputNumber as AntInputNumber } from "antd";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

export interface InputNumberProps extends BaseComponentProps {
  /** 当前选中的值 */
  value?: AntdInputNumberProps["value"];
  /** 默认选中的值 */
  defaultValue?: AntdInputNumberProps["defaultValue"];
  /** 变化时的回调 */
  onChange?: AntdInputNumberProps["onChange"];
  /** 最小值 */
  min?: AntdInputNumberProps["min"];
  /** 最大值 */
  max?: AntdInputNumberProps["max"];
  /** 步长 */
  step?: AntdInputNumberProps["step"];
  /** 数值精度 */
  precision?: number;
  /** 提示占位内容 */
  placeholder?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 变体 */
  variant?: "outlined" | "borderless" | "filled" | "underlined";
  /** 尺寸 */
  size?: AntdInputNumberProps["size"];
  /** 控件的前缀图标 */
  prefix?: React.ReactNode;
  /** 控件的后缀图标 */
  suffix?: React.ReactNode;
  /** 前置标签 */
  addonBefore?: React.ReactNode;
  /** 后置标签 */
  addonAfter?: React.ReactNode;
  /** 格式化数字 */
  formatter?: AntdInputNumberProps["formatter"];
  /** 指定从 formatter 里转换回数字的方式 */
  parser?: AntdInputNumberProps["parser"];
  /** 控制按钮 */
  controls?: AntdInputNumberProps["controls"];
}

export const InputNumber = (props: InputNumberProps) => {
  const { readOnly = false, style, ...restProps } = props;

  return <AntInputNumber {...(restProps as AntdInputNumberProps)} readOnly={readOnly} style={getReadOnlyStyle(readOnly, style)} />;
};
