import { useTranslation } from "@libs/i18n";
import { InputNumber } from "../Input";
import { FormItemField } from "./FormItemField";
import type { FormItemNumberProps } from "./types";

export const FormItemNumber = (props: FormItemNumberProps) => {
  const { t } = useTranslation();
  const { fieldProps = {}, placeholder, disabled, readOnly, min, max, precision, label, ...restProps } = props;
  const isReadOnly = Boolean(readOnly);

  return (
    <FormItemField label={label} {...restProps}>
      <InputNumber
        {...fieldProps}
        placeholder={placeholder ?? t("ui:form.placeholderInput", { label: String(label ?? "") })}
        disabled={Boolean(disabled || fieldProps.disabled)}
        readOnly={isReadOnly}
        min={min}
        max={max}
        precision={precision}
        style={{ width: "100%", ...fieldProps.style }}
      />
    </FormItemField>
  );
};
