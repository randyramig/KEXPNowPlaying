---
description: "Task list for 001-splash-welcome-screen"
---

# Tasks: Splash Screen & Welcome Page

**Input**: Design documents from `/specs/001-splash-welcome-screen/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Tests**: Per the project constitution (Principle II — TDD), tests MUST be written BEFORE
implementation. Test tasks MUST appear before their corresponding implementation tasks within each
user story phase.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Parallelizable — different files, no dependency on any incomplete task
- **[Story]**: User story label (US1, US2)
- Exact file paths are included in every task description

---

## Phase 1: Setup (Compatibility-First Project Initialization)

**Purpose**: Establish the pinned, proven toolchain and shared project configuration before any
feature code is written.

- [x] T001 Create `.nvmrc` with the Node 22 LTS baseline and restore the pinned dependency manifest in `package.json` using the compatibility-first stack from `specs/001-splash-welcome-screen/plan.md`
- [x] T002 Run `npm install` from the pinned `package.json` to create `package-lock.json` and verify the repository is using the locked Expo SDK 54 / React 19 / Jest 29 toolchain from `specs/001-splash-welcome-screen/research.md`
- [x] T003 Update `package.json` to use `"main": "expo-router/entry"` and add compatibility-safe scripts for `start`, `android`, `ios`, `web`, `test`, `test:coverage`, `lint`, and `typecheck`
- [x] T004 [P] Update `tsconfig.json` to extend `expo/tsconfig.base` with `"strict": true`, `"exactOptionalPropertyTypes": true`, and the `@/*` alias for `src/*`
- [x] T005 [P] Create `jest.config.ts` with the `jest-expo` preset, `@/*` module mapping, coverage collection for `app/` and `src/`, and the 80% global line threshold aligned to Jest 29 / `jest-expo` 54
- [x] T006 [P] Create `eslint.config.mjs` and `.prettierrc` for TypeScript, React Hooks, and formatting rules referenced by the compatibility-first workflow in `specs/001-splash-welcome-screen/quickstart.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Complete the shared splash, routing, token, and asset foundations that both user
stories depend on.

**⚠️ CRITICAL**: No user story work begins until this phase is complete.

- [x] T007 Configure `app.json` with the KEXP splash metadata and Expo Router plugins: `name`, `slug`, `scheme`, `userInterfaceStyle`, `splash.image`, `splash.resizeMode`, `splash.backgroundColor`, `ios.bundleIdentifier`, `android.package`, `android.adaptiveIcon.backgroundColor`, `plugins`
- [x] T008 [P] Create the directory scaffold `app/`, `src/constants/`, `assets/images/`, `__tests__/e2e/`, `__tests__/layouts/`, and `__tests__/screens/`
- [x] T009 [P] Create `src/constants/tokens.ts` with the typed token schema from `specs/001-splash-welcome-screen/data-model.md` including `colors`, `typography`, `spacing`, and `borderRadius`
- [x] T010 [P] Add placeholder image assets at `assets/images/splash.png`, `assets/images/icon.png`, and `assets/images/adaptive-icon.png` so Expo splash and icon config resolve correctly during local runs and CI

**Checkpoint**: Foundation complete — User Story 1 and User Story 2 can now proceed in parallel.

---

## Phase 3: User Story 1 - App Launch Splash Screen (Priority: P1) 🎯 MVP

**Goal**: Display the native branded splash screen on every cold launch, hold it for at least 1.5
seconds, then transition to the welcome page without replaying on background resume.

**Independent Test**: Cold-launch the app and confirm the splash appears immediately, transitions
to `WELCOME` within 3 seconds, and does not replay after background/foreground cycles.

### Tests for User Story 1 (MANDATORY — TDD: write first, verify failing before implementing)

> **CONSTITUTION GATE**: T011 and T012 MUST be committed and confirmed failing BEFORE T013 begins.

- [x] T011 [P] [US1] Write the Maestro cold-launch and foreground-resume flow in `__tests__/e2e/launch.yaml` covering: (1) assert the splash screen is visible as the first visible screen and the `WELCOME` text becomes visible within **1 second** of cold launch (SC-001 handoff verification); (2) assert the automatic transition from splash to welcome completes within **3 seconds** without any user interaction (FR-001, FR-002, SC-002); (3) repeat **10 consecutive** background/foreground cycles and assert the splash does NOT reappear while `WELCOME` remains the visible landing screen (FR-003, SC-004); (4) press Android back on the welcome screen and assert the app exits (FR-008)
- [x] T012 [P] [US1] Write integration tests in `__tests__/layouts/RootLayout.test.tsx` that verify: (1) `SplashScreen.preventAutoHideAsync()` runs at module scope before render, (2) `SplashScreen.hideAsync()` is deferred by 1500ms, (3) `SplashScreen.hideAsync()` is not called again on re-render, and (4) the root layout does not expose an intermediate blank state before the welcome route is ready, preserving native splash visibility until the first screen can render; covers FR-002, FR-003, FR-007

### Implementation for User Story 1

- [x] T013 [US1] Implement `app/_layout.tsx` with module-scope `SplashScreen.preventAutoHideAsync()`, a 1500ms `setTimeout` calling `SplashScreen.hideAsync()`, cleanup via `clearTimeout`, and a root `<Stack screenOptions={{ headerShown: false }} />`

**Checkpoint**: User Story 1 is independently testable with native splash launch behavior working.

---

## Phase 4: User Story 2 - Welcome Placeholder Page (Priority: P2)

**Goal**: Render a centered, accessible `WELCOME` placeholder page using design tokens and no
hard-coded visual values.

**Independent Test**: Render the screen directly in RNTL and confirm `WELCOME` is visible, exposed
as a header, centered without scrolling, and styled from tokens on a black background.

### Tests for User Story 2 (MANDATORY — TDD: write first, verify failing before implementing)

> **CONSTITUTION GATE**: T014 MUST be committed and confirmed failing BEFORE T015 begins.

- [x] T014 [US2] Write unit and integration tests in `__tests__/screens/WelcomeScreen.test.tsx` covering `WELCOME` text rendering, `accessibilityRole="header"`, no `ScrollView`, token-based background and text colors, `flex: 1`, and no `numberOfLines={1}` clipping

### Implementation for User Story 2

- [x] T015 [US2] Implement `app/index.tsx` as `WelcomeScreen` using `SafeAreaView`, `Text`, `StyleSheet.create`, `tokens.colors.background.default`, `tokens.colors.text.primary`, and `tokens.typography.size.display` with no hard-coded style literals

**Checkpoint**: User Story 2 is independently testable and the splash handoff lands on a compliant
welcome screen.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validate the constitution quality gates and the compatibility-first stack before the
feature is considered complete.

- [x] T016 [P] Run `npm run typecheck` and fix all TypeScript errors across `app/`, `src/`, and tests until the command exits cleanly
- [x] T017 [P] Run `npm run lint` and `npx prettier --check "**/*.{ts,tsx,json,mjs}"` and fix all linting and formatting violations
- [x] T018 Run `npm run test:coverage` and confirm the global line coverage remains at or above 80%; add tests to the existing files if the threshold is not met

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Starts immediately and establishes the pinned toolchain.
- **Foundational (Phase 2)**: Depends on Setup completion and blocks both user stories.
- **User Stories (Phases 3-4)**: Depend on Foundational completion; US1 and US2 can then proceed in parallel.
- **Polish (Phase 5)**: Depends on both user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after Phase 2 and does not depend on User Story 2.
- **User Story 2 (P2)**: Starts after Phase 2 and does not depend on User Story 1.

### Within Each User Story

- Tests MUST be written and confirmed failing before implementation.
- Root layout tests precede splash implementation.
- Welcome screen tests precede welcome screen implementation.
- Final validation runs after both stories are complete.

### Parallel Opportunities

- T004, T005, and T006 can run in parallel after T003.
- T008, T009, and T010 can run in parallel after T007.
- T011 and T012 can run in parallel inside User Story 1.
- After Phase 2, User Story 1 and User Story 2 can be executed in parallel by different developers.
- T016 and T017 can run in parallel before T018.

---

## Parallel Example: User Story Execution

```bash
# User Story 1 test-first work in parallel:
Task: "Write the Maestro cold-launch and foreground-resume flow in __tests__/e2e/launch.yaml"
Task: "Write integration tests in __tests__/layouts/RootLayout.test.tsx"

# After foundation, User Story 2 can proceed independently:
Task: "Write unit and integration tests in __tests__/screens/WelcomeScreen.test.tsx"
Task: "Implement app/index.tsx as WelcomeScreen"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Validate cold-launch splash behavior independently

### Incremental Delivery

1. Setup + Foundational produce a reproducible, pinned project baseline.
2. User Story 1 delivers the native splash launch experience.
3. User Story 2 delivers the visible placeholder landing screen.
4. Polish validates type safety, linting, formatting, and coverage.

### Parallel Team Strategy

1. Team completes Setup + Foundational together.
2. Developer A handles User Story 1 while Developer B handles User Story 2.
3. Shared validation happens after both stories merge.

---

## Notes

- [P] tasks use different files and avoid unfinished-task dependencies.
- The task list is intentionally compatibility-first: restore and use pinned versions rather than adopting newer package releases during feature work.
- Each user story remains independently implementable and testable.
- **Format validation**: All 18 tasks follow `- [ ] T### [P?] [US#?] Description with file path`. ✅
