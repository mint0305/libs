import { useTranslation } from "@libs/i18n";
import { Select } from "../Input";
import { FormItemField } from "./FormItemField";
import type { FormItemSelectProps } from "./types";

export const FormItemSelect = (props: FormItemSelectProps) => {
  const { t } = useTranslation();
  const { options = [], fieldProps = {}, placeholder, disabled, readOnly, allowClear = true, mode, label, showSearch, ...restProps } = props;

  return (
    <FormItemField label={label} {...restProps}>
      <Select
        {...fieldProps}
        placeholder={placeholder ?? t("ui:form.placeholderSelect", { label: String(label ?? "") })}
        disabled={Boolean(disabled || fieldProps.disabled)}
        readOnly={Boolean(readOnly)}
        allowClear={allowClear}
        mode={mode}
        showSearch={showSearch}
      >
        {options.map((option, index) => (
          <Select.Option key={String(option.value) || index} value={option.value}>
            {option.label}
          </Select.Option>
        ))}
      </Select>
    </FormItemField>
  );
};
