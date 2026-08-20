import type { QueryClient } from "@tanstack/react-query";
import { type AnyRoute, createRouter } from "@tanstack/react-router";

export interface StaticDataRouteOption {
  menuType?: "group" | "page";
  menuCode?: string;
  title?: string;
  sortOrder?: number;
  permissions?: string[];
}

export interface CreateAppRouterOptions {
  routeTree: AnyRoute;
  queryClient: QueryClient;
  basepath?: string;
}

export function createAppRouter(opts: CreateAppRouterOptions) {
  const basepath = opts.basepath ?? import.meta.env.BASE_URL.replace(/\/$/, "");

  return createRouter({
    routeTree: opts.routeTree,
    context: { queryClient: opts.queryClient },
    basepath: basepath || undefined,
    defaultPreload: "intent",
    scrollRestoration: true,
    defaultStructuralSharing: true,
    defaultPreloadStaleTime: 0,
  });
}
