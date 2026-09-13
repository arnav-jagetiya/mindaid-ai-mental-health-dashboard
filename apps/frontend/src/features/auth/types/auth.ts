import { User } from "@/types/user";

export interface TokenPayload {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface AuthData {
  tokens: TokenPayload;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

export interface RegisterFormInput {
  first_name: string;
  last_name?: string | null;
  email: string;
  password: string;
  confirm_password?: string;
}
