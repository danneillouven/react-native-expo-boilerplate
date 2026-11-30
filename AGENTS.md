# Expo project conventions

## Scope and architecture

- This repository is independent of the React boilerplate and POS reference projects. Never import their source.
- Expo SDK 58, React Native, React, strict TypeScript, Metro, Expo Router. No Vite or separate navigation framework.
- `src/app/` contains thin route files and Router layouts only. Default exports are for routes; reusable modules use named exports.
- Screens live at `src/features/<feature>/<feature>-screen.tsx`. Create feature subfolders only for actual code. Prefer direct imports, kebab-case filenames, `@/` for shared imports, relative imports within features.
- API communication belongs exclusively in `src/api/`: one Axios instance in `axios.ts`, domain operations in `endpoints/*.api.ts`, all API request/response/route/query schemas in `schemas/*.schema.ts`. Never create feature API folders, global `src/schema`, or global `src/contracts`.
- Infer contract types from Zod. `api/types/` is only for types that cannot be inferred. Preserve backend field casing and serialized values. Do not invent endpoints or generic response envelopes.
- Validate requests before sending; request `unknown` responses and call `parseResponse`. Pass TanStack Query's AbortSignal to Axios. No network execution in components or stores. No React, navigation, or stores in HTTP interceptors.
- Domain folders are intentionally absent until a verified backend contract exists. Do not add unused scaffolding.

## State and security

- TanStack Query owns server data; local state owns local interaction; React Hook Form owns forms when introduced. Add Zustand only for genuinely shared client state. Never duplicate server data in stores.
- Queries retry transient failures only; mutations never automatically retry. Do not bypass cancellation or log raw Axios errors/credentials.
- Environment access is centralized in `src/config/env.ts`. EXPO_PUBLIC values are public. No embedded API secrets, browser cookies, localStorage, or Vite variables.
- No authentication currently. Before adding it, verify mobile login/refresh/logout contracts, use SecureStore, hydrate before Router protected routes, coalesce refresh requests, limit replay to once, handle 401 without interceptor navigation, cancel and clear user queries on logout, and clear stored credentials even on server logout failure.

## UI and quality

- Native components and StyleSheet, shared tokens, system appearance, safe areas, scalable text, scrollable content, and at least 48-point touch targets. Do not add web UI packages or custom fonts without need.
- Small functions/components; explicit boundary types; unknown at untrusted boundaries; no any. Memoize only for demonstrated need. Virtualize large lists.
- Use official Expo generators and `npx expo install` for SDK/native packages; npm for ordinary JS. Inspect peer dependencies. Never bypass compatibility with force or legacy-peer-deps.
- Keep generated Metro/TypeScript/Router defaults. No native folders unless required. No empty directories, unused helpers, or speculative stores.
- Colocate Jest tests in `__tests__` outside `src/app`. Test behavior and failure boundaries.

## Commands

- `npm ci`, `npm start`, `npm run ios`, `npm run android`, `npm run web`
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run format:check`
- `npm run check:dependencies`, `npm run doctor`
- Use `npm run format` for intentional formatting. Run relevant checks after changes; never claim a device test unless it ran.
