import { useEffect } from "react";
import { authErrorBus } from "./EventBus";
import { buildLoginRedirectSearch } from "./sessionRedirect";

export interface UseAuthErrorOptions {
  navigate: (args: { to: string; search?: { redirect: string }; replace: boolean }) => void;
  location: { pathname: string; search?: string; searchStr?: string; hash?: string };
  onClearSession?: () => void;
}

export function useAuthError(opts: UseAuthErrorOptions) {
  useEffect(() => {
    const handler = () => {
      if (opts.location.pathname === "/login") return;
      opts.onClearSession?.();
      const redirect = buildLoginRedirectSearch(opts.location);
      opts.navigate({ to: "/login", search: redirect, replace: true });
    };
    authErrorBus.on("auth-error", handler);
    return () => authErrorBus.off("auth-error", handler);
  }, [opts]);
}
