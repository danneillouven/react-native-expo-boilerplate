import { z } from 'zod';
import { ApiError } from './api-error';

export function parseRequest<S extends z.ZodType>(
  schema: S,
  data: unknown,
): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success)
    throw new ApiError('request', 'The request does not match its contract.');
  return result.data;
}

export function parseResponse<S extends z.ZodType>(
  schema: S,
  data: unknown,
): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success)
    throw new ApiError(
      'response',
      'The server returned an unexpected response.',
    );
  return result.data;
}
