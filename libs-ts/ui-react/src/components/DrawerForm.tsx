import type { AnyObject } from "@libs/utilities";
import type { ReactNode } from "react";
import type { FormInstanceAdaptor } from "../adapters";
import { Drawer, type DrawerProps } from "./Drawer";
import { Form, type FormProps } from "./Form";

export interface DrawerFormRef {
  open: () => void;
  close: () => void;
}

export interface DrawerFormProps<T extends AnyObject = AnyObject>
  extends Omit<FormProps<T>, "onFinish" | "title">,
    Pick<DrawerProps, "loading" | "title" | "extra"> {
  trigger?: ReactNode;
  beforeOpen?: (form?: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  afterOpen?: (form?: FormInstanceAdaptor<T>) => void | Promise<void>;
  onCancel?: (form?: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  beforeClose?: (form?: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  afterClose?: (form?: FormInstanceAdaptor<T>) => void | boolean | Promise<boolean | void>;
  onFinish?: (values: T) => void | boolean | Promise<boolean | void>;
  drawerProps?: Omit<DrawerProps, "open" | "onClose">;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const DrawerForm = <T extends AnyObject = AnyObject>(props: DrawerFormProps<T>) => {
  const {
    afterClose,
    afterOpen,
    beforeOpen,
    beforeClose,
    extra,
    open,
    onCancel,
    onOpenChange,
    loading,
    title,
    onFinish,
    drawerProps = {},
    trigger,
    form,
    children,
    ...restFormProps
  } = props;

  const [formInstance] = Form.useForm<T>(form);

  const handleClose = async () => {
    const result = await beforeClose?.(formInstance);
    if (result === false) return false;
    formInstance.resetFields();
    return true;
  };

  const handleFinish = async () => {
    try {
      await formInstance.validateFields();
      const result = await onFinish?.(formInstance.getFieldsValue());
      if (result !== false) {
        return handleClose();
      }
      return false;
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error("[DrawerForm onFinish error]:", error);
      }
      return false;
    }
  };

  return (
    <Drawer
      loading={loading}
      title={title}
      maskClosable={false}
      trigger={trigger}
      extra={extra}
      open={open}
      beforeOpen={() => beforeOpen?.(formInstance)}
      afterOpen={() => afterOpen?.(formInstance)}
      onCancel={() => onCancel?.(formInstance)}
      onOpenChange={onOpenChange}
      {...drawerProps}
      beforeClose={handleClose}
      afterClose={() => afterClose?.(formInstance)}
      onOk={handleFinish}
    >
      <Form form={formInstance} {...restFormProps}>
        {children}
      </Form>
    </Drawer>
  );
};

DrawerForm.displayName = "DrawerForm";
