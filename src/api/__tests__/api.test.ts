import { AxiosError, AxiosHeaders, CanceledError } from 'axios';
import { z } from 'zod';
import { api } from '../axios';
import { ApiError, normalizeApiError } from '../api-error';
import { parseRequest, parseResponse } from '../validation';

jest.mock('@/config/env', () => ({
  env: { apiBaseUrl: 'https://backend.example.test' },
}));

const contract = z.object({ UserId: z.string().min(1) }).passthrough();

describe('API boundaries', () => {
  it('validates untrusted data and preserves serialized casing and additive fields', () => {
    expect(parseResponse(contract, { UserId: '123', extra: true })).toEqual({
      UserId: '123',
      extra: true,
    });
    expect(() => parseResponse(contract, { userId: '123' })).toThrow(ApiError);
    expect(() => parseRequest(contract, { UserId: '' })).toThrow(
      'request does not match',
    );
  });
  it('never exposes response bodies or validation values in errors', () => {
    const error = new AxiosError(
      'secret',
      'ERR_BAD_RESPONSE',
      undefined,
      undefined,
      {
        status: 401,
        statusText: 'secret',
        data: { token: 'secret' },
        headers: {},
        config: { headers: new AxiosHeaders() },
      },
    );
    const normalized = normalizeApiError(error);
    expect(normalized).toMatchObject({ kind: 'unauthorized', status: 401 });
    expect(JSON.stringify(normalized)).not.toContain('secret');
    expect(normalized.message).not.toContain('secret');
  });
  it.each([
    [new AxiosError('timeout', 'ECONNABORTED'), 'timeout'],
    [new AxiosError('network', 'ERR_NETWORK'), 'network'],
    [new CanceledError(), 'cancelled'],
    [new Error('secret'), 'unknown'],
  ])('normalizes transport failures', (error, kind) => {
    expect(normalizeApiError(error).kind).toBe(kind);
  });
  it('uses the configured transport and parses unknown response data', async () => {
    const response = await api.get<unknown>('/verified-test-contract', {
      adapter: async (config) => ({
        data: { UserId: '123' },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }),
    });
    expect(parseResponse(contract, response.data).UserId).toBe('123');
  });
  it('rejects external URLs before invoking the adapter', async () => {
    const adapter = jest.fn();
    await expect(
      api.get('https://other.example.test', { adapter }),
    ).rejects.toMatchObject({ kind: 'configuration' });
    expect(adapter).not.toHaveBeenCalled();
  });
  it('honors AbortSignal cancellation', async () => {
    const controller = new AbortController();
    controller.abort();
    const adapter = jest.fn();
    await expect(
      api.get('/cancelled', { signal: controller.signal, adapter }),
    ).rejects.toMatchObject({ kind: 'cancelled' });
    expect(adapter).not.toHaveBeenCalled();
  });
});
