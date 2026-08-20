import { ErrorPage as UiErrorPage } from "@libs/ui";
import { useNavigate, useRouter } from "@tanstack/react-router";

type ErrorPageProps = {
  homePath?: string;
};

export function ErrorPage({ homePath = "/" }: ErrorPageProps) {
  const router = useRouter();
  const navigate = useNavigate();

  return <UiErrorPage onBack={() => router.history.back()} onReload={() => window.location.reload()} onHome={() => void navigate({ to: homePath })} />;
}
