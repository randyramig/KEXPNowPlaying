# Research: Splash Screen & Welcome Page

**Phase**: 0 — Pre-design research
**Branch**: `001-splash-welcome-screen`
**Date**: 2026-04-15

---

## R-001: expo-splash-screen with Expo Router — Best Practices

### Decision
Use `expo-splash-screen` v0.29+ with the `preventAutoHideAsync` / `hideAsync` lifecycle pattern, controlled from the Expo Router root `_layout.tsx`. The splash image and background colour are configured statically in `app.json`.

### Rationale
- The native splash appears before the JavaScript bundle loads, satisfying FR-001 and SC-001 with zero React render latency.
- Controlling hide from `_layout.tsx` gives access to the Expo Router lifecycle (font loading, asset preloading) before revealing the UI.
- `SplashScreen.preventAutoHideAsync()` must be called **at module scope** (outside the component function) in `_layout.tsx` to prevent the splash from auto-hiding before the `useEffect` runs.

### Implementation Pattern
```tsx
// app/_layout.tsx
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { useEffect } from 'react';

SplashScreen.preventAutoHideAsync(); // module-scope call

export default function RootLayout() {
  useEffect(() => {
    const timer = setTimeout(() => {
      SplashScreen.hideAsync();
    }, 1500); // minimum 1.5s display (FR-002)
    return () => clearTimeout(timer);
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}
```

### Alternatives Considered
- **Custom animated in-app screen**: Rejected — requires JS bundle load before first frame; cannot satisfy SC-001 on slow devices; violates FR-007.
- **`SplashScreen.hideAsync()` on mount without delay**: Rejected — violates FR-002 (minimum 1.5s display duration).

---

## R-002: Expo Router v4 File-Based Routing — Root Screen as Non-Backtrackable Root

### Decision
`app/index.tsx` is the root route (`/`) within a `<Stack>` navigator defined in `app/_layout.tsx`. Expo Router's `<Stack>` treats the first entry as the stack root — pressing device back at the root exits the app on Android by default, satisfying FR-008 without any additional configuration.

### Rationale
- Expo Router v3+ uses a `<Stack>` navigator that maps directly to React Navigation's `NativeStackNavigator`. The root route has no parent to navigate back to, so Android's back button triggers the OS app-exit behaviour automatically.
- No custom `BackHandler` override is needed for this feature (YAGNI).

### Alternatives Considered
- **Manual `BackHandler.addEventListener`**: Rejected — unnecessary; the default Stack root behaviour already satisfies FR-008.
- **Using `<Tabs>` as root navigator**: Rejected — tab navigation is not needed for this feature and would add speculative complexity.

---

## R-003: TypeScript Strict Mode — Expo Project Setup

### Decision
Bootstrap with `npx create-expo-app@latest --template` (blank TypeScript template). The generated `tsconfig.json` extends `expo/tsconfig.base`. Add `"strict": true` and `"exactOptionalPropertyTypes": true` manually to the `compilerOptions` override block.

### Rationale
- The Expo TS base config enables `jsx: react-jsx` and module resolution appropriate for React Native — no need to replicate those settings manually.
- `"strict": true` enables: `strictNullChecks`, `strictFunctionTypes`, `strictBindCallApply`, `noImplicitAny`, `noImplicitThis`.
- `"exactOptionalPropertyTypes": true` prevents assigning `undefined` to optional props, catching a common React Native style-prop bug early.

### Alternatives Considered
- **Manual tsconfig from scratch**: Rejected — `expo/tsconfig.base` is maintained by the Expo team and tracks React Native's TypeScript requirements automatically.

---

## R-004: Testing Stack — Jest + RNTL + Maestro

### Decision
- **Unit/Integration**: `jest-expo` preset + `@testing-library/react-native` v13+ + `@testing-library/jest-native` matchers.
- **E2E**: Maestro (YAML flow files). Detox is the alternative but requires more native configuration; Maestro's zero-setup model is appropriate for an Expo managed workflow.

### Rationale
- `jest-expo` handles Expo module mocking (including `expo-splash-screen`, `expo-font`) out of the box, eliminating manual mock setup for Expo SDK APIs.
- RNTL's `render` + `screen.getByText` / `screen.getByRole` pattern mirrors how a user perceives the UI, aligning with the TDD ethos.
- Maestro flows are device-agnostic YAML — no Detox configuration, no native build step for CI.

### `jest.config.ts` Pattern
```ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'jest-expo',
  setupFilesAfterFramework: ['@testing-library/jest-native/extend-expect'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)/)',
  ],
};

export default config;
```

### Alternatives Considered
- **Detox for E2E**: Rejected — requires ejecting to bare workflow or complex Prebuild config; heavy maintenance. Maestro satisfies the same E2E requirement with simpler setup.
- **Vitest**: Rejected — limited React Native support; `jest-expo` is the de facto standard for Expo projects.

---

## R-005: Design Tokens — Structure and KEXP Brand Palette

### Decision
Centralise all design values in `src/constants/tokens.ts` as a typed `const` object exported as `tokens`. Colours, typography scales, and spacing are all co-located in one file — split into separate files only when the token count exceeds maintainability (YAGNI).

### KEXP Brand Colours (sourced from kexp.org)
| Token | Value | Usage |
|-------|-------|-------|
| `colors.brand.splashBackground` | `#000000` | Splash screen background |
| `colors.brand.primary` | `#FFFFFF` | Primary text on dark background |
| `colors.brand.accent` | `#E8151B` | KEXP red accent |
| `colors.background.default` | `#000000` | Default screen background |
| `colors.text.primary` | `#FFFFFF` | Primary text |
| `colors.text.secondary` | `#AAAAAA` | Secondary/muted text |

### Rationale
- A single `tokens.ts` file is the minimal structure that satisfies Constitution Principle V (design tokens) without over-engineering for a 1-screen feature.
- Exporting a typed `const` object (rather than individual constants) allows destructuring at import sites and enables future tree-shaking.

### Alternatives Considered
- **StyleSheet.create with inline values**: Rejected — violates Constitution Principle V (no hard-coded literal style values).
- **Separate `colors.ts`, `typography.ts`, `spacing.ts`**: Rejected — YAGNI for current scope; refactor when token count warrants it.

---

## R-006: SplashScreen Minimum Display Duration — Implementation Approach

### Decision
Implement the 1.5-second minimum display duration using a `setTimeout` inside the `useEffect` in `_layout.tsx`. The `SplashScreen.hideAsync()` call is deferred by the timer.

### Rationale
- For this feature, there are no fonts or heavy assets to load. Without an artificial delay, `hideAsync()` would fire almost immediately, violating FR-002.
- A `setTimeout` is the simplest correct mechanism. It is cancelable (cleanup in `useEffect` return), testable (Jest fake timers), and observable.
- Future features that add font loading can replace the raw `setTimeout` with `Promise.all([loadFonts(), minDelay])` without changing the architectural pattern.

### Alternatives Considered
- **`useFonts` hook with no delay**: Rejected — would hide splash too quickly on fast devices, violating FR-002's 1.5s minimum.
- **Animated splash timer via `Animated.timing`**: Rejected — in-app animation cannot start before the native splash dismisses; this is a native timing concern, not an animation concern.
