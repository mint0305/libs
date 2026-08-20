import { useTranslation } from "@libs/i18n";
import { NotFoundPage as UiNotFoundPage } from "@libs/ui";
import { useNavigate, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";

type NotFoundPageProps = {
  title?: ReactNode;
  subTitle?: ReactNode;
  homePath?: string;
};

export function NotFoundPage({ title = "404", subTitle: _subTitle, homePath = "/" }: NotFoundPageProps) {
  const { t } = useTranslation();
  const subTitle = _subTitle ?? t("starter:notFound.subtitle");
  const navigate = useNavigate();
  const router = useRouter();

  return (
    <UiNotFoundPage
      title={title}
      subTitle={subTitle}
      onBack={() => router.history.back()}
      onReload={() => window.location.reload()}
      onHome={() => void navigate({ to: homePath })}
    />
  );
}
