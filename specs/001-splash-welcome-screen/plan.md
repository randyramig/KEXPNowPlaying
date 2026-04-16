# Implementation Plan: Splash Screen & Welcome Page

**Branch**: `001-splash-welcome-screen` | **Date**: 2026-04-15 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-splash-welcome-screen/spec.md`

## Summary

On every cold launch, KEXPNowPlaying displays a native splash screen (KEXP logo centred on a black background) via `expo-splash-screen`. After a minimum 1.5-second display, the splash is dismissed and the user lands on a "WELCOME" placeholder screen — set as the non-backtrackable navigation root using Expo Router's file-based `<Stack>` navigator. No network access, authentication, or external state is required. The full project foundation (TypeScript strict, Expo SDK 52+, Zustand, React Query, Jest + RNTL, Maestro) is initialised in this feature.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode) — React Native 0.76+ via Expo SDK 52+  
**Primary Dependencies**: Expo Router v4, expo-splash-screen v0.29+, Zustand ^4.x, TanStack React Query ^5.x, jest-expo, @testing-library/react-native v13+, Maestro (E2E)  
**Storage**: N/A  
**Testing**: jest-expo preset + React Native Testing Library (unit/integration); Maestro YAML flows (E2E)  
**Target Platform**: iOS 16+, Android 10 (API 29+) — Expo managed workflow  
**Project Type**: mobile-app  
**Performance Goals**: Splash visible within 1 second of cold launch (SC-001); full transition to welcome page within 3 seconds (SC-002)  
**Constraints**: Offline-capable (no network required for this feature); WCAG AA contrast on all text; no authentication required  
**Scale/Scope**: 2 screens (native splash config + WelcomeScreen); foundational project setup for all future features

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Principle | Status |
|------|-----------|--------|
| Tests authored before implementation (TDD — Red-Green-Refactor) | II. Test-Driven Development | ✅ Task sequencing in `tasks.md` will place test tasks before implementation tasks |
| All three test tiers planned (unit / integration / E2E) | III. Testing Standards | ✅ Unit: RNTL screen test; Integration: `_layout` splash lifecycle; E2E: Maestro launch flow |
| Client state via Zustand; server state via React Query; no cross-contamination | IV. State Management | ✅ No state needed for this feature (YAGNI). Zustand + React Query initialised at project level only |
| No duplicated logic (DRY); no speculative features (YAGNI); single responsibility per module (SOLID-S) | I. Code Quality | ✅ Two files: `_layout.tsx` (splash lifecycle) and `index.tsx` (welcome screen). No shared components needed |
| Loading, error, and empty states handled on every screen/component | V. UX Consistency | ✅ WelcomeScreen is a static screen with no async data — the "loaded" state is the only reachable state. The splash natively prevents blank-screen flash (FR-007) |
| All interactive elements have `accessibilityLabel` + `accessibilityRole` | V. UX Consistency | ✅ No interactive elements on WelcomeScreen. "WELCOME" text will have `accessibilityRole="header"` |
| Style values reference design tokens — no hard-coded literals | V. UX Consistency | ✅ `src/constants/tokens.ts` defines all colours, typography, spacing. See data-model.md |

*Post-design re-check*: All 7 gates still pass after Phase 1 design. No complexity violations to track.

## Project Structure

### Documentation (this feature)

```text
specs/001-splash-welcome-screen/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0 research
├── data-model.md        # Phase 1 design tokens + app.json schema
├── quickstart.md        # Phase 1 setup guide
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (/speckit.tasks — NOT yet created)
```

### Source Code (repository root)

```text
app/
  _layout.tsx            # Root layout: SplashScreen.preventAutoHideAsync() at module
                         # scope + useEffect timer (1.5s) + SplashScreen.hideAsync()
                         # + <Stack screenOptions={{ headerShown: false }} />
  index.tsx              # WelcomeScreen: displays "WELCOME" text, navigation root

assets/
  images/
    splash.png           # KEXP logo (1284×2778px recommended) on transparent bg
    icon.png             # App icon
    adaptive-icon.png    # Android adaptive icon foreground

src/
  constants/
    tokens.ts            # Design tokens: colors, typography, spacing, borderRadius

__tests__/
  screens/
    WelcomeScreen.test.tsx   # TDD: unit + integration tests (WRITE FIRST)
  e2e/
    launch.yaml              # Maestro E2E flow (WRITE FIRST)
```

**Structure Decision**: Expo Router file-based routing. `app/` is the route tree root. `src/` holds all non-route source (constants, future stores, hooks, components). Tests under `__tests__/` mirroring source structure.

## Complexity Tracking

*No constitution violations — no entries required.*

