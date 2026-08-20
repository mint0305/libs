import type { AnyObject } from "@libs/utilities";
import type { TableProps as AntTableProps } from "antd";
import type { Key } from "react";
import { useEffect, useMemo, useState } from "react";

type UseSingleRowSelectProps<T extends AnyObject> = {
  selectMode?: "single" | "multiple";
  onSelectChange?: (records: T[]) => void;
  selectedRowKeys?: Key[];
};

export const useSingleRowSelect = <T extends AnyObject = AnyObject>({
  selectMode = "single",
  onSelectChange,
  selectedRowKeys: propSelectedRowKeys,
}: UseSingleRowSelectProps<T>) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>(propSelectedRowKeys ?? []);

  useEffect(() => {
    setSelectedRowKeys(propSelectedRowKeys ?? []);
  }, [propSelectedRowKeys]);

  const rowSelection = useMemo<AntTableProps<T>["rowSelection"]>(() => {
    if (selectMode !== "multiple" || !onSelectChange) return undefined;
    return {
      selectedRowKeys,
      onChange: (keys, records) => {
        setSelectedRowKeys(keys);
        onSelectChange?.(records);
      },
      type: "checkbox",
    };
  }, [onSelectChange, selectMode, selectedRowKeys]);

  return {
    rowSelection,
  };
};
