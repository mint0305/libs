import { Form as AntForm } from "antd";
import type { FormInstance } from "antd/es/form/Form";

export interface FormInstanceAdaptor<T = Record<string, unknown>> {
  resetFields: () => void;
  validateFields: () => Promise<T>;
  setFieldsValue: (values: Partial<T>) => void;
  getFieldsValue: () => T;
}

export const useFormAdapter = <T extends Record<string, unknown> = Record<string, unknown>>(form?: FormInstanceAdaptor<T>) => {
  const [antFormInstance] = AntForm.useForm<T>(form as unknown as FormInstance<T> | undefined);
  return [antFormInstance as unknown as FormInstanceAdaptor<T>];
};
