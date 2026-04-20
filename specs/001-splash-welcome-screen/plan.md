# Implementation Plan: Splash Screen & Welcome Page

**Branch**: `001-splash-welcome-screen` | **Date**: 2026-04-17 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-splash-welcome-screen/spec.md`

## Summary

Implement a native splash-to-welcome launch flow for KEXPNowPlaying using Expo's native splash
screen support and Expo Router's root route. The implementation will use a compatibility-first
toolchain pinned to versions that are known to work together instead of chasing latest releases:
Expo SDK 54.0.33 with React 19.1.0, React Native 0.81.5, Expo Router 6.0.23,
expo-splash-screen 31.0.13, TypeScript 5.9.x, Jest 29.7.0 with jest-expo 54.0.0, React Native
Testing Library 13.3.3, and Maestro for E2E coverage. The feature itself remains intentionally
small: native splash configuration, one root layout, one welcome screen, design tokens, and
test-first validation across unit, integration, and E2E layers.

## Technical Context

**Language/Version**: TypeScript 5.9.x in strict mode; React 19.1.0; React Native 0.81.5 via Expo SDK 54.0.33; Node.js 22 LTS as the proven local and CI baseline  
**Primary Dependencies**: Expo Router 6.0.23, expo-splash-screen 31.0.13, react-native-safe-area-context 5.6.x, react-native-screens 4.16.x, Zustand 5.0.12, TanStack React Query 5.99.0  
**Storage**: N/A  
**Testing**: Jest 29.7.0 + jest-expo 54.0.0, React Native Testing Library 13.3.3, react-test-renderer 19.1.0, Maestro YAML flows  
**Target Platform**: Expo managed mobile app targeting iOS 16+ and Android 10+  
**Project Type**: mobile-app  
**Performance Goals**: Splash visible immediately on cold launch, handoff to welcome page within 3 seconds, no blank-screen flash during launch  
**Constraints**: Compatibility-first version pinning; no unconstrained `@latest` installs; offline-capable; dark-only color scheme; no authentication or network access for this feature  
**Scale/Scope**: 2 app routes (`_layout`, `index`), 3 test artifacts, one design-token module, foundational config for future screens

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Principle | Status |
|------|-----------|--------|
| Tests authored before implementation (TDD — Red-Green-Refactor) | II. Test-Driven Development | ✅ Test tasks for `RootLayout` and `WelcomeScreen` are planned before implementation tasks |
| All three test tiers planned (unit / integration / E2E) | III. Testing Standards | ✅ Unit: `WelcomeScreen`; integration: splash lifecycle in `_layout`; E2E: Maestro cold-launch flow |
| Client state via Zustand; server state via React Query; no cross-contamination | IV. State Management | ✅ No feature state is required, so no alternate state mechanism is introduced |
| No duplicated logic (DRY); no speculative features (YAGNI); single responsibility per module (SOLID-S) | I. Code Quality | ✅ `_layout.tsx` owns splash lifecycle, `index.tsx` owns presentation, `tokens.ts` owns design values |
| Loading, error, and empty states handled on every screen/component | V. UX Consistency | ✅ The splash prevents blank state exposure and the welcome screen is a static loaded state |
| All interactive elements have `accessibilityLabel` + `accessibilityRole` | V. UX Consistency | ✅ No interactive controls are introduced; the heading will expose `accessibilityRole="header"` |
| Style values reference design tokens — no hard-coded literals | V. UX Consistency | ✅ Color and typography values are centralized in `src/constants/tokens.ts` |

*Post-design re-check*: All seven gates still pass after design. The compatibility-first toolchain
decision strengthens the Technology Stack & Constraints section rather than creating any exception.

## Project Structure

### Documentation (this feature)

```text
specs/001-splash-welcome-screen/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Compatibility and implementation decisions
├── data-model.md        # Token schema + splash config shape
├── quickstart.md        # Setup and validation workflow
└── tasks.md             # Task breakdown for implementation
```

### Source Code (repository root)

```text
app/
├── _layout.tsx          # Splash lifecycle + headerless stack root
└── index.tsx            # Welcome screen route

assets/
└── images/
  ├── adaptive-icon.png
  ├── icon.png
  └── splash.png

src/
└── constants/
  └── tokens.ts         # Central design tokens

__tests__/
├── e2e/
│   └── launch.yaml
├── layouts/
│   └── RootLayout.test.tsx
└── screens/
  └── WelcomeScreen.test.tsx

app.json                 # Expo app + splash configuration
package.json             # Pinned dependency manifest + scripts
tsconfig.json            # Strict TypeScript config
jest.config.ts           # Jest / jest-expo setup
eslint.config.mjs        # ESLint flat config
.prettierrc              # Formatting rules
.nvmrc                   # Node 22 baseline
```

**Structure Decision**: Expo Router's `app/` directory is the route tree root. Shared,
non-route code lives under `src/`. Tests mirror the route and feature boundaries under
`__tests__/`. Root configuration files (`app.json`, `package.json`, `tsconfig.json`,
`jest.config.ts`, `eslint.config.mjs`, `.prettierrc`, `.nvmrc`) are intentional deliverables for
this feature because compatibility-first setup is part of the implementation scope.

## Complexity Tracking

No constitution violations require an exception for this feature.
