import { EllipsisOutlined } from "@ant-design/icons";
import { DropdownAdapter, type DropdownAdapterProps, type DropdownMenuItem } from "../adapters/DropdownAdapter";
import { Button } from "./Button";
import { Space } from "./Space";

export type { DropdownMenuItem };

export type DropdownProps = DropdownAdapterProps;
export const Dropdown = DropdownAdapter;

export interface DropdownButtonProps extends Omit<DropdownAdapterProps, "menu"> {
  /** 按钮文字 */
  buttonText?: string;
  /** 按钮点击回调 */
  buttonAction?: () => void;
  /** 按钮是否禁用 */
  buttonDisabled?: boolean;
  /** 菜单项 */
  actions: DropdownAdapterProps["menu"]["items"];
}

export const DropdownButton = ({ buttonAction, buttonDisabled = false, buttonText, actions, ...restProps }: DropdownButtonProps) => {
  if (buttonAction && buttonText) {
    return (
      <Space.Compact>
        <Button disabled={buttonDisabled} onClick={() => buttonAction()}>
          {buttonText}
        </Button>
        <Dropdown {...(restProps as DropdownAdapterProps)} trigger={["click"]} menu={{ items: actions }} placement="bottomRight">
          <Button icon={<EllipsisOutlined />} />
        </Dropdown>
      </Space.Compact>
    );
  }

  return (
    <Dropdown {...(restProps as DropdownAdapterProps)} trigger={["click"]} menu={{ items: actions }} placement="bottomRight">
      <Button icon={<EllipsisOutlined />} />
    </Dropdown>
  );
};
