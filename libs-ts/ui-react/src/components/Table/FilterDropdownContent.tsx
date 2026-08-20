import { useTranslation } from "@libs/i18n";
import { Button, DatePicker, Input, InputNumber, Select, Space } from "antd";
import type { FilterDropdownProps } from "antd/es/table/interface";
import { createStyles } from "antd-style";
import type { Dayjs } from "dayjs";
import type { Key } from "react";
import { useState } from "react";
import type { FilterCondition, FilterOp, FilterType } from "./types";

const { RangePicker } = DatePicker;
type DateRangeValue = [Dayjs | null, Dayjs | null] | null;

const useStyles = createStyles(({ css, token }) => ({
  menu: css`
    padding: ${token.paddingXS}px;
  `,
  fullWidthSpacing: css`
    width: 100%;
    margin-bottom: ${token.marginXS}px;
  `,
  fullWidthInput: css`
    width: 100%;
  `,
  actions: css`
    width: 100%;
    justify-content: space-between;
  `,
}));

const OP_KEYS: Record<FilterOp, string> = {
  eq: "ui:filter.op.eq",
  ne: "ui:filter.op.ne",
  contains: "ui:filter.op.contains",
  between: "ui:filter.op.between",
  in: "ui:filter.op.in",
  ge: "ui:filter.op.ge",
  le: "ui:filter.op.le",
  isNull: "ui:filter.op.isNull",
  isNotNull: "ui:filter.op.isNotNull",
};

interface FilterDropdownContentProps {
  filterType: FilterType;
  ops: FilterOp[];
  filterProps: FilterDropdownProps;
}

export const FilterDropdownContent = ({ filterType, ops, filterProps }: FilterDropdownContentProps) => {
  const { t } = useTranslation();
  const { styles } = useStyles();
  const { confirm, clearFilters, setSelectedKeys } = filterProps;
  const [currentOp, setCurrentOp] = useState<FilterOp>(ops[0]);
  const [inputValue, setInputValue] = useState<string>("");
  const [startValue, setStartValue] = useState<string>("");
  const [endValue, setEndValue] = useState<string>("");
  const [dateRange, setDateRange] = useState<DateRangeValue>(null);

  const isRangeOp = currentOp === "between";
  const isNullOp = currentOp === "isNull" || currentOp === "isNotNull";

  const handleConfirm = () => {
    let filterData: FilterCondition;
    if (isNullOp) {
      filterData = { field: "", op: currentOp };
    } else if (isRangeOp) {
      if (filterType === "dateRange" || filterType === "date") {
        filterData = {
          field: "",
          op: "between",
          startValue: dateRange?.[0]?.format?.("YYYY-MM-DD") ?? startValue,
          endValue: dateRange?.[1]?.format?.("YYYY-MM-DD") ?? endValue,
        };
      } else {
        filterData = { field: "", op: "between", startValue: Number(startValue), endValue: Number(endValue) };
      }
    } else {
      filterData = { field: "", op: currentOp, value: filterType === "number" ? Number(inputValue) : inputValue };
    }
    setSelectedKeys([filterData as unknown as Key]);
    confirm();
  };

  const handleReset = () => {
    setInputValue("");
    setStartValue("");
    setEndValue("");
    setDateRange(null);
    setCurrentOp(ops[0]);
    clearFilters?.();
    confirm();
  };

  return (
    <div role="menu" className={styles.menu} onKeyDown={(e) => e.stopPropagation()}>
      {ops.length > 1 && (
        <Select
          size="small"
          value={currentOp}
          onChange={setCurrentOp}
          className={styles.fullWidthSpacing}
          options={ops.map((op) => ({ label: t(OP_KEYS[op]), value: op }))}
        />
      )}
      {!isNullOp && !isRangeOp && (
        <Input
          size="small"
          placeholder={t("ui:filter.searchValue")}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className={styles.fullWidthSpacing}
        />
      )}
      {isRangeOp && (
        <Space direction="vertical" className={styles.fullWidthSpacing}>
          {filterType === "dateRange" || filterType === "date" ? (
            <RangePicker size="small" value={dateRange} onChange={(value) => setDateRange(value)} />
          ) : (
            <>
              <InputNumber
                size="small"
                placeholder={t("ui:filter.min")}
                value={startValue ? Number(startValue) : undefined}
                onChange={(v) => setStartValue(v != null ? String(v) : "")}
                className={styles.fullWidthInput}
              />
              <InputNumber
                size="small"
                placeholder={t("ui:filter.max")}
                value={endValue ? Number(endValue) : undefined}
                onChange={(v) => setEndValue(v != null ? String(v) : "")}
                className={styles.fullWidthInput}
              />
            </>
          )}
        </Space>
      )}
      <Space className={styles.actions}>
        <Button type="primary" size="small" onClick={handleConfirm}>
          {t("ui:filter.confirm")}
        </Button>
        <Button size="small" onClick={handleReset}>
          {t("ui:filter.reset")}
        </Button>
      </Space>
    </div>
  );
};
