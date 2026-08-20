import type { AnyObject } from "@libs/utilities";
import type { Col } from "antd";
import type { Fragment } from "react/jsx-runtime";
import { columnToSpanMap } from "./constants";
import {
  FormItemCheckbox,
  FormItemDatePicker,
  FormItemDateRangePicker,
  FormItemDateTimePicker,
  FormItemNumber,
  FormItemPassword,
  FormItemRadio,
  FormItemSelect,
  FormItemSwitch,
  FormItemText,
  FormItemTextArea,
  FormItemTimePicker,
  FormItemTreeSelect,
} from "./FormItem";
import type {
  FormItemCheckboxGroupProps,
  FormItemCheckboxProps,
  FormItemDatePickerProps,
  FormItemDateRangePickerProps,
  FormItemDateTimePickerProps,
  FormItemNumberProps,
  FormItemPasswordProps,
  FormItemRadioProps,
  FormItemSelectProps,
  FormItemSwitchProps,
  FormItemTextAreaProps,
  FormItemTextProps,
  FormItemTimePickerProps,
  FormItemTreeSelectProps,
  FormSchemaFieldProps,
} from "./types";

export const renderSchemaField = (field: FormSchemaFieldProps<AnyObject>) => {
  const fieldType = field.type ?? field.valueType ?? "text";
  const { fieldProps = {}, options, showSearch, mode, ...base } = field;

  switch (fieldType) {
    case "select":
      return (
        <FormItemSelect
          {...(base as FormItemSelectProps)}
          options={options}
          showSearch={showSearch}
          mode={mode}
          fieldProps={fieldProps as FormItemSelectProps["fieldProps"]}
        />
      );
    case "textarea":
    case "textArea":
      return <FormItemTextArea {...(base as FormItemTextAreaProps)} fieldProps={fieldProps as FormItemTextAreaProps["fieldProps"]} />;
    case "number":
      return <FormItemNumber {...(base as FormItemNumberProps)} fieldProps={fieldProps as FormItemNumberProps["fieldProps"]} />;
    case "date":
      return <FormItemDatePicker {...(base as FormItemDatePickerProps)} fieldProps={fieldProps as FormItemDatePickerProps["fieldProps"]} />;
    case "dateRange":
      return <FormItemDateRangePicker {...(base as FormItemDateRangePickerProps)} fieldProps={fieldProps as FormItemDateRangePickerProps["fieldProps"]} />;
    case "dateTime":
      return <FormItemDateTimePicker {...(base as FormItemDateTimePickerProps)} fieldProps={fieldProps as FormItemDateTimePickerProps["fieldProps"]} />;
    case "time":
      return <FormItemTimePicker {...(base as FormItemTimePickerProps)} fieldProps={fieldProps as FormItemTimePickerProps["fieldProps"]} />;
    case "checkbox":
      return <FormItemCheckbox {...(base as FormItemCheckboxProps)} fieldProps={fieldProps as FormItemCheckboxProps["fieldProps"]} />;
    case "checkboxGroup":
      return (
        <FormItemCheckbox.Group
          {...(base as FormItemCheckboxGroupProps)}
          options={options}
          fieldProps={fieldProps as FormItemCheckboxGroupProps["fieldProps"]}
        />
      );
    case "radio":
    case "radioGroup":
      return <FormItemRadio {...(base as FormItemRadioProps)} options={options} fieldProps={fieldProps as FormItemRadioProps["fieldProps"]} />;
    case "switch":
      return <FormItemSwitch {...(base as FormItemSwitchProps)} fieldProps={fieldProps as FormItemSwitchProps["fieldProps"]} />;
    case "treeSelect":
      return <FormItemTreeSelect {...(base as FormItemTreeSelectProps)} fieldProps={fieldProps as FormItemTreeSelectProps["fieldProps"]} />;
    case "password":
      return <FormItemPassword {...(base as FormItemPasswordProps)} fieldProps={fieldProps as FormItemPasswordProps["fieldProps"]} />;
    case "text":
    default:
      return <FormItemText {...(base as FormItemTextProps)} fieldProps={fieldProps as FormItemTextProps["fieldProps"]} />;
  }
};

export const buildSchemaFields = ({
  schemaFields,
  layout,
  columns,
  ColWrapper,
  readOnly,
}: {
  schemaFields?: FormSchemaFieldProps<AnyObject>[];
  layout: "horizontal" | "vertical" | "inline";
  columns?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  ColWrapper: typeof Col | typeof Fragment;
  readOnly?: boolean;
}) =>
  schemaFields?.map((item) => {
    const rawKey = Array.isArray(item.name) ? item.name.join(".") : item.name;
    const key = rawKey == null ? undefined : String(rawKey);
    const fieldColSpan = item.colSpan;
    const colProps = layout === "horizontal" && (fieldColSpan || columns) ? { span: fieldColSpan ?? columnToSpanMap.get(columns ?? 1) ?? 24 } : {};

    const { readOnly: itemReadOnly, fieldProps = {}, rules = [], ...restFieldProps } = item;
    const finalReadOnly = readOnly || itemReadOnly;
    const finalRules = item.required ? [...rules, { required: true, message: `请输入${String(item.label ?? "")}` }] : rules;
    const finalFieldProps = finalReadOnly ? { ...fieldProps, placeholder: undefined } : fieldProps;

    const renderField = {
      ...restFieldProps,
      readOnly: finalReadOnly,
      rules: finalRules,
      fieldProps: finalFieldProps,
    } as FormSchemaFieldProps<AnyObject>;

    return (
      <ColWrapper key={key} {...colProps}>
        {renderSchemaField(renderField)}
      </ColWrapper>
    );
  });
