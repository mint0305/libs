import { type TreeSelectProps as AntdTreeSelectProps, TreeSelect as AntTreeSelect } from "antd";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

export interface TreeSelectProps extends BaseComponentProps {
  /** 树节点数据 */
  treeData?: AntdTreeSelectProps["treeData"];
  /** 指定当前选中的条目 */
  value?: AntdTreeSelectProps["value"];
  /** 指定默认选中的条目 */
  defaultValue?: AntdTreeSelectProps["defaultValue"];
  /** 选中选项的回调 */
  onChange?: AntdTreeSelectProps["onChange"];
  /** 搜索框值变化时的回调 */
  onSearch?: AntdTreeSelectProps["onSearch"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 */
  readOnly?: boolean;
  /** 是否显示清除按钮 */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
  /** 是否支持搜索 */
  showSearch?: AntdTreeSelectProps["showSearch"];
  /** 变体 */
  variant?: "outlined" | "borderless" | "filled" | "underlined";
  /** 提示占位内容 */
  placeholder?: AntdTreeSelectProps["placeholder"];
  /** 尺寸 */
  size?: AntdTreeSelectProps["size"];
  /** (受控) 是否展开下拉菜单 */
  open?: boolean;
  /** 是否多选 */
  multiple?: boolean;
  /** 显示复选框 */
  treeCheckable?: AntdTreeSelectProps["treeCheckable"];
  /** 默认展开所有树节点 */
  treeDefaultExpandAll?: boolean;
  /** 默认展开的树节点 key 数组 */
  treeDefaultExpandedKeys?: AntdTreeSelectProps["treeDefaultExpandedKeys"];
  /** 自定义的选择框后缀图标 */
  suffixIcon?: React.ReactNode;
}

export const TreeSelect = (props: TreeSelectProps) => {
  const { readOnly = false, disabled, allowClear, showSearch, variant, open, suffixIcon, style, ...restProps } = props;

  return (
    <AntTreeSelect
      {...(restProps as AntdTreeSelectProps)}
      disabled={Boolean(disabled || readOnly)}
      allowClear={readOnly ? false : allowClear}
      showSearch={readOnly ? false : showSearch}
      variant={readOnly ? "borderless" : variant}
      open={readOnly ? false : open}
      suffixIcon={readOnly ? null : suffixIcon}
      style={getReadOnlyStyle(readOnly, style)}
    />
  );
};
