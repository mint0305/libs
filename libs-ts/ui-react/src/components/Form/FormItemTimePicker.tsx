import { useTranslation } from "@libs/i18n";
import { TimePicker } from "../Input";
import { FormItem } from "./FormItemBase";
import type { FormItemTimePickerProps } from "./types";

export const FormItemTimePicker = (props: FormItemTimePickerProps) => {
  const { t } = useTranslation();
  const { fieldProps = {}, placeholder, disabled, readOnly, label, ...restProps } = props;
  const format = (fieldProps.format as string) ?? "HH:mm:ss";

  return (
    <FormItem label={label} getValueFromEvent={(date) => (date ? (typeof date === "string" ? date : date.format(format)) : undefined)} {...restProps}>
      <TimePicker
        placeholder={placeholder ?? t("ui:form.placeholderSelect", { label: String(label ?? "") })}
        disabled={disabled}
        readOnly={Boolean(readOnly)}
        style={{ width: "100%", ...fieldProps.style }}
        {...fieldProps}
        format={format}
      />
    </FormItem>
  );
};
