import { create } from 'axios';
import { env } from '@/config/env';
import { ApiError, normalizeApiError } from './api-error';

export const api = create({
  baseURL: env.apiBaseUrl,
  timeout: 15_000,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (!env.apiBaseUrl)
    throw new ApiError(
      'configuration',
      'Set EXPO_PUBLIC_API_BASE_URL before making API requests.',
    );
  // Keep all domain operations on the configured backend, including future auth headers.
  if (
    !config.url?.startsWith('/') ||
    config.url.startsWith('//') ||
    config.baseURL !== env.apiBaseUrl
  ) {
    throw new ApiError(
      'configuration',
      'API operations must use a relative backend path.',
    );
  }
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);
