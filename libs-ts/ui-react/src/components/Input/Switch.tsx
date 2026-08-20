import { type SwitchProps as AntdSwitchProps, Switch as AntSwitch } from "antd";
import { type BaseComponentProps, getReadOnlyStyle } from "../../types";

export interface SwitchProps extends BaseComponentProps {
  /** 指定当前是否选中 */
  checked?: boolean;
  /** 初始是否选中 */
  defaultChecked?: boolean;
  /** 变化时的回调 */
  onChange?: AntdSwitchProps["onChange"];
  /** 点击时的回调 */
  onClick?: AntdSwitchProps["onClick"];
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否只读 (通过禁用实现) */
  readOnly?: boolean;
  /** 加载中状态 */
  loading?: boolean;
  /** 开关尺寸 */
  size?: AntdSwitchProps["size"];
  /** 选中时的内容 */
  checkedChildren?: React.ReactNode;
  /** 非选中时的内容 */
  unCheckedChildren?: React.ReactNode;
}

export const Switch = (props: SwitchProps) => {
  const { readOnly = false, disabled, style, ...restProps } = props;

  return <AntSwitch {...(restProps as AntdSwitchProps)} disabled={Boolean(disabled || readOnly)} style={getReadOnlyStyle(readOnly, style)} />;
};
