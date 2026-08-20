import { useTranslation } from "@libs/i18n";
import { Input } from "../Input";
import { FormItemField } from "./FormItemField";
import type { FormItemPasswordProps } from "./types";

export const FormItemPassword = (props: FormItemPasswordProps) => {
  const { t } = useTranslation();
  const { fieldProps = {}, placeholder, disabled, readOnly, label, ...restProps } = props;
  const isReadOnly = Boolean(readOnly);

  return (
    <FormItemField label={label} {...restProps}>
      <Input.Password
        {...fieldProps}
        placeholder={fieldProps.placeholder ?? placeholder ?? t("ui:form.placeholderInput", { label: String(label ?? "") })}
        disabled={Boolean(disabled || fieldProps.disabled)}
        readOnly={isReadOnly}
      />
    </FormItemField>
  );
};
