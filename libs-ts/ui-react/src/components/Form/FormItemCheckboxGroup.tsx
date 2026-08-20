import { Col } from "antd";
import { type CSSProperties, Fragment } from "react";
import { Checkbox } from "../Input";
import { FormItem } from "./FormItemBase";
import type { FormItemCheckboxGroupProps } from "./types";

export const FormItemCheckboxGroup = (props: FormItemCheckboxGroupProps) => {
  const { options = [], fieldProps = {}, colSpan, disabled, readOnly, layout, ...restProps } = props;

  const groupStyle: CSSProperties = layout === "vertical" ? { display: "flex", flexDirection: "column" } : {};
  const ColWrapper = colSpan ? Col : Fragment;
  const colWrapperProps = colSpan ? { span: colSpan } : {};

  return (
    <ColWrapper {...colWrapperProps}>
      <FormItem {...restProps}>
        <Checkbox.Group disabled={disabled} readOnly={Boolean(readOnly)} style={{ ...groupStyle, ...fieldProps.style }} {...fieldProps}>
          {options.map((option, index) => (
            <Checkbox key={String(option.value) || index} value={option.value} readOnly={Boolean(readOnly)}>
              {option.label}
            </Checkbox>
          ))}
        </Checkbox.Group>
      </FormItem>
    </ColWrapper>
  );
};
