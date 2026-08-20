import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export { QueryClient, useMutation, useQuery, useQueryClient };

export interface QueryClientPreset {
  staleTime?: number;
  gcTime?: number;
  retry?: number | false;
  refetchOnWindowFocus?: boolean;
  refetchOnMount?: boolean;
  refetchOnReconnect?: boolean;
}

const DEFAULT_PRESET: QueryClientPreset = {
  staleTime: 5 * 60 * 1000,
  gcTime: 10 * 60 * 1000,
  retry: 0,
  refetchOnWindowFocus: false,
  refetchOnMount: true,
  refetchOnReconnect: true,
};

export function createQueryClient(preset?: QueryClientPreset): QueryClient {
  const opts = { ...DEFAULT_PRESET, ...preset };
  return new QueryClient({
    defaultOptions: {
      queries: opts,
      mutations: { retry: opts.retry },
    },
  });
}
