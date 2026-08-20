import { Col as AntCol, Form as AntForm, Row as AntRow } from "antd";
import type { FormInstance } from "antd/es/form/Form";
import type { ReactNode } from "react";

export interface FormAdapterProps<T = Record<string, unknown>> {
  layout?: "horizontal" | "vertical" | "inline";
  labelCol?: { span: number };
  wrapperCol?: { span: number };
  children?: ReactNode;
  form?: FormInstance<T>;
  onFinish?: (values: T) => void;
  onValuesChange?: (changedValues: Partial<T>, allValues: T) => void;
  initialValues?: Partial<T>;
}

export const FormAdapter = <T extends Record<string, unknown> = Record<string, unknown>>({
  layout = "horizontal",
  labelCol,
  wrapperCol,
  children,
  form,
  onFinish,
  onValuesChange,
  initialValues,
}: FormAdapterProps<T>) => (
  <AntForm<T>
    layout={layout}
    labelCol={labelCol}
    wrapperCol={wrapperCol}
    form={form}
    onFinish={onFinish}
    onValuesChange={onValuesChange}
    initialValues={initialValues}
  >
    {children}
  </AntForm>
);

export interface FormItemAdapterProps {
  name?: string | number | (string | number)[];
  label?: ReactNode;
  children?: ReactNode;
  rules?: {
    required?: boolean;
    message?: string;
    pattern?: RegExp;
    min?: number;
    max?: number;
    validator?: (rule: unknown, value: unknown) => Promise<void>;
  }[];
  labelCol?: { span: number };
  wrapperCol?: { span: number };
  valuePropName?: string;
  shouldUpdate?: boolean | ((prevValues: unknown, nextValues: unknown) => boolean);
  dependencies?: (string | number)[];
  initialValue?: unknown;
}

export const FormItemAdapter = ({ labelCol, wrapperCol, ...rest }: FormItemAdapterProps) => (
  <AntForm.Item labelCol={labelCol} wrapperCol={wrapperCol} {...rest} />
);

export interface ColAdapterProps {
  span?: number;
  offset?: number;
  children?: ReactNode;
}

export const ColAdapter = ({ children, ...rest }: ColAdapterProps) => <AntCol {...rest}>{children}</AntCol>;

export interface RowAdapterProps {
  gutter?: number | [number, number];
  children?: ReactNode;
}

export const RowAdapter = ({ children, ...rest }: RowAdapterProps) => <AntRow {...rest}>{children}</AntRow>;
