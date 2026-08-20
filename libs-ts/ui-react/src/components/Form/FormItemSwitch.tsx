import { Switch } from "../Input";
import { FormItemField } from "./FormItemField";
import type { FormItemSwitchProps } from "./types";

export const FormItemSwitch = (props: FormItemSwitchProps) => {
  const { fieldProps = {}, disabled, readOnly, checkedChildren, unCheckedChildren, valuePropName = "checked", label, ...restProps } = props;

  return (
    <FormItemField label={label} valuePropName={valuePropName} {...restProps}>
      <Switch disabled={disabled} readOnly={Boolean(readOnly)} checkedChildren={checkedChildren} unCheckedChildren={unCheckedChildren} {...fieldProps} />
    </FormItemField>
  );
};
