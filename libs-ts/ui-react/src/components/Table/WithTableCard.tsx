import { theme } from "antd";
import type { ReactNode } from "react";
import { Card, type CardProps } from "../Card";

interface WithTableCardOptions {
  title?: CardProps["title"];
  extra?: CardProps["extra"];
  cardProps?: Omit<CardProps, "title" | "extra">;
  wrapCard?: boolean;
}

export const WithTableCard = ({ children, title, extra, cardProps, wrapCard }: WithTableCardOptions & { children: ReactNode }) => {
  const needCard = Boolean(wrapCard || title || extra);
  const { token } = theme.useToken();

  if (!needCard) {
    return <>{children}</>;
  }

  return (
    <Card
      title={title}
      extra={extra}
      size="small"
      styles={{
        header: { minHeight: 48, borderBottom: `2px solid ${token.colorBorderSecondary}` },
        body: { padding: 0 },
      }}
      {...cardProps}
    >
      {children}
    </Card>
  );
};
