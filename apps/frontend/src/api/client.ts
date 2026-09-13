import axios from "axios";
import { env } from "@/config/env";
import { APP_CONFIG } from "@/config/app";

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: APP_CONFIG.apiTimeoutMs,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});
