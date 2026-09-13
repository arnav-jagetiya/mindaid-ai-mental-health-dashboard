import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { fetchResources, fetchResourceCategories } from "@/features/resources/api/resourceApi";
import { ResourceQueryParams } from "@/features/resources/types/resource";

export const resourceKeys = {
  all: ["resources"] as const,
  lists: () => [...resourceKeys.all, "list"] as const,
  list: (filters?: ResourceQueryParams) => [...resourceKeys.lists(), { ...filters }] as const,
  categories: () => [...resourceKeys.all, "categories"] as const,
};

export function useResources(params?: Omit<ResourceQueryParams, "cursor">) {
  return useQuery({
    queryKey: resourceKeys.list(params),
    queryFn: () => fetchResources(params),
  });
}

export function useInfiniteResources(params?: Omit<ResourceQueryParams, "cursor">) {
  return useInfiniteQuery({
    queryKey: resourceKeys.list(params),
    queryFn: ({ pageParam }) => fetchResources({ ...params, cursor: pageParam as string | undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => (lastPage.has_more ? lastPage.next_cursor : undefined),
  });
}

export function useResourceCategories() {
  return useQuery({
    queryKey: resourceKeys.categories(),
    queryFn: fetchResourceCategories,
  });
}
