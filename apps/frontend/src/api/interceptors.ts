import { AxiosError, InternalAxiosRequestConfig } from "axios";
import { apiClient } from "@/api/client";
import { ENDPOINTS } from "@/api/endpoints";
import { getStoredRefreshToken, setStoredRefreshToken, removeStoredRefreshToken } from "@/utils/storage";

let inMemoryAccessToken: string | null = null;
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

export function setAccessToken(token: string | null) {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

export function setupInterceptors(onLogout: () => void) {
  // Request Interceptor: Attach Bearer Access Token
  apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      if (inMemoryAccessToken && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response Interceptor: Catches 401 & Automatic Refresh Queue
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

      if (
        error.response?.status === 401 &&
        originalRequest &&
        !originalRequest._retry &&
        !originalRequest.url?.includes(ENDPOINTS.auth.refresh) &&
        !originalRequest.url?.includes(ENDPOINTS.auth.login)
      ) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              return apiClient(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const storedRefreshToken = getStoredRefreshToken();
        if (!storedRefreshToken) {
          isRefreshing = false;
          onLogout();
          return Promise.reject(error);
        }

        try {
          const response = await apiClient.post(ENDPOINTS.auth.refresh, {
            refresh_token: storedRefreshToken,
          });

          const dataPayload = response.data?.data;
          const newAccessToken = dataPayload?.access_token || dataPayload?.tokens?.access_token;
          const newRefreshToken = dataPayload?.refresh_token || dataPayload?.tokens?.refresh_token;

          if (!newAccessToken) {
            throw new Error("No access token returned from refresh endpoint.");
          }

          if (newRefreshToken) {
            setStoredRefreshToken(newRefreshToken);
          }

          setAccessToken(newAccessToken);
          processQueue(null, newAccessToken);

          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          removeStoredRefreshToken();
          setAccessToken(null);
          onLogout();
          return Promise.reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );
}
