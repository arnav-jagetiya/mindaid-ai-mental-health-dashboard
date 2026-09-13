import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";
import { ResourceListResponse, ResourceCategory, ResourceQueryParams } from "@/features/resources/types/resource";

export async function fetchResources(params?: ResourceQueryParams): Promise<ResourceListResponse> {
  const response = await apiClient.get<SuccessResponse<ResourceListResponse>>(ENDPOINTS.resources.base, {
    params,
    paramsSerializer: {
      indexes: null, // serializes array as ?tags=foo&tags=bar
    },
  });
  return response.data.data;
}

export async function fetchResourceCategories(): Promise<ResourceCategory[]> {
  const response = await apiClient.get<SuccessResponse<ResourceCategory[]>>(ENDPOINTS.resources.categories);
  return response.data.data;
}
