const original = process.env.EXPO_PUBLIC_API_BASE_URL;
afterEach(() => {
  if (original === undefined) delete process.env.EXPO_PUBLIC_API_BASE_URL;
  else process.env.EXPO_PUBLIC_API_BASE_URL = original;
  jest.resetModules();
});

function readEnv(value?: string) {
  if (value === undefined) delete process.env.EXPO_PUBLIC_API_BASE_URL;
  else process.env.EXPO_PUBLIC_API_BASE_URL = value;
  jest.resetModules();
  let result: unknown;
  jest.isolateModules(() => {
    result = jest.requireActual<typeof import('../env')>('../env').env;
  });
  return result;
}

it('allows an unconfigured offline shell', () => {
  expect(readEnv()).toEqual({ apiBaseUrl: undefined });
});
it('accepts a public HTTPS base URL', () => {
  expect(readEnv('https://api.example.test/v1')).toEqual({
    apiBaseUrl: 'https://api.example.test/v1',
  });
});
it.each([
  'not-a-url',
  'https://user:password@api.example.test',
  'https://api.example.test?secret=value',
  'ftp://api.example.test',
])('rejects unsafe or malformed configuration', (value) => {
  expect(() => readEnv(value)).toThrow();
});
