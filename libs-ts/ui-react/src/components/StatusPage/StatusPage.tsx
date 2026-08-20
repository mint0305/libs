import { useTranslation } from "@libs/i18n";
import { createStyles } from "antd-style";
import type { ReactNode } from "react";
import { Button } from "../Button";
import { Result, type ResultStatusType } from "../Result";
import { Space } from "../Space";

const useStyles = createStyles(({ css, token }) => ({
  wrapper: css`
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: ${token.colorBgBase};
  `,
}));

export interface StatusPageAction {
  label: string;
  onClick: () => void;
  type?: "default" | "primary";
}

export interface StatusPageProps {
  status: ResultStatusType;
  title: ReactNode;
  subTitle: ReactNode;
  actions?: StatusPageAction[];
}

export interface RoutedStatusPageProps {
  homePath?: string;
  onBack?: () => void;
  onHome?: () => void;
  onReload?: () => void;
}

export interface NotFoundPageProps extends RoutedStatusPageProps {
  title?: ReactNode;
  subTitle?: ReactNode;
}

export function StatusPage({ status, title, subTitle, actions = [] }: StatusPageProps) {
  const { styles } = useStyles();

  return (
    <div className={styles.wrapper}>
      <Result
        status={status}
        title={title}
        subTitle={subTitle}
        extra={
          actions.length > 0 ? (
            <Space>
              {actions.map((action) => (
                <Button key={action.label} type={action.type} onClick={action.onClick}>
                  {action.label}
                </Button>
              ))}
            </Space>
          ) : undefined
        }
      />
    </div>
  );
}

export function ForbiddenPage({ onBack, onHome }: RoutedStatusPageProps) {
  const { t } = useTranslation();
  return (
    <StatusPage
      status="403"
      title="403"
      subTitle={t("ui:status.forbidden.subtitle")}
      actions={[
        ...(onBack ? [{ label: t("ui:status.forbidden.back"), onClick: onBack }] : []),
        ...(onHome ? [{ label: t("ui:status.forbidden.home"), onClick: onHome, type: "primary" as const }] : []),
      ]}
    />
  );
}

export function ErrorPage({ onBack, onReload, onHome }: RoutedStatusPageProps) {
  const { t } = useTranslation();
  return (
    <StatusPage
      status="500"
      title="500"
      subTitle={t("ui:status.error.subtitle")}
      actions={[
        ...(onBack ? [{ label: t("ui:status.error.back"), onClick: onBack }] : []),
        ...(onReload ? [{ label: t("ui:status.error.reload"), onClick: onReload }] : []),
        ...(onHome ? [{ label: t("ui:status.error.home"), onClick: onHome, type: "primary" as const }] : []),
      ]}
    />
  );
}

export function NotFoundPage({ title = "404", subTitle: _subTitle, onBack, onReload, onHome }: NotFoundPageProps) {
  const { t } = useTranslation();
  const subTitle = _subTitle ?? t("ui:status.notfound.subtitle");
  return (
    <StatusPage
      status="404"
      title={title}
      subTitle={subTitle}
      actions={[
        ...(onBack ? [{ label: t("ui:status.notfound.back"), onClick: onBack }] : []),
        ...(onReload ? [{ label: t("ui:status.notfound.reload"), onClick: onReload }] : []),
        ...(onHome ? [{ label: t("ui:status.notfound.home"), onClick: onHome, type: "primary" as const }] : []),
      ]}
    />
  );
}
