# React Native + Expo boilerplate

An independent, minimal mobile foundation generated with `create-expo-app --template default@sdk-58`. Expo SDK 58, React Native 0.88, React 19.3, strict TypeScript, Expo Router, and Metro. Native components and StyleSheet provide a safe-area-aware, scrollable home screen and not-found recovery, with system light/dark appearance.

No business features, backend endpoints, authentication, or persistent client state are assumed. The home screen works without an API. The API transport is ready for verified backend contracts; endpoint and schema directories are created with the first real operation.

## Run

Use Node 24 LTS (`.nvmrc` pins the tested 24.13.0), npm, and the committed lockfile:

```sh
nvm use
npm ci
cp .env.example .env.local
npm start
npm run ios
npm run android
npm run web
```

The native commands open an **already installed compatible development build** on a simulator/device. They do not generate native projects or build a binary. `expo-dev-client` is included because the SDK 58 release recommends development builds during Expo Go rollout. Check [Expo Go availability](https://expo.dev/go) for your device; if SDK 58 is supported, `npx expo start --go` is also available. Do not silently downgrade the project to match an older Expo Go app.

For native development, install Xcode and an iOS simulator runtime on macOS or Android Studio and an emulator. A physical device needs LAN access to Metro. No `ios/` or `android/` folders are committed or generated here.

## Structure

```text
assets/                  Generated launcher/splash assets
src/
  app/                   Router layouts and thin routes only
  api/                   Single Axios instance, normalized errors, Zod boundaries
  components/layout/     Shared safe-area/scrolling screen container
  config/                Validated public runtime configuration
  features/home/         Home screen at feature root
  features/navigation/   Not-found screen
  hooks/                 Shared system-theme hook
  providers/             App shell and mobile Query lifecycle integration
  theme/                 Shared colors and spacing
  __tests__/             Route/provider integration test
```

Tests for API, configuration, and query policies are colocated under their modules' `__tests__/`. There are no empty scaffold folders or dependencies on either reference repository. `AGENTS.md` records the ongoing architecture and package rules.

## Environment

`src/config/env.ts` is the only runtime environment reader. Expo statically substitutes `process.env.EXPO_PUBLIC_API_BASE_URL`. Every bundled value is public: never include client secrets, private API keys, signing material, or credentials.

- Development: set the optional URL in ignored `.env.local`. Use your machine's LAN address for a physical device; `localhost` refers to the device itself. Local HTTP is accepted only in development; native transport policies may still require HTTPS.
- Staging/production: set the same public variable in the corresponding EAS environment before building or exporting. Use HTTPS. Do not overload `NODE_ENV` to select an API server.
- Missing configuration is valid for the offline shell; the first attempted request fails with a `configuration` error. Invalid supplied URLs fail during application initialization. Credentials, query strings, fragments, and unsupported protocols are rejected.
- Restart Metro after configuration changes. Release values are bundled at build/export time, not fetched from an editable server-side environment at runtime.

## Centralized API contracts

`src/api/axios.ts` is the only HTTP transport. It sets JSON headers, a 15-second timeout, relative backend paths, and sanitized errors. It never imports React, stores, or navigation and never automatically refreshes or retries requests. Endpoint functions use its named `api` export.

When the backend is documented:

1. Add `src/api/schemas/<domain>.schema.ts` containing exact request, route-parameter, query-parameter, and response schemas. Use camelCase schema constants and `z.input`/`z.output`/`z.infer` types. Keep serialized backend casing unchanged. Use `.passthrough()` where additive response fields should survive validation; model actual nullable/optional fields precisely.
2. Add `src/api/endpoints/<domain>.api.ts`. Validate outgoing values with `parseRequest`, encode validated path segments, and pass the supplied `AbortSignal` to the shared Axios instance. Receive response data as `unknown` and return `parseResponse(responseSchema, response.data)`.
3. Put only non-inferable API-specific types in `src/api/types/`, when needed. Never create `src/schema`, `src/contracts`, or feature-level API implementations.
4. Add a feature query hook using `useQuery` and `queryFn: ({ signal }) => domainOperation(input, signal)`. Include every scope/filter in stable query keys. Mutations call domain operations and invalidate relevant query-key prefixes.
5. Test the documented contract and error cases with an Axios adapter fixture; do not make unit tests depend on a running server. Implement loading, empty, error/retry, and populated states when adding server-backed UI.

`parseRequest` and `parseResponse` convert Zod failures into predictable errors without retaining payloads. `ApiError` distinguishes configuration, invalid request, malformed response, unauthorized, HTTP status, timeout, network, cancellation, and unexpected failures. Do not expose raw Axios errors or server bodies in logs/UI. Cancellation is not a user-facing failure. HTTP 401 is surfaced without navigation side effects; it is never retried by the query defaults.

There are deliberately no auth/users endpoint stubs or invented common response envelopes. Add `auth.api.ts` and `users.api.ts` only once those contracts are verified.

## Features and state

Create `src/features/<name>/<name>-screen.tsx` with a named screen export and a thin default-export route under `src/app/`. Add hooks/components/forms only as the feature needs them. Prefer direct imports and kebab-case filenames; shared imports use `@/`, nearby feature modules use relative imports.

- TanStack Query owns server state. Defaults: one-minute freshness, five-minute inactive cache, at most two retries for network/timeouts/5xx, no automatic mutation retry. `expo-network` reports native connectivity; AppState reports foreground/background state. Web keeps Query's built-in browser listeners. All native listeners are cleaned up.
- React state owns local interactions. Add Zustand only when genuinely shared client state exists; do not copy query data into a store.
- Add React Hook Form and `@hookform/resolvers` together with the first real form. Form-only schemas belong with the form; HTTP contract schemas always remain under `src/api/schemas`.
- No persisted cache or preferences are included. Add AsyncStorage only for non-sensitive preferences.

### Authentication extension boundary

Authentication is not implemented. Before adding it, verify the mobile backend's login, refresh, expiry, revocation, and logout contracts; do not copy the reference web client's cookie refresh flow. Install SecureStore for credentials, keep session state separate, and hydrate before resolving Expo Router protected routes. Use one in-flight refresh promise, replay at most once, and never intercept the refresh call into a refresh loop. Navigation belongs in the session/router layer. On logout, immediately stop authorized work, cancel requests, clear user-specific Query data and credentials, and prevent late refresh responses from restoring the old session. Local cleanup must complete even if backend logout fails. Add tests for these races when implementing the actual contract.

## Dependencies and rationale

Versions below are selected by the SDK template/`expo install` or checked against the installed peer tree. `package-lock.json` records exact transitive versions.

| Direct runtime packages                                                                                                      | Purpose and selection                                                                           |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `expo ~58.0.19`, `react 19.3.0`, `react-native 0.88.0`                                                                       | Official SDK framework/runtime pairing; no custom Metro or native projects.                     |
| `expo-router ~58.0.26`                                                                                                       | Generated file-based routing; no competing router.                                              |
| `expo-constants ~58.0.13`, `expo-linking ~58.0.14`, `react-native-screens ~4.30.0`, `react-native-safe-area-context ~5.10.1` | Router/runtime integration, native screens and safe areas.                                      |
| `expo-splash-screen ~58.0.11`, `expo-status-bar ~58.0.4`, `expo-system-ui ~58.0.6`                                           | Generated launch screen, readable status bar, automatic native appearance.                      |
| `expo-font ~58.0.10`                                                                                                         | Retained Expo runtime dependency; no custom fonts are loaded.                                   |
| `expo-dev-client ~58.0.15`                                                                                                   | Supported native development-build workflow during SDK 58 Expo Go rollout.                      |
| `expo-network ~58.0.4`                                                                                                       | Official Expo connectivity integration; avoids also installing NetInfo.                         |
| `@tanstack/react-query ^5.105.0`                                                                                             | Server cache, deduplication, lifecycle-aware refetch and mutations; not a general client store. |
| `axios ^1.21.0`                                                                                                              | Required centralized transport, interceptors, timeout, AbortSignal support.                     |
| `zod ^4.6.7`                                                                                                                 | Runtime request/response validation and inferred types.                                         |
| `react-dom 19.3.0`, `react-native-web ~0.21.4`                                                                               | Generated optional web preview and static export; native UI remains portable.                   |

| Development packages                                       | Purpose and selection                                                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `typescript ~6.0.3`, `@types/react ~19.3.0`                | SDK-compatible strict compilation.                                                                     |
| `eslint ^9.0.0`, `eslint-config-expo ~58.0.4`              | Installed/configured by `expo lint`; uses the supported Expo configuration.                            |
| `prettier ^3.9.10`                                         | Formatting only, separate from lint correctness checks.                                                |
| `jest ~30.5.2`, `jest-expo ~58.0.12`, `@types/jest 30.0.0` | SDK-compatible unit/native-mock testing.                                                               |
| `@testing-library/react-native ^14.1.0`                    | Behavior-based rendering and Expo Router integration tests; compatible with this SDK's async renderer. |

Intentionally excluded as direct dependencies: Zustand (no shared client state), React Hook Form/resolvers (no form), SecureStore (no credentials), AsyncStorage (no preferences), NetInfo (Expo Network already handles connectivity), NativeWind/web UI libraries (native StyleSheet suffices), Expo Image (no image content), Sentry (needs an actual monitoring project), Maestro (no native business flow or installed device runtime), Reanimated/Worklets/Gesture Handler (no custom animations/gestures). Router still resolves some animation/gesture packages transitively; removing the direct entries does not remove its internal dependency requirements.

## Quality checks

```sh
npm run typecheck
npm run lint
npm test
npm run test:watch
npm run format:check
npm run format              # intentionally rewrite formatting
npm run check:dependencies
npm run doctor
npx expo export --platform all
```

Tests cover malformed contracts, field casing, error redaction, HTTP/network/timeout normalization, cancellation, external-URL rejection, configuration, query retry policy/cache isolation, and initial routing with the actual providers. Native platform bridges are mocked in Jest; passing tests or exports do not prove successful native device execution.

## EAS builds

EAS is intentionally not linked to someone else's account or a fabricated project ID. When ready, set your unique app name, scheme, icons, iOS bundle identifier, and Android package, then use the official CLI:

```sh
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --profile development --platform ios
npx eas-cli@latest build --profile development --platform android
```

`build:configure` creates the real `eas.json` and project linkage. Set the generated development/preview/production profiles' `environment` to development/preview/production respectively. Configure `EXPO_PUBLIC_API_BASE_URL` in each EAS environment, install the development binary, then run `npm start`. Production signing, Apple/Google accounts, store metadata, and credentials are project-owner setup. No cloud build or upload was performed here.

## Validation and known limits

On 2026-10-27: SDK 58 was verified against the official release notes and npm tags; the project was scaffolded using `default@sdk-58`. Expo compatibility check passed and Expo Doctor reported **20/20** checks. iOS, Android, and web production bundles exported successfully. TypeScript, lint (zero warnings), Prettier, and all 18 tests in four suites passed. Metro started on port 8091 and served HTTP 200 with the expected home-screen HTML. Browser automation timed out, so browser visual inspection is unverified. The initial route and providers are covered by Jest; no simulator runtime was installed, so native execution is not claimed.

`npm audit` reports three high-severity entries along one chain: Expo → Expo CLI → transitive Zod 3.25.76 ([GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)). The application uses Zod 4.6.7. The CLI requires Zod 3; forcing Zod 4 could break it, and npm's offered fix downgrades Expo to SDK 54. No forced override or downgrade was applied. Track an upstream SDK/CLI fix before release. Expo's generated ESLint 9 selection also emits an upstream end-of-support notice; retain SDK compatibility until Expo supports a replacement.

References: [SDK 58 release](https://expo.dev/changelog/sdk-58), [create-expo-app](https://docs.expo.dev/more/create-expo/), [native Query integration](https://tanstack.com/query/latest/docs/framework/react/react-native), [Expo testing](https://docs.expo.dev/develop/unit-testing/).
