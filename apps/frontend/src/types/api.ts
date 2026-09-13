export interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorDetail {
  loc?: (string | number)[];
  msg: string;
  type?: string;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    status_code: number;
    request_id?: string;
    details?: ApiErrorDetail[] | Record<string, unknown>;
  };
}

export interface PaginationMeta {
  next_cursor?: string | null;
  has_more: boolean;
  total_count: number;
}
