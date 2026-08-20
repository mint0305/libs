import { useTranslation } from "@libs/i18n";
import { DatePicker } from "../Input";
import { FormItem } from "./FormItemBase";
import type { FormItemDateRangePickerProps } from "./types";

export const FormItemDateRangePicker = (props: FormItemDateRangePickerProps) => {
  const { t } = useTranslation();
  const { fieldProps = {}, placeholder, disabled, format = "YYYY-MM-DD", label, readOnly, ...restProps } = props;
  const defaultPlaceholder: [string, string] = placeholder ?? [
    t("ui:form.placeholderStart", { label: String(label ?? "") }),
    t("ui:form.placeholderEnd", { label: String(label ?? "") }),
  ];

  return (
    <FormItem
      label={label}
      getValueFromEvent={(dates) => {
        if (!dates || !Array.isArray(dates)) return undefined;
        return [
          dates[0] ? (typeof dates[0] === "string" ? dates[0] : dates[0].format(format)) : "",
          dates[1] ? (typeof dates[1] === "string" ? dates[1] : dates[1].format(format)) : "",
        ];
      }}
      {...restProps}
    >
      <DatePicker.RangePicker
        placeholder={defaultPlaceholder}
        disabled={disabled}
        format={format}
        readOnly={Boolean(readOnly)}
        style={{ width: "100%", ...fieldProps.style }}
        {...fieldProps}
      />
    </FormItem>
  );
};
