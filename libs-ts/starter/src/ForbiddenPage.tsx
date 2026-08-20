import { ForbiddenPage as UiForbiddenPage } from "@libs/ui";
import { useNavigate, useRouter } from "@tanstack/react-router";

type ForbiddenPageProps = {
  homePath?: string;
};

export function ForbiddenPage({ homePath = "/" }: ForbiddenPageProps) {
  const navigate = useNavigate();
  const router = useRouter();

  return <UiForbiddenPage onBack={() => router.history.back()} onHome={() => void navigate({ to: homePath })} />;
}
