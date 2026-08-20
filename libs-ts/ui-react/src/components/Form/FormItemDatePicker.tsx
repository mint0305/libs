import { useTranslation } from "@libs/i18n";
import { DatePicker } from "../Input";
import { FormItem } from "./FormItemBase";
import type { FormItemDatePickerProps } from "./types";

export const FormItemDatePicker = (props: FormItemDatePickerProps) => {
  const { t } = useTranslation();
  const { fieldProps = {}, placeholder, disabled, format = "YYYY-MM-DD", label, readOnly, ...restProps } = props;

  return (
    <FormItem label={label} getValueFromEvent={(date) => (date ? (typeof date === "string" ? date : date.format(format)) : undefined)} {...restProps}>
      <DatePicker
        placeholder={placeholder ?? t("ui:form.placeholderSelect", { label: String(label ?? "") })}
        disabled={disabled}
        format={format}
        readOnly={Boolean(readOnly)}
        style={{ width: "100%", ...fieldProps.style }}
        {...fieldProps}
      />
    </FormItem>
  );
};
