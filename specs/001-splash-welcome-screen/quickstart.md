# Quickstart: Splash Screen & Welcome Page

**Feature**: `001-splash-welcome-screen`
**Branch**: `001-splash-welcome-screen`

---

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 20 LTS+ | https://nodejs.org |
| npm | 10+ | Bundled with Node |
| Expo CLI | Latest | `npm install -g expo` |
| iOS Simulator | Xcode 16+ | Mac only |
| Android Emulator | Android Studio | Any OS |
| Maestro | Latest | `curl -Ls "https://get.maestro.mobile.dev" \| bash` |

---

## 1. Bootstrap the Project

```bash
# Create a new Expo app with the blank TypeScript template
npx create-expo-app@latest KEXPNowPlaying --template blank-typescript

cd KEXPNowPlaying

# Verify branch
git checkout -b 001-splash-welcome-screen
```

---

## 2. Install Dependencies

```bash
# Expo Router (file-based navigation)
npx expo install expo-router react-native-safe-area-context react-native-screens \
  expo-linking expo-constants expo-status-bar

# Splash screen control
npx expo install expo-splash-screen

# State management (project-level setup — not used by this feature, but initialized now)
npm install zustand

# Server state management (project-level — not used by this feature)
npm install @tanstack/react-query

# Testing
npm install --save-dev jest-expo @testing-library/react-native \
  @testing-library/jest-native @types/jest
```

---

## 3. Configure Entry Point for Expo Router

Update `package.json` to use Expo Router as the entry point:

```jsonc
{
  "main": "expo-router/entry"
}
```

---

## 4. Configure TypeScript (Strict Mode)

`tsconfig.json`:
```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "exactOptionalPropertyTypes": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

---

## 5. Configure Jest

`jest.config.ts`:
```ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'jest-expo',
  setupFilesAfterFramework: ['@testing-library/jest-native/extend-expect'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|react-navigation|@react-navigation/.*)/)',
  ],
  collectCoverageFrom: [
    'app/**/*.{ts,tsx}',
    'src/**/*.{ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
  coverageThreshold: {
    global: {
      lines: 80,
    },
  },
};

export default config;
```

---

## 6. Configure the Splash Screen in `app.json`

```json
{
  "expo": {
    "name": "KEXPNowPlaying",
    "slug": "kexp-now-playing",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "kexpnowplaying",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/images/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#000000"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "org.kexp.nowplaying"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#000000"
      },
      "package": "org.kexp.nowplaying"
    },
    "plugins": [
      "expo-router",
      "expo-splash-screen"
    ]
  }
}
```

Place the KEXP logo PNG at `assets/images/splash.png` (recommended size: 1284×2778px at 3x for full iPhone coverage).

---

## 7. Project File Layout (this feature)

```
app/
  _layout.tsx          # Root layout — splash control + Stack navigator
  index.tsx            # Welcome screen (route: /)
assets/
  images/
    splash.png         # KEXP logo splash image ← ADD THIS
    icon.png           # App icon ← ADD THIS
src/
  constants/
    tokens.ts          # Design tokens (colours, typography, spacing)
__tests__/
  screens/
    WelcomeScreen.test.tsx    # TDD: write this FIRST
  e2e/
    launch.yaml               # Maestro E2E flow
```

---

## 8. Run the App

```bash
# iOS Simulator
npx expo start --ios

# Android Emulator
npx expo start --android

# Expo Go (quick preview — splash behavior may differ from production build)
npx expo start
```

---

## 9. Run Tests

```bash
# Unit + integration tests
npm test

# With coverage report
npm test -- --coverage

# Watch mode
npm test -- --watch

# Run a specific test file
npm test -- __tests__/screens/WelcomeScreen.test.tsx
```

---

## 10. Run E2E Tests (Maestro)

```bash
# Launch the app first in a simulator/emulator, then:
maestro test __tests__/e2e/launch.yaml
```

---

## 11. Lint & Type Check

```bash
# Type check (must pass with zero errors)
npx tsc --noEmit

# Lint
npx eslint app/ src/ --ext .ts,.tsx

# Format check
npx prettier --check "**/*.{ts,tsx,json}"
```

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| Splash screen auto-hides immediately | `preventAutoHideAsync()` called inside component body, not at module scope | Move the call to module scope in `_layout.tsx` |
| Splash does not appear at all | `expo-splash-screen` plugin missing from `app.json` `plugins` | Add `"expo-splash-screen"` to the plugins array |
| White flash before welcome page | `splash.backgroundColor` in `app.json` does not match the welcome screen background | Set both to `#000000` |
| Back button on welcome page navigates back (Android) | Welcome screen is not the Stack root | Ensure `app/index.tsx` is the first (and only) route; do not push it onto a prior stack |
| Jest fails with `Cannot find module 'expo-splash-screen'` | Missing `transformIgnorePatterns` in jest config | Verify `expo(nent)?` is in the `transformIgnorePatterns` allow-list |
