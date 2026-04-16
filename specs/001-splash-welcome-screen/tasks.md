---
description: "Task list for 001-splash-welcome-screen"
---

# Tasks: Splash Screen & Welcome Page

**Input**: Design documents from `/specs/001-splash-welcome-screen/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: Per the project constitution (Principle II — TDD), tests MUST be written BEFORE
implementation. Test tasks appear before their corresponding implementation tasks in every phase.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallelizable — different files, no dependency on any incomplete task
- **[Story]**: User story label (US1, US2)
- Exact file paths are included in every task description

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Bootstrap the Expo managed project and configure all shared tooling. All tasks in
this phase must complete before any subsequent phase begins.

- [ ] T001 Bootstrap new Expo managed TypeScript project in repo root: `npx create-expo-app@latest . --template blank-typescript` — produces `package.json`, `tsconfig.json`, `app.json`, and initial `App.tsx` scaffold
- [ ] T002 Install all dependencies: `npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-splash-screen` and `npm install zustand @tanstack/react-query` and `npm install --save-dev jest-expo @testing-library/react-native @testing-library/jest-native @types/jest` per quickstart.md §2
- [ ] T003 [P] Set `"main": "expo-router/entry"` in `package.json` to enable Expo Router as the app entry point (quickstart.md §3)
- [ ] T004 [P] Update `tsconfig.json` to extend `expo/tsconfig.base` and add `"strict": true`, `"exactOptionalPropertyTypes": true`, `"paths": { "@/*": ["./src/*"] }` per research R-003
- [ ] T005 [P] Create `jest.config.ts` with `preset: 'jest-expo'`, `setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect']`, `moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' }`, `transformIgnorePatterns` covering all Expo and React Native packages, and `coverageThreshold: { global: { lines: 80 } }` per research R-004
- [ ] T006 [P] Create `.eslintrc.js` extending `@typescript-eslint/recommended` and `plugin:react-hooks/recommended`; create `.prettierrc` with project-standard formatting rules; add `"lint"` and `"typecheck"` scripts to `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared infrastructure that MUST be complete before either user story can begin.
Both US1 and US2 depend on the token schema, asset files, and `app.json` splash configuration.

**⚠️ CRITICAL**: No user story work begins until this phase is complete.

- [ ] T007 Configure `app.json` — set `name: "KEXPNowPlaying"`, `slug: "kexp-now-playing"`, `scheme: "kexpnowplaying"`, `userInterfaceStyle: "dark"`, `splash.image: "./assets/images/splash.png"`, `splash.resizeMode: "contain"`, `splash.backgroundColor: "#000000"`, `ios.bundleIdentifier: "org.kexp.nowplaying"`, `android.package: "org.kexp.nowplaying"`, `android.adaptiveIcon.backgroundColor: "#000000"`, `plugins: ["expo-router", "expo-splash-screen"]` per data-model.md §2
- [ ] T008 [P] Create directory scaffold: `app/`, `src/constants/`, `assets/images/`, `__tests__/screens/`, `__tests__/layouts/`, `__tests__/e2e/`
- [ ] T009 [P] Create `src/constants/tokens.ts` — full typed `const` token object per data-model.md §1: `colors` (brand: onDark `#FFFFFF`, accent `#E8151B`; background: default `#000000`, surface `#111111`; text: primary `#FFFFFF`, secondary `#AAAAAA`), `typography` (size, weight `as const`, lineHeight), `spacing`, `borderRadius`; export `Tokens = typeof tokens`
- [ ] T010 [P] Add placeholder PNG asset files at `assets/images/splash.png`, `assets/images/icon.png`, `assets/images/adaptive-icon.png` (valid PNGs required for Expo prebuild; replace with real KEXP brand assets before any release build)

**Checkpoint**: Foundation complete — US1 and US2 phases may now proceed in parallel.

---

## Phase 3: User Story 1 — App Launch Splash Screen (Priority: P1) 🎯 MVP

**Goal**: Native splash screen (KEXP logo on black) appears immediately on cold launch, holds for
≥1.5 seconds, then dismisses automatically without user interaction. Does not replay when the app
returns from background. Welcome page is the non-backtrackable stack root after dismissal.

**Independent Test**: Cold-launch the app on a simulator. Confirm the splash is visible immediately,
"WELCOME" appears within 3 seconds with no tap, and the splash does not reappear after sending the
app to background and bringing it to the foreground.

### Tests for User Story 1 — MANDATORY (TDD: write first, confirm failing before T013)

> **CONSTITUTION GATE**: T011 and T012 MUST be committed and confirmed failing before T013 begins.

- [ ] T011 [P] [US1] Write Maestro E2E flow `__tests__/e2e/launch.yaml` covering: (1) assert "WELCOME" text is visible within **1 second** of cold launch (SC-001 — native splash fires before JS, assertion confirms handoff speed); (2) assert "WELCOME" text remains visible and fully loaded within 3 seconds without any interaction (FR-001, FR-002, SC-002); (3) send app to background, bring to foreground, assert "WELCOME" still visible and splash has NOT reappeared (FR-003, SC-004); (4) press Android back on welcome screen and assert app exits (FR-008)
- [ ] T012 [P] [US1] Write integration tests `__tests__/layouts/RootLayout.test.tsx` — mock `expo-splash-screen` with jest typed mock factory; use `jest.useFakeTimers()`; assert: (1) `SplashScreen.preventAutoHideAsync` is called at module import time (before any render), (2) `SplashScreen.hideAsync` is called after advancing timers by 1500ms, (3) `SplashScreen.hideAsync` is NOT called again on subsequent re-renders of `RootLayout`; covers FR-002, FR-003

### Implementation for User Story 1

- [ ] T013 [US1] Implement `app/_layout.tsx` — at module scope (outside component): `SplashScreen.preventAutoHideAsync()`; export default `RootLayout`: `useEffect` that calls `setTimeout(() => SplashScreen.hideAsync(), 1500)` and returns a `clearTimeout` cleanup; render `<Stack screenOptions={{ headerShown: false }} />`; per research R-001 and R-006

**Checkpoint**: US1 independently testable. `npx expo start --ios` → cold launch shows splash → welcome page within 3s. Background/foreground → no replay. Android back exits app.

---

## Phase 4: User Story 2 — Welcome Placeholder Page (Priority: P2)

**Goal**: WelcomeScreen renders "WELCOME" text prominently, centred on screen, immediately legible
on all device sizes, readable in both light and dark system colour modes with WCAG AA contrast. Acts
as the non-backtrackable navigation root (Expo Router Stack handles this automatically — YAGNI).

**Independent Test**: Render `<WelcomeScreen />` in RNTL directly. Assert `screen.getByText('WELCOME')` resolves, the element has `accessibilityRole="header"`, no `ScrollView` wraps the root.

### Tests for User Story 2 — MANDATORY (TDD: write first, confirm failing before T015)

> **CONSTITUTION GATE**: T014 MUST be committed and confirmed failing before T015 begins.

- [ ] T014 [US2] Write unit + integration tests `__tests__/screens/WelcomeScreen.test.tsx` covering: (1) renders a `Text` element with content `"WELCOME"` (FR-004); (2) that element has `accessibilityRole="header"` (Constitution Principle V); (3) root container is NOT a `ScrollView` — confirms always-visible layout (FR-005); (4) background colour of root view resolves to `tokens.colors.background.default` (`#000000`) — confirms token usage, not hard-coded literal; (5) "WELCOME" text colour resolves to `tokens.colors.text.primary` (`#FFFFFF`) — confirms WCAG AA 21:1 contrast on dark background (FR-006, SC-005); (6) root container style does NOT set a fixed `height` (uses `flex: 1`) and the `Text` element does NOT set `numberOfLines={1}` — confirms large accessibility font sizes are not clipped (spec edge case #3); covers FR-004, FR-005, FR-006, SC-003, SC-005

### Implementation for User Story 2

- [ ] T015 [US2] Implement `app/index.tsx` — export default `WelcomeScreen`: root `<SafeAreaView>` with `StyleSheet.create` styles using `flex: 1`, `justifyContent: 'center'`, `alignItems: 'center'`, `backgroundColor: tokens.colors.background.default`; child `<Text>` with content `"WELCOME"`, `accessibilityRole="header"`, `fontSize: tokens.typography.size.display`, `fontWeight: tokens.typography.weight.bold`, `color: tokens.colors.text.primary`; all style values via `StyleSheet.create` referencing `tokens` — zero hard-coded literals; covers FR-004, FR-005, FR-006

**Checkpoint**: US2 independently testable. `npm test -- --testPathPattern=WelcomeScreen` → all 5 assertions pass. App shows "WELCOME" centred on black background in both colour modes.

---

## Final Phase: Polish & Cross-Cutting Concerns

**Purpose**: Validate all constitution quality gates before the feature is considered complete
and the PR is ready for review.

- [ ] T016 [P] Run `npx tsc --noEmit` and fix all TypeScript errors until exit code is 0; no `@ts-ignore` suppressions or `as any` casts permitted (Constitution Principle I — SOLID)
- [ ] T017 [P] Run `npx eslint app/ src/ --ext .ts,.tsx` and `npx prettier --check "**/*.{ts,tsx,json}"` and fix all violations until both commands exit cleanly (Constitution Principle I)
- [ ] T018 Run `npm test -- --coverage` and confirm total line coverage ≥ 80%; add tests to existing test files if coverage falls short before submitting PR

---

## Dependencies (Story Completion Order)

```
Phase 1: Setup
T001 → T002 → T003, T004, T005, T006 (parallel)
                          │
                          ▼
              Phase 2: Foundational
              T007 → T008, T009, T010 (parallel)
                          │
               ┌──────────┴──────────┐
               ▼                     ▼
   Phase 3: US1 (P1)        Phase 4: US2 (P2)
   T011, T012 (parallel)    T014
        │                     │
        ▼                     ▼
       T013                  T015
               └──────────┬──────────┘
                           ▼
               Final Phase: T016, T017 (parallel) → T018
```

**US1 and US2 can be developed in parallel** after Phase 2 — they own different files with no shared implementation dependency.

---

## Parallel Execution Examples

**Developer A — US1 path** (after Phase 2 checkpoint):
```
T011 (E2E flow) ─┐
                  ├─→ T013 (implement _layout.tsx)
T012 (unit tests)─┘
```

**Developer B — US2 path** (after Phase 2 checkpoint):
```
T014 (unit tests) → T015 (implement index.tsx)
```

**Both, after merge:**
```
T016 ─┐
       ├─→ T018
T017 ─┘
```

---

## Implementation Strategy

**MVP scope**: Phases 1–3 (T001–T013) deliver a fully functional cold-launch splash experience.
US2 (T014–T015) completes the visible welcome placeholder. Polish (T016–T018) gates the PR.

**Incremental delivery**:
1. After T013 — App launches, splash holds 1.5s, transitions to any screen. Project wiring verified.
2. After T015 — Full user journey: cold launch → splash → "WELCOME" page functional end-to-end.
3. After T018 — Feature is typed, linted, covered ≥80%. Ready for PR.

**Format validation**: All 18 tasks follow `- [ ] T### [P?] [US#?] Description with file path`. ✅
