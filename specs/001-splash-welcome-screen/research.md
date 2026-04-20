# Research: Splash Screen & Welcome Page

**Phase**: 0 — Pre-design research
**Branch**: `001-splash-welcome-screen`
**Date**: 2026-04-17

---

## R-001: Compatibility-First Toolchain Matrix

### Decision
Use a stack pinned to versions already proven to work together for this repository instead of
adopting newest available releases:

| Tool | Chosen Version | Why This Version |
|------|----------------|------------------|
| Node.js | 22 LTS baseline | Stable LTS baseline for Expo and Jest tooling; avoids adopting newest runtime by default |
| Expo | `~54.0.33` | Matches the managed workflow currently targeted by the feature |
| React | `19.1.0` | Expo SDK 54-compatible React version |
| React Native | `0.81.5` | Expo SDK 54-compatible React Native version |
| TypeScript | `~5.9.2` | Current strict-mode TypeScript compatible with Expo SDK 54 |
| Expo Router | `~6.0.23` | Expo SDK 54-compatible router release |
| expo-splash-screen | `~31.0.13` | SDK-aligned splash implementation |
| Jest | `^29.7.0` | Compatible with `jest-expo` 54.x |
| jest-expo | `~54.0.0` | Must match Expo SDK major |
| RNTL | `^13.3.3` | Compatible with React 19 and this Jest/Expo stack |
| react-test-renderer | `^19.1.0` | Must match React 19.1.0 |

### Rationale
- The constitution requires favoring proven compatibility over latest-version churn.
- Expo-managed projects are especially sensitive to version alignment across Expo SDK, React,
  React Native, router, and test tooling.
- Jest must stay aligned with the major range expected by `jest-expo`; upgrading Jest alone creates
  avoidable breakage.

### Alternatives Considered
- **Use latest stable versions across all packages**: Rejected — violates the constitution's
  compatibility-first rule and increases risk of Expo/Jest incompatibilities.
- **Allow per-developer local version drift**: Rejected — undermines reproducibility in CI and
  code review.

---

## R-002: Native Splash with Expo Router

### Decision
Use Expo's native splash screen via `expo-splash-screen` and control dismissal from
`app/_layout.tsx` with a module-scope `preventAutoHideAsync()` and a 1.5-second minimum delay
before `hideAsync()`.

### Rationale
- Native splash support is the only approach that guarantees first-frame visibility before the JS
  bundle is ready.
- The root layout is the correct lifecycle boundary for coordinating splash visibility with the
  first route.
- The module-scope call prevents an auto-hide race before React effects run.

### Alternatives Considered
- **Custom in-app splash screen**: Rejected — cannot guarantee FR-001 or FR-007 because JS must
  already be running.
- **Immediate `hideAsync()` on mount**: Rejected — violates the 1.5-second minimum display rule.

---

## R-003: Navigation Root and Back Behavior

### Decision
Use Expo Router's root `app/index.tsx` route inside a single root `<Stack>` in `app/_layout.tsx`.
The welcome screen remains the non-backtrackable navigation root.

### Rationale
- Expo Router's root route already satisfies the Android back-button requirement without custom
  back handling.
- This keeps the launch flow minimal and avoids speculative navigation complexity.

### Alternatives Considered
- **Manual `BackHandler` logic**: Rejected — unnecessary for a root stack screen.
- **Tabs or nested navigators**: Rejected — no current requirement justifies them.

---

## R-004: Testing Stack and Execution Policy

### Decision
Use:
- **Unit/Integration**: `jest` 29.7.0 + `jest-expo` 54.x + `@testing-library/react-native` 13.3.3
- **E2E**: Maestro YAML flows
- **Renderer**: `react-test-renderer` 19.1.0 to match React 19.1.0

Run tests through npm scripts rather than raw Jest binaries so any required Node runtime flags are
applied consistently.

### Rationale
- `jest-expo` is the supported Expo testing preset, but it depends on matching the Expo SDK major
  and compatible Jest internals.
- RNTL provides behavior-focused assertions aligned with the constitution's TDD and testing rules.
- Maestro provides low-friction end-to-end coverage without introducing bare-workflow complexity.

### Alternatives Considered
- **Jest 30 with Expo 54**: Rejected — not the proven pairing for this stack.
- **Detox**: Rejected — heavier native setup for no additional value on this feature.
- **Vitest**: Rejected — weaker support for Expo/React Native integration.

---

## R-005: Dependency Installation Policy

### Decision
Use `npx expo install` for Expo-managed packages and keep the dependency manifest pinned to the
chosen stack. Do not introduce unconstrained `@latest` installs. Prefer the repository's committed
manifest and lockfile as the source of truth.

### Rationale
- Expo-managed packages should be resolved by Expo's compatibility rules, not arbitrary npm latest
  versions.
- Locking versions in the manifest and lockfile makes local, CI, and collaborator environments more
  reproducible.
- This directly implements the constitution's requirement to prefer proven combinations.

### Alternatives Considered
- **Global Expo CLI and ad hoc manual installs**: Rejected — too easy to drift from the supported
  SDK matrix.
- **Open-ended semver upgrades during feature work**: Rejected — changes too many variables at once.

---

## R-006: Design Tokens and Dark-Only Theme

### Decision
Centralize theme values in `src/constants/tokens.ts` and keep the splash and welcome screen on a
dark-only palette: black background, white primary text, KEXP red accent.

### Rationale
- The constitution prohibits hard-coded style literals in component files.
- The spec explicitly scopes out light mode and requires high-contrast white-on-black rendering.

### Alternatives Considered
- **Inline color and typography values**: Rejected — violates the constitution.
- **Separate light and dark theme sets now**: Rejected — out of scope and violates YAGNI.
