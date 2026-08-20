import { type InputProps as AntdInputProps, Input as AntInput } from "antd";
import type { TextAreaProps as AntdTextAreaProps } from "antd/es/input";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

export interface InputProps extends BaseComponentProps {
  /** 输入框内容 */
  value?: AntdInputProps["value"];
  /** 输入框默认内容 */
  defaultValue?: AntdInputProps["defaultValue"];
  /** 输入框内容变化时的回调 */
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** 按下回车键时的回调 */
  onPressEnter?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  /** 失去焦点时的回调 */
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  /** 获取焦点时的回调 */
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  /** 提示占位内容 */
  placeholder?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 最大长度 */
  maxLength?: number;
  /** 是否显示字数 */
  showCount?: boolean | { formatter: (info: { value: string; count: number; maxLength?: number }) => React.ReactNode };
  /** 前缀 */
  prefix?: React.ReactNode;
  /** 后缀 */
  suffix?: React.ReactNode;
  /** 前置标签 */
  addonBefore?: React.ReactNode;
  /** 后置标签 */
  addonAfter?: React.ReactNode;
  /** 是否显示清除按钮 */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
  /** 变体 */
  variant?: "outlined" | "borderless" | "filled" | "underlined";
  /** 自动完成 */
  autoComplete?: string;
  /** 原生 type 属性 */
  type?: string;
  /** 尺寸 */
  size?: AntdInputProps["size"];
}

export interface TextAreaProps extends BaseComponentProps {
  /** 输入框内容 */
  value?: AntdTextAreaProps["value"];
  /** 输入框默认内容 */
  defaultValue?: AntdTextAreaProps["defaultValue"];
  /** 输入框内容变化时的回调 */
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  /** 按下回车键时的回调 */
  onPressEnter?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  /** 失去焦点时的回调 */
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  /** 获取焦点时的回调 */
  onFocus?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  /** 提示占位内容 */
  placeholder?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 最大长度 */
  maxLength?: number;
  /** 是否显示字数 */
  showCount?: boolean | { formatter: (info: { value: string; count: number; maxLength?: number }) => React.ReactNode };
  /** 是否显示清除按钮 */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
  /** 变体 */
  variant?: "outlined" | "borderless" | "filled" | "underlined";
  /** 自适应内容高度 */
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  /** 行数 */
  rows?: number;
}

export interface SearchProps extends InputProps {
  /** 搜索时的回调 */
  onSearch?: (
    value: string,
    event?: React.ChangeEvent<HTMLInputElement> | React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLInputElement>,
    info?: { source?: "clear" | "input" },
  ) => void;
  /** 加载状态 */
  loading?: boolean;
  /** 是否显示确认按钮 */
  enterButton?: React.ReactNode;
}

const InputBase = (props: InputProps) => {
  const { readOnly = false, allowClear, variant, style, ...restProps } = props;

  return (
    <AntInput
      {...restProps}
      readOnly={readOnly}
      allowClear={readOnly ? false : allowClear}
      variant={readOnly ? "borderless" : (variant ?? "outlined")}
      style={getReadOnlyStyle(readOnly, style)}
    />
  );
};

const TextArea = (props: TextAreaProps) => {
  const { readOnly = false, variant, style, ...restProps } = props;

  return <AntInput.TextArea {...restProps} readOnly={readOnly} variant={readOnly ? "borderless" : variant} style={getReadOnlyStyle(readOnly, style)} />;
};

const Password = (props: InputProps) => {
  const { readOnly = false, variant, style, ...restProps } = props;

  return (
    <AntInput.Password
      {...restProps}
      readOnly={readOnly}
      variant={readOnly ? "borderless" : (variant ?? "outlined")}
      style={getReadOnlyStyle(readOnly, style)}
    />
  );
};

const Search = (props: SearchProps) => {
  const { readOnly = false, variant, style, ...restProps } = props;

  return (
    <AntInput.Search {...restProps} readOnly={readOnly} variant={readOnly ? "borderless" : (variant ?? "outlined")} style={getReadOnlyStyle(readOnly, style)} />
  );
};

export const Input = Object.assign(InputBase, {
  TextArea,
  Password,
  Search,
});
