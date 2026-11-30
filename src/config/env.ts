import { z } from 'zod';

const apiUrlSchema = z.url().superRefine((value, context) => {
  const url = new URL(value);
  if (url.username || url.password || url.search || url.hash) {
    context.addIssue({
      code: 'custom',
      message:
        'API URL must not contain credentials, query parameters, or fragments.',
    });
  }
  if (url.protocol !== 'https:' && !(__DEV__ && url.protocol === 'http:')) {
    context.addIssue({
      code: 'custom',
      message: 'API URL must use HTTPS (HTTP is allowed only in development).',
    });
  }
});

const envSchema = z.object({ apiBaseUrl: apiUrlSchema.optional() });

// Expo statically inlines direct EXPO_PUBLIC_ property access. These are public values.
export const env = envSchema.parse({
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || undefined,
});
