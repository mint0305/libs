import { type TimePickerProps as AntdTimePickerProps, TimePicker as AntTimePicker, type GetProp } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useMemo } from "react";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

const DEFAULT_FORMAT = "HH:mm:ss";

export interface TimePickerProps extends BaseComponentProps {
  /** 当前选中的时间字符串 (HH:mm:ss) */
  value?: string | Dayjs;
  /** 状态改变的回调 (返回格式化后的字符串) */
  onChange?: (value: string) => void;
  /** 默认时间 */
  defaultValue?: string | Dayjs;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 时间展示格式，默认为 HH:mm:ss */
  format?: string;
  /** 提示占位内容 */
  placeholder?: string;
  /** 变体 */
  variant?: AntdTimePickerProps["variant"];
  /** 尺寸 */
  size?: AntdTimePickerProps["size"];
  /** 设置输入框为只读 */
  inputReadOnly?: boolean;
  /** 是否显示清除按钮 */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
  /** 面板是否开启 */
  open?: boolean;
  /** 展示的小时步长 */
  hourStep?: GetProp<AntdTimePickerProps, "hourStep">;
  /** 展示的分钟步长 */
  minuteStep?: GetProp<AntdTimePickerProps, "minuteStep">;
  /** 展示的秒数步长 */
  secondStep?: GetProp<AntdTimePickerProps, "secondStep">;
}

export const TimePicker = (props: TimePickerProps) => {
  const { readOnly = false, disabled, inputReadOnly, variant, style, onChange, value, format = DEFAULT_FORMAT, ...restProps } = props;

  const internalValue = useMemo(() => {
    if (!value) return undefined;
    const d = dayjs(value as unknown as string, format);
    return d.isValid() ? d : undefined;
  }, [value, format]);

  return (
    <AntTimePicker
      {...(restProps as Omit<AntdTimePickerProps, "ref">)}
      value={internalValue}
      onChange={(date) => {
        onChange?.(date ? date.format(format) : "");
      }}
      disabled={disabled || readOnly}
      inputReadOnly={readOnly || inputReadOnly}
      variant={readOnly ? "borderless" : variant}
      style={getReadOnlyStyle(readOnly, style)}
      format={format}
    />
  );
};
