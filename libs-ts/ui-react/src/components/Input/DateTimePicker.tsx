import { DatePicker as AntDatePicker, type DatePickerProps as AntdDatePickerProps } from "antd";
import type { RangePickerProps as AntdRangePickerProps } from "antd/es/date-picker";
import dayjs, { type Dayjs } from "dayjs";
import { useMemo } from "react";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

const DEFAULT_FORMAT = "YYYY-MM-DD HH:mm:ss";

export interface DateTimePickerProps extends BaseComponentProps {
  /** 当前选中的日期时间字符串 (YYYY-MM-DD HH:mm:ss) */
  value?: string | Dayjs;
  /** 状态改变的回调 (返回格式化后的字符串) */
  onChange?: (value: string) => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 设置日期格式，默认为 YYYY-MM-DD HH:mm:ss */
  format?: string;
  /** 是否展示时间 */
  showTime?: AntdDatePickerProps["showTime"];
  /** 提示占位内容 */
  placeholder?: string;
  /** 变体 */
  variant?: AntdDatePickerProps["variant"];
  /** 尺寸 */
  size?: AntdDatePickerProps["size"];
  /** 设置输入框为只读 */
  inputReadOnly?: boolean;
  /** 是否显示清除按钮 */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
}

export interface DateTimeRangePickerProps extends BaseComponentProps {
  /** 当前选中的时间范围 [开始时间, 结束时间] */
  value?: [string | Dayjs | undefined, string | Dayjs | undefined];
  /** 状态改变的回调 (返回格式化后的字符串数组) */
  onChange?: (values: [string, string]) => void;
  /** 是否禁用 */
  disabled?: [boolean, boolean] | boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 设置日期格式，默认为 YYYY-MM-DD HH:mm:ss */
  format?: string;
  /** 是否展示时间 */
  showTime?: AntdRangePickerProps["showTime"];
  /** 提示占位内容 */
  placeholder?: [string, string];
  /** 变体 */
  variant?: AntdRangePickerProps["variant"];
  /** 尺寸 */
  size?: AntdRangePickerProps["size"];
  /** 设置输入框为只读 */
  inputReadOnly?: boolean;
  /** 是否显示清除按钮 */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
}

const DateTimePickerBase = (props: DateTimePickerProps) => {
  const { readOnly = false, disabled, inputReadOnly, variant, style, onChange, showTime = true, value, format = DEFAULT_FORMAT, ...restProps } = props;

  const internalValue = useMemo(() => {
    if (!value) return undefined;
    const d = dayjs(value as unknown as string);
    return d.isValid() ? d : undefined;
  }, [value]);

  return (
    <AntDatePicker
      {...(restProps as AntdDatePickerProps)}
      value={internalValue}
      onChange={(date: Dayjs | Dayjs[] | null) => {
        const d = Array.isArray(date) ? date[0] : date;
        onChange?.(d ? d.format(format) : "");
      }}
      disabled={disabled || readOnly}
      inputReadOnly={readOnly || inputReadOnly}
      variant={readOnly ? "borderless" : variant}
      style={getReadOnlyStyle(readOnly, style)}
      format={format}
      showTime={showTime}
    />
  );
};

const RangePicker = (props: DateTimeRangePickerProps) => {
  const { readOnly = false, disabled, inputReadOnly, variant, style, onChange, showTime = true, value, format = DEFAULT_FORMAT, ...restProps } = props;

  const internalValue = useMemo(() => {
    if (!value || !Array.isArray(value)) return undefined;
    const [v0, v1] = value;
    const start = v0 ? dayjs(v0 as unknown as string) : undefined;
    const end = v1 ? dayjs(v1 as unknown as string) : undefined;
    return [start?.isValid() ? start : undefined, end?.isValid() ? end : undefined] as [Dayjs | undefined, Dayjs | undefined];
  }, [value]);

  return (
    <AntDatePicker.RangePicker
      {...(restProps as AntdRangePickerProps)}
      value={internalValue}
      onChange={(dates) => {
        if (dates && Array.isArray(dates)) {
          onChange?.([dates[0]?.format(format) ?? "", dates[1]?.format(format) ?? ""]);
        } else {
          onChange?.(["", ""]);
        }
      }}
      disabled={Array.isArray(disabled) ? [disabled[0] || readOnly, disabled[1] || readOnly] : Boolean(disabled || readOnly)}
      inputReadOnly={Boolean(readOnly || inputReadOnly)}
      variant={readOnly ? "borderless" : variant}
      style={getReadOnlyStyle(readOnly, style)}
      format={format}
      showTime={showTime}
    />
  );
};

export const DateTimePicker = Object.assign(DateTimePickerBase, {
  RangePicker,
});
