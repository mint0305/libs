import { createStyles } from "antd-style";
import type { ReactNode } from "react";
import { Card } from "../Card";
import { Flex } from "../Flex";
import { Typography } from "../Typography";

const useStyles = createStyles(({ css, token }) => ({
  card: css`
    margin-bottom: ${token.marginXS}px;
  `,
  headerFlex: css`
    width: 100%;
  `,
  title: css`
    margin: 0;
  `,
}));

export interface PageHeaderProps {
  title?: string;
  description?: string;
  extra?: ReactNode;
}

export const PageHeader = ({ title, description, extra }: PageHeaderProps) => {
  const { styles } = useStyles();

  return (
    <Card className={styles.card} styles={{ body: { padding: "8px 16px" } }}>
      <Flex justify="space-between" align="center">
        <Flex justify="start" gap={16} align="center" className={styles.headerFlex}>
          <Typography.Title level={2} className={styles.title}>
            {title}
          </Typography.Title>
          <Typography.Text type="secondary">{description}</Typography.Text>
        </Flex>
        <div>{extra}</div>
      </Flex>
    </Card>
  );
};
