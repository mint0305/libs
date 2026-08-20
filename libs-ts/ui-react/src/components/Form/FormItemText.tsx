import { useTranslation } from "@libs/i18n";
import { Input } from "../Input";
import { FormItemField } from "./FormItemField";
import type { FormItemTextProps } from "./types";

export const FormItemText = (props: FormItemTextProps) => {
  const { t } = useTranslation();
  const { fieldProps = {}, placeholder, disabled, readOnly, label, allowClear, ...restProps } = props;
  const isReadOnly = Boolean(readOnly);

  return (
    <FormItemField label={label} {...restProps}>
      <Input
        {...fieldProps}
        variant={isReadOnly ? "borderless" : (fieldProps.variant ?? "outlined")}
        allowClear={isReadOnly ? false : (fieldProps.allowClear ?? allowClear)}
        readOnly={isReadOnly}
        placeholder={fieldProps.placeholder ?? placeholder ?? t("ui:form.placeholderInput", { label: String(label ?? "") })}
        disabled={Boolean(disabled || fieldProps.disabled)}
      />
    </FormItemField>
  );
};
