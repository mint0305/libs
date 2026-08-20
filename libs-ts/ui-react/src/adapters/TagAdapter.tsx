import { Tag as AntTag } from "antd";
import type { ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export interface TagAdapterProps extends BaseComponentProps {
  color?: string;
  closable?: boolean;
  onClose?: (e: React.MouseEvent<HTMLElement>) => void;
  icon?: ReactNode;
  bordered?: boolean;
}

export const TagAdapter = (props: TagAdapterProps) => <AntTag {...props} />;

export interface CheckableTagAdapterProps extends BaseComponentProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
}

export const CheckableTagAdapter = (props: CheckableTagAdapterProps) => <AntTag.CheckableTag {...props} />;
