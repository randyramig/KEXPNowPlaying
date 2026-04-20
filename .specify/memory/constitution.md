<!--
Sync Impact Report
==================
Version change: N/A (initial) → 1.0.0
Added sections:
  - Core Principles (5 principles):
      I.  Code Quality (SOLID · DRY · YAGNI)
      II. Test-Driven Development (NON-NEGOTIABLE)
      III. Testing Standards
      IV. State Management Architecture
      V.  User Experience Consistency
  - Technology Stack & Constraints
  - Development Workflow & Quality Gates
  - Governance
Modified principles: N/A — initial constitution, no prior principles to modify.
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md  ✅ Constitution Check gates now defined
  - .specify/templates/spec-template.md  ✅ Aligns with user story + acceptance criteria model
  - .specify/templates/tasks-template.md ✅ TDD task sequencing (test-first) reflected
Follow-up TODOs: None — all placeholders resolved.
-->

# KEXPNowPlaying Constitution

## Core Principles

### I. Code Quality (SOLID · DRY · YAGNI)

Every module, component, and service MUST adhere to the following non-negotiable design rules:

- **SOLID**: Single Responsibility — one reason to change per module; Open/Closed — open for
  extension, closed for modification; Liskov Substitution — subtypes must be substitutable;
  Interface Segregation — no client forced to depend on methods it does not use; Dependency
  Inversion — depend on abstractions, not concretions.
- **DRY**: Logic, data transformations, and UI patterns MUST NOT be duplicated. Any pattern
  repeated more than once MUST be extracted into a shared utility, hook, or component.
- **YAGNI**: Features, abstractions, and generalisations MUST NOT be added speculatively.
  Implementation MUST satisfy only the current, stated requirement. Future-proofing that adds
  complexity without immediate need is prohibited.

**Rationale**: These principles minimise accidental complexity, reduce maintenance burden, and keep
the codebase navigable as the app grows.

### II. Test-Driven Development (NON-NEGOTIABLE)

The Red-Green-Refactor cycle MUST be followed for all production code:

1. Write a failing test that precisely describes the required behaviour (**Red**).
2. Write the minimum implementation to make that test pass (**Green**).
3. Refactor for clarity, removing duplication while keeping all tests green (**Refactor**).

No production code MUST be committed without a corresponding test written first. Pull requests that
add untested production logic MUST be rejected during code review.

**Rationale**: TDD enforces intentional design, provides living documentation of expected behaviour,
and prevents regression. It makes the codebase inherently testable by construction.

### III. Testing Standards

Tests are organised into three tiers — all tiers are required:

- **Unit Tests**: Every pure function, custom hook, Zustand slice action/selector, and React Query
  transformation MUST have isolated unit tests. Use Jest and React Native Testing Library. Mocks
  MUST be typed and co-located with the test file using typed mock factories, not manual `any` casts.
- **Integration Tests**: Cross-boundary interactions (components ↔ Zustand store, hooks ↔ React
  Query cache, screens ↔ navigation) MUST be covered by integration tests verifying composite
  behaviour without full E2E overhead.
- **End-to-End Tests**: All critical user journeys MUST be covered by E2E tests targeting an Expo
  build using Maestro or Detox.

**Coverage Gate**: Minimum 80% line coverage is enforced in CI. New code that reduces overall
coverage below the threshold MUST NOT be merged.

**Rationale**: Multi-tier testing catches defects at the right abstraction level, avoiding both
over-mocking in unit tests and brittle UI-only E2E suites.

### IV. State Management Architecture

Client state and server state are separate concerns and MUST be managed by dedicated tools:

- **Client State — Zustand**: UI state, user preferences, navigation context, and any ephemeral
  in-app state that does not originate from a remote source MUST be managed with Zustand stores.
  Each store MUST be scoped to a single domain (e.g., `usePlayerStore`, `useFavoritesStore`).
  Stores MUST be unit-testable without rendering any component.
- **Server State — React Query**: All data fetched from remote APIs (KEXP stream metadata,
  now-playing data, schedules, etc.) MUST be managed exclusively with React Query (`useQuery`,
  `useMutation`, `useInfiniteQuery`). Direct `fetch` or `axios` calls outside of React Query query
  functions are prohibited in component and hook files.
- **No Cross-Contamination**: Server state MUST NOT be duplicated into Zustand. Derived values that
  depend on both sources MUST use selector patterns (`useStore` selectors or `useMemo`) rather than
  manually synchronising state between the two layers.

**Rationale**: Clear separation prevents synchronisation bugs, enables independent caching
strategies, and makes each state layer independently testable and replaceable.

### V. User Experience Consistency

The app MUST deliver a predictable, cohesive experience across all screens and interaction states:

- **Design Tokens**: All colours, spacing, typography sizes, and border-radius values MUST be
  referenced from a central design-token file. Hard-coded literal style values are prohibited.
- **Component Variants**: Shared UI elements (buttons, cards, loading indicators, error states)
  MUST be implemented as typed, variant-based components. Ad-hoc one-off styled elements are
  prohibited when an existing component can be extended via a variant prop.
- **Explicit State Handling**: Every screen and data-dependent component MUST explicitly handle
  loading, error, and empty states. Silent failures and blank screens are not acceptable.
- **Accessibility**: All interactive elements MUST have `accessibilityLabel` and an appropriate
  `accessibilityRole`. WCAG AA contrast ratios MUST be maintained across all colour schemes.
- **Platform Consistency**: Behaviour and visuals MUST be consistent across iOS and Android unless
  a platform-specific divergence is explicitly justified and documented in the component.

**Rationale**: Consistency builds user trust and reduces cognitive load. Explicit state handling
prevents silent failures that degrade the listening experience.

## Technology Stack & Constraints

- **Framework**: React Native with Expo (managed or bare workflow as decided at project init)
- **Language**: TypeScript — strict mode MUST be enabled (`"strict": true` in `tsconfig.json`).
  Type assertions (`as SomeType`) MUST be accompanied by an inline comment justifying the cast.
- **Client State**: Zustand 
- **Server State**: React Query
- **Testing**: Jest + React Native Testing Library (unit/integration); Maestro or Detox (E2E)
- **Linting & Formatting**: ESLint with `@typescript-eslint` rules + Prettier. CI MUST fail on any
  lint error or formatting violation.
- **Navigation**: Expo Router (file-based routing)
- **Minimum OS Targets**: iOS 16+, Android 10 (API 29+)

The technology stack involves several tools and components that need to work together.
For example: Node, Expo, Typescript, Jest, RNTL and anything pulled from npm.  
Choosing the latest versions may introduce incompatibilities.
Chosen versions of these tools and packages MUST favor versions that have been proven to functionally work together
over using the latest, greatest versions.

These tools and versions are fixed for the lifetime of this constitution version. Introducing an
alternative library that overlaps in responsibility with any tool listed above requires a formal
constitution amendment.

## Development Workflow & Quality Gates

All pull requests MUST satisfy the following gates before merge:

1. **TDD Compliance**: Reviewer verifies that tests were authored before the implementation
   (confirmed via commit history or PR description).
2. **Lint & Format**: `eslint` and `prettier --check` pass with zero errors or warnings.
3. **Type Check**: `tsc --noEmit` exits with code 0.
4. **Test Suite**: All tests pass and coverage does not drop below 80%.
5. **Constitution Check**: Code is reviewed against all five core principles. Non-compliance MUST
   be corrected before merge; it MUST NOT be deferred as tech debt without a tracked issue.
6. **Accessibility Audit**: New screens and interactive components are reviewed for complete
   `accessibilityLabel` and `accessibilityRole` coverage.

Feature branches MUST follow the naming convention `###-short-description`
(e.g., `001-now-playing-screen`).

## Governance

This constitution supersedes all other coding conventions, team norms, or prior agreements for the
KEXPNowPlaying project. Any practice not explicitly covered here defers to community best practices
for React Native + Expo + TypeScript.

**Amendment Procedure**:

- **PATCH** (clarifications, wording, typo fixes): Author edits the constitution and notes the
  change in the PR description. No additional approval required.
- **MINOR** (new principle or materially expanded guidance): Author proposes via a dedicated PR;
  at least one other contributor MUST review and approve before merge.
- **MAJOR** (removing or fundamentally redefining a principle): Requires team discussion,
  documented rationale, and a migration plan for existing non-compliant code before the PR is
  merged.

**Compliance Reviews**: This constitution MUST be referenced during sprint planning and
retrospectives. Deviations found during review MUST be tracked as explicit tech-debt tasks and MUST
NOT be silently accepted.

**Version**: 1.0.0 | **Ratified**: 2026-04-15 | **Last Amended**: 2026-04-15
