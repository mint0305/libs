import type { AnyObject } from "@libs/utilities";
import { Col } from "antd";
import { Fragment, useMemo } from "react";
import { Input } from "../Input";
import { FormItem } from "./FormItemBase";
import type { FormItemFieldProps } from "./types";

export const FormItemField = <T extends AnyObject = AnyObject>(props: FormItemFieldProps<T>) => {
  const { children, valueType, fieldProps = {}, placeholder, disabled, readOnly = false, colSpan, labelColSpan, hidden, label, ...restProps } = props;

  const inputComponent = useMemo(() => {
    if (children) return children;
    if (hidden) return <Input type="hidden" />;

    const defaultPlaceholder = placeholder ?? `请输入${String(label ?? "")}`;

    switch (valueType) {
      case "textarea":
      case "textArea":
        return <Input.TextArea placeholder={defaultPlaceholder} disabled={disabled} readOnly={readOnly} {...fieldProps} />;
      case "password":
        return <Input.Password placeholder={defaultPlaceholder} disabled={disabled} readOnly={readOnly} {...fieldProps} />;
      case "number":
        return <Input type="number" placeholder={defaultPlaceholder} disabled={disabled} readOnly={readOnly} {...fieldProps} />;
      default:
        return <Input placeholder={defaultPlaceholder} disabled={disabled} readOnly={readOnly} {...fieldProps} />;
    }
  }, [children, disabled, fieldProps, hidden, label, placeholder, readOnly, valueType]);

  const ColWrapper = colSpan ? Col : Fragment;
  const colWrapperProps = colSpan ? { span: colSpan } : {};

  return (
    <ColWrapper {...colWrapperProps}>
      <FormItem labelColSpan={labelColSpan} hidden={hidden} label={label} {...restProps}>
        {inputComponent}
      </FormItem>
    </ColWrapper>
  );
};
