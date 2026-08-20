import type { AnyObject } from "@libs/utilities";
import { useCallback, useEffect, useRef } from "react";
import type { FormInstanceAdaptor } from "../adapters/hooks/useFormAdapter";
import { Form, type FormProps } from "./Form";
import { Modal, type ModalProps } from "./Modal";

export interface ModalFormProps<T extends AnyObject = AnyObject>
  extends Omit<FormProps<T>, "onFinish" | "title">,
    Pick<ModalProps, "open" | "title" | "trigger"> {
  onFinish?: (values: T) => void | boolean | AnyObject | Promise<boolean | AnyObject | void>;
  beforeOpen?: (form: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  afterOpen?: (form: FormInstanceAdaptor<T>) => void | Promise<void>;
  beforeClose?: (form: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  afterClose?: (form: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  onCancel?: (form: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  modalProps?: Omit<ModalProps, "open" | "title" | "trigger" | "children">;
}

export const ModalForm = <T extends AnyObject = AnyObject>(props: ModalFormProps<T>) => {
  const {
    onCancel,
    beforeOpen,
    afterOpen,
    beforeClose,
    afterClose,
    trigger,
    title,
    open,
    onFinish,
    form,
    initialValues,
    children,
    modalProps,
    ...restFormProps
  } = props;

  const [formInstance] = Form.useForm(form);
  const previousControlledOpenRef = useRef(open);

  const applyInitialValues = useCallback(() => {
    if (initialValues) {
      formInstance.setFieldsValue(initialValues as unknown as Partial<T>);
      return;
    }
    formInstance.resetFields();
  }, [formInstance, initialValues]);

  useEffect(() => {
    if (open === true && previousControlledOpenRef.current !== true) {
      applyInitialValues();
    }
    previousControlledOpenRef.current = open;
  }, [open, applyInitialValues]);

  const handleFinish = async () => {
    try {
      const values = await formInstance.validateFields();
      const result = await onFinish?.(values);
      if (result !== false) {
        onCancel?.(formInstance);
      }
      return result !== false;
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("[ModalForm onFinish error]:", error);
      }
      return false;
    }
  };

  return (
    <Modal
      trigger={trigger}
      title={title}
      open={open}
      beforeOpen={async () => {
        applyInitialValues();
        const result = await beforeOpen?.(formInstance);
        return result;
      }}
      afterOpen={() => afterOpen?.(formInstance)}
      beforeClose={() => beforeClose?.(formInstance)}
      onCancel={() => onCancel?.(formInstance)}
      afterClose={async () => {
        formInstance.resetFields();
        await afterClose?.(formInstance);
      }}
      onOk={() => handleFinish()}
      {...modalProps}
    >
      <Form form={formInstance} {...restFormProps}>
        {children}
      </Form>
    </Modal>
  );
};

ModalForm.displayName = "ModalForm";
