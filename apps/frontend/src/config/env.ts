export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
  appName: import.meta.env.VITE_APP_NAME || "MindAid Mental Health",
  appVersion: import.meta.env.VITE_APP_VERSION || "1.0.0",
} as const;
