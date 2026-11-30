import { ApiError } from '@/api/api-error';
import { createQueryClient, shouldRetryQuery } from '../query-client';

it('retries only transient query failures within the retry budget', () => {
  expect(shouldRetryQuery(0, new ApiError('network', 'offline'))).toBe(true);
  expect(shouldRetryQuery(1, new ApiError('http', 'unavailable', 503))).toBe(
    true,
  );
  expect(shouldRetryQuery(2, new ApiError('timeout', 'timeout'))).toBe(false);
  for (const kind of [
    'request',
    'response',
    'cancelled',
    'unauthorized',
    'configuration',
  ] as const) {
    expect(shouldRetryQuery(0, new ApiError(kind, 'failure'))).toBe(false);
  }
  expect(shouldRetryQuery(0, new ApiError('http', 'forbidden', 403))).toBe(
    false,
  );
  expect(shouldRetryQuery(0, new Error('programming error'))).toBe(false);
});
it('does not retry mutations and isolates client caches', () => {
  const first = createQueryClient();
  const second = createQueryClient();
  expect(first.getDefaultOptions().mutations?.retry).toBe(false);
  first.setQueryData(['private'], { id: 1 });
  expect(second.getQueryData(['private'])).toBeUndefined();
  first.clear();
  second.clear();
});
