import { isAxiosError, isCancel } from 'axios';

export type ApiErrorKind =
  | 'configuration'
  | 'request'
  | 'response'
  | 'unauthorized'
  | 'http'
  | 'timeout'
  | 'network'
  | 'cancelled'
  | 'unknown';

// Intentionally excludes raw Axios config, headers, bodies, and validation values.
export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (isCancel(error)) return new ApiError('cancelled', 'Request cancelled.');
  if (isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
      return new ApiError('timeout', 'The request timed out. Try again.');
    const status = error.response?.status;
    if (status === 401)
      return new ApiError(
        'unauthorized',
        'Your session is no longer authorized.',
        status,
      );
    if (status !== undefined)
      return new ApiError(
        'http',
        'The server could not complete the request.',
        status,
      );
    if (error.code === 'ERR_NETWORK' || error.request)
      return new ApiError(
        'network',
        'Unable to connect. Check your connection.',
      );
  }
  return new ApiError('unknown', 'An unexpected request error occurred.');
}
