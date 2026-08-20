import { useTranslation } from "@libs/i18n";
import { DateTimePicker } from "../Input";
import { FormItem } from "./FormItemBase";
import type { FormItemDateTimePickerProps } from "./types";

export const FormItemDateTimePicker = (props: FormItemDateTimePickerProps) => {
  const { t } = useTranslation();
  const { fieldProps = {}, placeholder, disabled, format = "YYYY-MM-DD HH:mm:ss", label, readOnly, ...restProps } = props;

  return (
    <FormItem label={label} getValueFromEvent={(date) => (date ? (typeof date === "string" ? date : date.format(format)) : undefined)} {...restProps}>
      <DateTimePicker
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
