import { memo } from "react";
import { ColAdapter, type ColAdapterProps } from "../adapters/ColAdapter";
import { ContentAdapter, HeaderAdapter, LayoutAdapter, SiderAdapter } from "../adapters/LayoutAdapter";
import { RowAdapter, type RowAdapterProps } from "../adapters/RowAdapter";

type LayoutType = typeof LayoutAdapter & {
  Header: typeof HeaderAdapter;
  Content: typeof ContentAdapter;
  Sider: typeof SiderAdapter;
};

export const Layout = LayoutAdapter as LayoutType;
Layout.Header = HeaderAdapter;
Layout.Content = ContentAdapter;
Layout.Sider = SiderAdapter;

export type RowProps = RowAdapterProps;

export const Row = memo((props: RowProps) => {
  return <RowAdapter {...props} />;
});

Row.displayName = "Row";

export type ColProps = ColAdapterProps;

export const Col = memo((props: ColProps) => {
  return <ColAdapter {...props} />;
});

Col.displayName = "Col";
