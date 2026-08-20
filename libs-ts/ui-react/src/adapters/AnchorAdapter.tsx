import { Anchor as AntAnchor } from "antd";
import type { ReactNode } from "react";
import type { BaseComponentProps } from "../types";

export interface AnchorItem {
  key: string;
  href: string;
  title: ReactNode;
}

export interface AnchorAdapterProps extends BaseComponentProps {
  items: AnchorItem[];
  getContainer?: () => HTMLElement | Window;
  targetOffset?: number;
  onClick?: (e: React.MouseEvent<HTMLElement>, link: { title: ReactNode; href: string }) => void;
  onChange?: (currentActiveLink: string) => void;
  affix?: boolean;
  replace?: boolean;
}

export const AnchorAdapter = (props: AnchorAdapterProps) => <AntAnchor {...(props as any)} />;
