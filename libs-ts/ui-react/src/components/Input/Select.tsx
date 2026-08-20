import { type SelectProps as AntdSelectProps, Select as AntSelect } from "antd";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

export interface SelectProps extends BaseComponentProps {
  /** 指定当前选中的条目 */
  value?: AntdSelectProps["value"];
  /** 指定默认选中的条目 */
  defaultValue?: AntdSelectProps["defaultValue"];
  /** 选中选项的回调 */
  onChange?: AntdSelectProps["onChange"];
  /** 搜索框值变化时的回调 */
  onSearch?: AntdSelectProps["onSearch"];
  /** 下拉框数据 */
  options?: AntdSelectProps["options"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 (通过禁用部分交互实现) */
  readOnly?: boolean;
  /** 是否显示清除按钮 */
  allowClear?: boolean | { clearIcon?: React.ReactNode };
  /** 是否支持搜索 */
  showSearch?: AntdSelectProps["showSearch"];
  /** 变体 */
  variant?: "outlined" | "borderless" | "filled" | "underlined";
  /** 设置 Select 的模式为多选或标签 */
  mode?: "multiple" | "tags";
  /** 提示占位内容 */
  placeholder?: string;
  /** 尺寸 */
  size?: AntdSelectProps["size"];
  /** (受控) 是否展开下拉菜单 */
  open?: boolean;
  /** 自定义的选择框后缀图标 */
  suffixIcon?: React.ReactNode;
  /** 加载状态 */
  loading?: boolean;
  /** 过滤选项的回调 */
  filterOption?: AntdSelectProps["filterOption"];
  /** 搜索时过滤排序的回调 */
  filterSort?: AntdSelectProps["filterSort"];
  /** 选择框默认文字颜色 */
  status?: AntdSelectProps["status"];
}

const SelectBase = (props: SelectProps) => {
  const { readOnly = false, disabled, allowClear, showSearch, variant, open, suffixIcon, style, ...restProps } = props;

  return (
    <AntSelect
      {...(restProps as AntdSelectProps)}
      disabled={Boolean(disabled)}
      allowClear={readOnly ? false : allowClear}
      showSearch={readOnly ? false : showSearch}
      variant={readOnly ? "borderless" : variant}
      open={readOnly ? false : open}
      suffixIcon={readOnly ? null : suffixIcon}
      style={getReadOnlyStyle(readOnly, style)}
    />
  );
};

export const Select = Object.assign(SelectBase, {
  Option: AntSelect.Option,
  OptGroup: AntSelect.OptGroup,
});
