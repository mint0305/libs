import { Checkbox } from "../Input";
import { FormItem } from "./FormItemBase";
import { FormItemCheckboxGroup } from "./FormItemCheckboxGroup";
import type { FormItemCheckboxProps } from "./types";

const FormItemCheckboxComponent = (props: FormItemCheckboxProps) => {
  const { fieldProps = {}, disabled, readOnly, valuePropName = "checked", ...restProps } = props;

  return (
    <FormItem valuePropName={valuePropName} {...restProps}>
      <Checkbox disabled={disabled} readOnly={Boolean(readOnly)} {...fieldProps} />
    </FormItem>
  );
};

export const FormItemCheckbox = Object.assign(FormItemCheckboxComponent, {
  Group: FormItemCheckboxGroup,
}) as typeof FormItemCheckboxComponent & { Group: typeof FormItemCheckboxGroup };
