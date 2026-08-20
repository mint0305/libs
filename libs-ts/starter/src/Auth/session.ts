import type { HttpClient } from "@libs/utilities";
import { queryOptions, useQuery } from "@tanstack/react-query";

export interface SessionState {
  authenticated: boolean;
  username: string;
  siteCode?: string;
  siteLabel?: string;
}

export const UNAUTHENTICATED_SESSION: SessionState = {
  authenticated: false,
  username: "",
};

export interface SessionApiConfig {
  meEndpoint?: string;
  logoutEndpoint?: string;
  permissionsEndpoint?: string;
  apiClient: HttpClient;
}

export function createSessionQueries(config: SessionApiConfig) {
  const meEndpoint = config.meEndpoint ?? "v1/me";
  const logoutEndpoint = config.logoutEndpoint ?? "v1/logout";
  const permissionsEndpoint = config.permissionsEndpoint ?? "v1/permissions/my-codes";
  const SESSION_QUERY_KEY = [meEndpoint] as const;

  const fetchCurrentSession = async (): Promise<SessionState> => {
    try {
      const data = await config.apiClient.get<{
        authenticated: boolean;
        name?: string;
        email?: string;
        siteCode?: string;
        siteLabel?: string;
        attributes?: Record<string, unknown>;
      }>(meEndpoint);
      return {
        authenticated: data.authenticated,
        username: data.name ?? data.email ?? "",
        siteCode: data.siteCode ?? (data.attributes?.siteCode as string | undefined),
        siteLabel: data.siteLabel ?? (data.attributes?.siteLabel as string | undefined),
      };
    } catch (error) {
      const status = (error as { response?: { status?: number } })?.response?.status;
      if (status === 401) {
        return UNAUTHENTICATED_SESSION;
      }
      throw error;
    }
  };

  const currentSessionQueryOptions = () =>
    queryOptions({
      queryFn: fetchCurrentSession,
      queryKey: SESSION_QUERY_KEY,
    });

  const useCurrentSessionQuery = (options?: { enabled?: boolean }) =>
    useQuery({
      ...currentSessionQueryOptions(),
      enabled: options?.enabled ?? true,
    });

  const fetchLogout = () => config.apiClient.post(logoutEndpoint);

  const fetchPermissionCodes = () => config.apiClient.get<string[]>(permissionsEndpoint);

  const permissionCodesQueryOptions = (username?: string) =>
    queryOptions({
      queryKey: username ? ["permission-codes", username] : (["permission-codes", "anonymous"] as const),
      queryFn: async () => {
        if (!username) return [];
        return fetchPermissionCodes();
      },
      staleTime: 5 * 60 * 1000,
    });

  return {
    SESSION_QUERY_KEY,
    fetchCurrentSession,
    currentSessionQueryOptions,
    useCurrentSessionQuery,
    fetchLogout,
    fetchPermissionCodes,
    permissionCodesQueryOptions,
  };
}
