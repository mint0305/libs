import type { DropdownProps as AntDropdownProps } from "antd";
import { Dropdown as AntDropdown } from "antd";
import type { ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export type DropdownMenuItem =
  | {
      key: string;
      label: ReactNode;
      disabled?: boolean;
      danger?: boolean;
      icon?: ReactNode;
      extra?: ReactNode;
      onClick?: () => void;
      children?: DropdownMenuItem[];
    }
  | { type: "divider"; key?: string }
  | null;

export interface DropdownAdapterProps extends BaseComponentProps {
  menu: { items: DropdownMenuItem[]; selectedKeys?: string[] };
  trigger?: ("click" | "hover" | "contextMenu")[];
  placement?: "bottomLeft" | "bottomRight" | "bottomCenter" | "topLeft" | "topCenter" | "topRight";
  disabled?: boolean;
  arrow?: boolean;
}

export const DropdownAdapter = (props: DropdownAdapterProps) => <AntDropdown {...(props as unknown as AntDropdownProps)} />;
