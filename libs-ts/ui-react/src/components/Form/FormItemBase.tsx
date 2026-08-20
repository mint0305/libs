import { QuestionCircleOutlined } from "@ant-design/icons";
import type { AnyObject } from "@libs/utilities";
import { Form as AntdForm, Popover } from "antd";
import { useMemo } from "react";
import type { FormItemProps } from "./types";

export const FormItem = <T extends AnyObject = AnyObject>(props: FormItemProps<T>) => {
  const { tips, label, children, labelColSpan, colSpan, ...restProps } = props;

  const labelCol = labelColSpan ? { span: labelColSpan } : undefined;
  const wrapperCol = colSpan ? { span: colSpan } : undefined;

  const finalLabel = useMemo(() => {
    if (!tips) return label;
    return (
      <>
        {label}
        <Popover title={tips}>
          <QuestionCircleOutlined style={{ color: "#8c8c8c", cursor: "help" }} />
        </Popover>
      </>
    );
  }, [tips, label]);

  return (
    <AntdForm.Item label={finalLabel} labelCol={labelCol} wrapperCol={wrapperCol} {...restProps}>
      {children}
    </AntdForm.Item>
  );
};
