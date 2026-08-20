import type { AxiosError } from "@libs/utilities";
import { createHttpClient, type HttpClient } from "@libs/utilities";
import type { QueryClient } from "@tanstack/react-query";
import { authErrorBus } from "./Auth/EventBus";
import { httpNotify } from "./httpNotify";

export interface CreateAppApiOptions {
  baseURL: string;
  timeout?: number;
  queryClient: QueryClient;
  sessionQueryKey: readonly string[];
  onClearSession?: () => void;
  notify?: (msg: string, type: "error" | "warning") => void;
  loginPath?: string;
  on403?: (error: AxiosError) => void;
  on5xx?: (error: AxiosError) => void;
  on4xx?: (error: AxiosError) => void;
}

export function createAppApi(opts: CreateAppApiOptions): HttpClient {
  const notify = opts.notify ?? httpNotify;

  return createHttpClient({
    baseURL: opts.baseURL,
    timeout: opts.timeout ?? 60000,
    withCredentials: true,
    notify,
    on401: (error: AxiosError) => {
      if (opts.loginPath && String(error.config?.url ?? "").includes(opts.loginPath)) return;
      opts.queryClient.setQueryData(opts.sessionQueryKey, { authenticated: false, username: "" });
      opts.queryClient.removeQueries({ queryKey: ["permission-codes"] });
      authErrorBus.emit("auth-error");
      opts.onClearSession?.();
    },
    on403: opts.on403,
    on5xx: opts.on5xx,
    on4xx: opts.on4xx,
  });
}
