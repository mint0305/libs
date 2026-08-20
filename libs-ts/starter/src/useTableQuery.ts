import type { FilterCondition, TableChangeHandler, TableDataSource, TableQuery, TableSearchRequest } from "@libs/ui";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useRouterState, useSearch } from "@tanstack/react-router";
import { useCallback } from "react";

export interface UseTableQueryConfig<TData, TParams extends TableSearchRequest> {
  queryFn: (params: TParams) => Promise<{ content: TData[]; totalElements: number }>;
  staleTime?: number;
}

export interface UseTableQueryReturn<TData, TParams extends TableSearchRequest> {
  data: TableDataSource<TData>;
  loading: boolean;
  search: TParams;
  onChange: TableChangeHandler<TData>;
}

export function useTableQuery<TData, TParams extends TableSearchRequest>({
  queryFn,
  staleTime = 0,
}: UseTableQueryConfig<TData, TParams>): UseTableQueryReturn<TData, TParams> {
  const navigate = useNavigate();
  const search = useSearch({ strict: false } as never) as TParams;
  const routeId = useRouterState({ select: (s) => s.location.pathname });

  const query = useQuery({
    queryKey: [routeId, search],
    queryFn: () => queryFn(search),
    staleTime,
  });

  const onChange: TableChangeHandler<TData> = useCallback(
    (nextQuery: TableQuery & Partial<TData>) => {
      navigate({
        to: ".",
        search: ((prev: Record<string, unknown>) => ({
          ...prev,
          ...nextQuery,
          pageIndex: nextQuery.pageIndex ?? (prev.pageIndex as number) ?? 1,
          pageSize: nextQuery.pageSize ?? (prev.pageSize as number) ?? 20,
          filters: nextQuery.filters ?? (prev.filters as FilterCondition[]) ?? [],
        })) as never,
        replace: true,
      });
    },
    [navigate],
  );

  return {
    data: {
      content: query.data?.content ?? [],
      totalElements: query.data?.totalElements ?? 0,
      pageIndex: search?.pageIndex ?? 1,
      pageSize: search?.pageSize ?? 20,
    },
    loading: query.isFetching,
    search: { ...search, filters: search?.filters ?? [] } as TParams,
    onChange,
  };
}
