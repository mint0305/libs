import { Radio } from "../Input";
import { FormItem } from "./FormItemBase";
import type { FormItemRadioProps } from "./types";

export const FormItemRadio = (props: FormItemRadioProps) => {
  const { options = [], fieldProps = {}, disabled, readOnly, ...restProps } = props;

  return (
    <FormItem {...restProps}>
      <Radio.Group disabled={disabled} readOnly={Boolean(readOnly)} {...fieldProps}>
        {options.map((option, index) => (
          <Radio key={String(option.value) || index} value={option.value} readOnly={Boolean(readOnly)}>
            {option.label}
          </Radio>
        ))}
      </Radio.Group>
    </FormItem>
  );
};
