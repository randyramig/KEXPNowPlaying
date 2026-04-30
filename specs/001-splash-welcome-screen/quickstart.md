# Quickstart: Splash Screen & Welcome Page

**Feature**: `001-splash-welcome-screen`
**Branch**: `001-splash-welcome-screen`

---

## Compatibility Baseline

Use the repository's pinned toolchain. Do not upgrade packages ad hoc while implementing this
feature.

| Tool / Library | Version Baseline |
|----------------|------------------|
| Node.js | 22 LTS |
| npm | 10.x |
| Expo | `~54.0.33` |
| React | `19.1.0` |
| React Native | `0.81.5` |
| TypeScript | `~5.9.2` |
| Expo Router | `~6.0.23` |
| expo-splash-screen | `~31.0.13` |
| Jest | `^29.7.0` |
| jest-expo | `~54.0.0` |
| RNTL | `^13.3.3` |
| Maestro | current stable CLI |

## 1. Use the Pinned Manifest

Start from the committed dependency manifest and lockfile for this branch. Prefer:

```bash
npm install
```

Do not replace this with unconstrained `npm install <package>@latest` commands.

For Expo-owned packages, prefer `npx expo install` if changes are required so the SDK-compatible
version is selected.

## 2. If Bootstrapping the App Shell From Scratch

Only use the Expo template to scaffold the file layout, then immediately pin dependencies back to
the compatibility matrix above.

```bash
npx create-expo-app@latest KEXPNowPlaying --template blank-typescript --no-install
cd KEXPNowPlaying
git checkout -b 001-splash-welcome-screen
```

After scaffolding, restore the pinned dependency set before running the app.

## 3. Required App Configuration

`package.json` must point Expo Router at the app entry:

```jsonc
{
  "main": "expo-router/entry"
}
```

`tsconfig.json` must extend Expo's base config and keep strict mode enabled:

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

`jest.config.ts` should stay minimal and SDK-aligned:

```ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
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

## 4. Splash Screen Configuration

`app.json` must keep the native splash aligned with the welcome screen background:

```json
{
  "expo": {
    "name": "KEXPNowPlaying",
    "slug": "kexp-now-playing",
    "scheme": "kexpnowplaying",
    "userInterfaceStyle": "dark",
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

## 5. Feature File Layout

```text
app/
  _layout.tsx
  index.tsx
assets/
  images/
    adaptive-icon.png
    icon.png
    splash.png
src/
  constants/
    tokens.ts
__tests__/
  e2e/
    launch.yaml
  layouts/
    RootLayout.test.tsx
  screens/
    WelcomeScreen.test.tsx
```

## 6. Run the App

```bash
npx expo start --ios
npx expo start --android
```

Use `npx expo` instead of a globally installed Expo CLI so the local SDK-compatible CLI path is
used.

## 7. Run Tests and Quality Gates

Use the npm scripts, not raw Jest or ad hoc tool invocations:

```bash
npm test
npm run test:coverage
npm run typecheck
npm run lint
```

For end-to-end validation:

```bash
maestro test __tests__/e2e/launch.yaml
```

## 8. Troubleshooting

| Problem | Likely Cause | Fix |
|---------|--------------|-----|
| Splash hides too early | `preventAutoHideAsync()` not at module scope | Move it to the top level of `app/_layout.tsx` |
| White flash between splash and welcome | `app.json` splash background does not match tokenized screen background | Keep both values at `#000000` |
| Back button returns to another screen | Welcome screen is not the root stack route | Keep `app/index.tsx` as the root route |
| Jest starts failing after a dependency upgrade | Jest, `jest-expo`, Expo SDK, or React versions drifted out of alignment | Restore the compatibility-pinned versions from this plan |
| Local environment differs from teammate or CI | Running a newer Node or ad hoc upgraded packages | Return to Node 22 LTS and reinstall from the pinned manifest |
