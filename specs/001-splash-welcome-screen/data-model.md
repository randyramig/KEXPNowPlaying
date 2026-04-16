# Data Model: Splash Screen & Welcome Page

**Phase**: 1 — Design
**Branch**: `001-splash-welcome-screen`
**Date**: 2026-04-15

---

> **Note**: This feature contains no database entities, remote data, or complex domain
> objects. The "data model" for this feature consists of (1) the typed design-token
> schema and (2) the `app.json` splash configuration shape — both of which must be
> defined before implementation begins.

---

## 1. Design Token Schema

**File**: `src/constants/tokens.ts`

```ts
export const tokens = {
  colors: {
    brand: {
      splashBackground: '#000000', // native splash backgroundColor in app.json
      primary: '#FFFFFF',
      accent: '#E8151B',           // KEXP red
    },
    background: {
      default: '#000000',
      surface: '#111111',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#AAAAAA',
    },
  },
  typography: {
    size: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 20,
      xl: 28,
      xxl: 40,
      display: 56,
    },
    weight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 16,
    full: 9999,
  },
} as const;

export type Tokens = typeof tokens;
```

### Token Rules
- Every `StyleSheet` value for colour, size, spacing, or border-radius MUST reference a leaf of `tokens`.
- Hard-coded numeric or hex literals in component files are a Constitution Principle V violation.
- The `as const` assertion on `tokens` and `weight` values ensures TypeScript narrows to literal types, enabling exhaustive checks in consuming code.

---

## 2. App Configuration Schema

**File**: `app.json` (Expo managed config)

The splash screen is configured entirely via `app.json`. The fields below are the exact keys required for this feature:

```jsonc
{
  "expo": {
    "splash": {
      "image": "./assets/images/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#000000"  // matches tokens.colors.brand.splashBackground
    },
    "android": {
      "softwareKeyboardLayoutMode": "pan",
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#000000"
      }
    },
    "ios": {
      "supportsTablet": true
    }
  }
}
```

### Field Definitions

| Field | Type | Constraint | Description |
|-------|------|------------|-------------|
| `splash.image` | `string` | Required | Path to splash logo PNG. Must be placed at `assets/images/splash.png`. |
| `splash.resizeMode` | `"contain" \| "cover" \| "native"` | Required | `"contain"` preserves aspect ratio with letterboxing — correct for logo assets. |
| `splash.backgroundColor` | `string` (hex) | Required | MUST match `tokens.colors.brand.splashBackground` exactly to prevent colour flash on transition. |

---

## 3. Screen Props Interface

**File**: `app/index.tsx`

The WelcomeScreen is a leaf route with no props (Expo Router file routes receive no explicit props for root screens). The screen requires no state (no Zustand store, no React Query hook) — YAGNI.

```ts
// No external props. Screen is self-contained.
// Internal state: none.
// External data dependencies: none.
```

---

## 4. Validation Rules

| Rule | Enforcement |
|------|-------------|
| `splash.backgroundColor` in `app.json` MUST equal `tokens.colors.brand.splashBackground` | Code review gate; enforced by convention documented here |
| `splash.resizeMode` MUST be `"contain"` | `app.json` schema |
| Design tokens MUST use `as const` to preserve literal types | TypeScript compiler (`strict: true`) |
| All colour values MUST be valid CSS hex strings | TypeScript `string` type with code review |

---

## 5. State Transitions

```
App Process Start
      │
      ▼
[Native Splash Screen] ◄── expo-splash-screen (preventAutoHideAsync)
      │
      │  JS bundle loads + 1.5s timer elapses
      ▼
[Native Splash Hides]  ◄── SplashScreen.hideAsync()
      │
      ▼
[WelcomeScreen]        ◄── app/index.tsx (Stack root — non-backtrackable)
      │
      │  Back button pressed
      ▼
[App Exits]
```

### State Transition Rules
- The transition from `[Native Splash Screen]` → `[WelcomeScreen]` is one-way and irreversible per session.
- `[WelcomeScreen]` → `[App Exits]` is the only valid back-navigation from the welcome page (FR-008).
- There is no `[WelcomeScreen]` → `[Native Splash Screen]` transition. Ever.
