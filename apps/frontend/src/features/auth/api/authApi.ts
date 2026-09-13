import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { SuccessResponse } from "@/types/api";
import { AuthData, LoginRequest, RegisterFormInput } from "@/features/auth/types/auth";

export async function loginApi(data: LoginRequest): Promise<AuthData> {
  const response = await apiClient.post<SuccessResponse<AuthData>>(ENDPOINTS.auth.login, data);
  return response.data.data;
}

export async function registerApi(input: RegisterFormInput): Promise<AuthData> {
  const full_name = `${input.first_name} ${input.last_name || ""}`.trim();
  const payload = {
    email: input.email,
    password: input.password,
    full_name,
  };
  
  // 1. Register user
  await apiClient.post<SuccessResponse<unknown>>(ENDPOINTS.auth.register, payload);

  // 2. Automatically authenticate newly registered user
  return await loginApi({ email: input.email, password: input.password });
}
