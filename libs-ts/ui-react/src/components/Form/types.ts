import type { AnyObject } from "@libs/utilities";
import type { Form as AntForm } from "antd";
import type { TextAreaProps } from "antd/es/input";
import type { ComponentProps } from "react";
import type { FormInstanceAdaptor } from "../../adapters/hooks/useFormAdapter";
import type {
  CheckboxGroupProps,
  DatePickerProps,
  DateTimePickerProps,
  InputNumberProps,
  InputProps,
  RadioGroupProps,
  RangePickerProps,
  SelectProps,
  SwitchProps,
  TimePickerProps,
  TreeSelectProps,
} from "../Input";

type AntFormProps<T extends AnyObject = AnyObject> = ComponentProps<typeof AntForm<T>>;
type AntFormItemProps<T extends AnyObject = AnyObject> = ComponentProps<typeof AntForm.Item<T>>;

export type FormFieldType =
  | "select"
  | "text"
  | "textarea"
  | "textArea"
  | "number"
  | "date"
  | "dateRange"
  | "time"
  | "checkbox"
  | "checkboxGroup"
  | "radio"
  | "radioGroup"
  | "switch"
  | "treeSelect"
  | "dateTime"
  | "password"
  | "indexBorder";

export type FormProps<T extends AnyObject = AnyObject> = Omit<
  AntFormProps<T>,
  "labelCol" | "wrapperCol" | "children" | "layout" | "style" | "styles" | "fields" | "onValuesChange" | "onFinish" | "initialValues" | "form"
> & {
  children?: React.ReactNode;
  form?: FormInstanceAdaptor<T>;
  initialValues?: AntFormProps<T>["initialValues"];
  layout?: "horizontal" | "vertical" | "inline";
  readOnly?: boolean;
  labelColSpan?: number;
  fields?: FormSchemaFieldProps<AnyObject>[];
  colSpan?: number;
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  rowWrapper?: true;
  style?: React.CSSProperties;
  styles?: AntFormProps<T>["styles"];
  onValuesChange?: AntFormProps<T>["onValuesChange"];
  onFinish?: AntFormProps<T>["onFinish"];
  onReset?: () => void;
};

export type FormItemProps<T extends AnyObject = AnyObject> = Omit<AntFormItemProps<T>, "children"> & {
  tips?: string;
  readOnly?: boolean;
  colSpan?: number;
  children?: React.ReactNode;
  labelColSpan?: number;
};

export interface FormItemFieldProps<T extends AnyObject = AnyObject> extends FormItemProps<T> {
  valueType?: FormFieldType;
  fieldProps?: AnyObject;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  hidden?: boolean;
}

export type FormItemTextProps = Omit<FormItemFieldProps<AnyObject>, "children"> & {
  fieldProps?: InputProps;
};

export interface FormItemPasswordProps extends Omit<FormItemProps, "children"> {
  fieldProps?: InputProps;
  placeholder?: string;
  disabled?: boolean;
}

export interface FormItemNumberProps extends Omit<FormItemProps, "children"> {
  fieldProps?: InputNumberProps;
  placeholder?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  precision?: number;
}

export interface FormItemTextAreaProps extends Omit<FormItemProps, "children"> {
  fieldProps?: TextAreaProps;
  placeholder?: string;
  disabled?: boolean;
}

export type FormItemSelectProps = Omit<FormItemProps, "children"> & {
  options?: Array<{ label: string; value: unknown }>;
  fieldProps?: Omit<SelectProps, "showSearch">;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  mode?: "multiple" | "tags";
} & Pick<SelectProps, "showSearch">;

export interface FormItemTreeSelectProps extends Omit<FormItemProps, "children"> {
  fieldProps?: TreeSelectProps;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  multiple?: boolean;
  treeCheckable?: boolean;
  showSearch?: SelectProps["showSearch"];
  treeDefaultExpandAll?: boolean;
  treeData?: TreeSelectProps["treeData"];
}

export interface FormItemSwitchProps extends Omit<FormItemProps, "children"> {
  fieldProps?: SwitchProps;
  disabled?: boolean;
  checkedChildren?: React.ReactNode;
  unCheckedChildren?: React.ReactNode;
}

export interface FormItemTimePickerProps extends Omit<FormItemProps, "children"> {
  fieldProps?: TimePickerProps;
  placeholder?: string;
  disabled?: boolean;
}

export interface FormItemCheckboxGroupProps extends Omit<FormItemProps, "children"> {
  options?: Array<{ label: string; value: unknown }>;
  fieldProps?: CheckboxGroupProps;
  disabled?: boolean;
  layout?: "horizontal" | "vertical";
}

export interface FormItemCheckboxProps extends Omit<FormItemProps, "children"> {
  fieldProps?: { checked?: boolean };
  disabled?: boolean;
}

export interface FormItemRadioProps extends Omit<FormItemProps, "children"> {
  options?: Array<{ label: string; value: unknown }>;
  fieldProps?: RadioGroupProps;
  disabled?: boolean;
}

export interface FormItemDatePickerProps extends Omit<FormItemProps, "children"> {
  fieldProps?: DatePickerProps;
  placeholder?: string;
  disabled?: boolean;
  format?: string;
  showTime?: boolean;
}

export interface FormItemDateTimePickerProps extends Omit<FormItemProps, "children"> {
  fieldProps?: DateTimePickerProps;
  placeholder?: string;
  disabled?: boolean;
  format?: string;
}

export interface FormItemDateRangePickerProps extends Omit<FormItemFieldProps, "children" | "placeholder"> {
  fieldProps?: RangePickerProps;
  placeholder?: [string, string];
  disabled?: boolean;
  format?: string;
  showTime?: boolean;
}

export type FormSchemaFieldProps<T extends AnyObject = AnyObject> = FormItemProps<T> & {
  type?: FormFieldType;
  valueType?: FormFieldType;
  fieldProps?: AnyObject;
  placeholder?: string | [string, string];
  disabled?: boolean;
  allowClear?: boolean;
  options?: Array<{ label: string; value: unknown }>;
  mode?: "multiple" | "tags";
  showSearch?: SelectProps["showSearch"];
};
