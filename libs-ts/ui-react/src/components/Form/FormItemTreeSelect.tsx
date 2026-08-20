import { useTranslation } from "@libs/i18n";
import { TreeSelect } from "../Input";
import { FormItemField } from "./FormItemField";
import type { FormItemTreeSelectProps } from "./types";

export const FormItemTreeSelect = (props: FormItemTreeSelectProps) => {
  const { t } = useTranslation();
  const {
    fieldProps = {},
    placeholder,
    disabled,
    readOnly,
    allowClear = true,
    multiple,
    treeCheckable,
    showSearch,
    treeDefaultExpandAll,
    treeData,
    label,
    ...restProps
  } = props;

  return (
    <FormItemField label={label} {...restProps}>
      <TreeSelect
        placeholder={placeholder ?? t("ui:form.placeholderSelect", { label: String(label ?? "") })}
        disabled={disabled}
        readOnly={Boolean(readOnly)}
        allowClear={allowClear}
        multiple={multiple}
        treeCheckable={treeCheckable}
        showSearch={showSearch}
        treeDefaultExpandAll={treeDefaultExpandAll}
        treeData={treeData}
        style={{ width: "100%", ...fieldProps.style }}
        {...fieldProps}
      />
    </FormItemField>
  );
};
