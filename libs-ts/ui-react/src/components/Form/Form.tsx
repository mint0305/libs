import type { AnyObject } from "@libs/utilities";
import type { FormInstance } from "antd";
import { Form as AntForm, Col, Row } from "antd";
import { useMemo } from "react";
import { Fragment } from "react/jsx-runtime";
import { useFormAdapter } from "../../adapters/hooks/useFormAdapter";
import { FormItem } from "./FormItem";
import { buildSchemaFields } from "./schemaUtils";
import type { FormProps } from "./types";

export const Form = <T extends AnyObject = AnyObject>(props: React.PropsWithChildren<FormProps<T>>) => {
  const { layout = "horizontal", labelColSpan = 4, colSpan, rowWrapper, readOnly, fields: schemaFields, columns, children, form, ...restProps } = props;

  const labelCol = layout === "horizontal" && labelColSpan ? { span: labelColSpan } : undefined;
  const wrapperCol = layout === "horizontal" && colSpan ? { span: colSpan } : undefined;
  const RowWrapper = (layout === "horizontal" && columns) || rowWrapper ? Row : Fragment;
  const ColWrapper = layout === "horizontal" && columns ? Col : Fragment;

  const fields = useMemo(
    () =>
      buildSchemaFields({
        schemaFields,
        layout,
        columns,
        ColWrapper,
        readOnly,
      }),
    [schemaFields, layout, columns, ColWrapper, readOnly],
  );

  return (
    <AntForm<T> layout={layout} labelCol={labelCol} wrapperCol={wrapperCol} form={form as unknown as FormInstance<T>} {...restProps}>
      <RowWrapper>
        {fields}
        {children}
      </RowWrapper>
    </AntForm>
  );
};

Form.useForm = useFormAdapter;
Form.Item = FormItem;
