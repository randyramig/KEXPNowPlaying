# Feature Specification: Splash Screen & Welcome Page

**Feature Branch**: `001-splash-welcome-screen`  
**Created**: 2026-04-15  
**Status**: Clarified  
**Input**: User description: "Build an app with a splash screen that takes the user to a blank main page that says 'WELCOME'. The user story is: User opens KEXPNowPlaying and is welcomed by a splash screen and then a generic placeholder WELCOME page."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - App Launch Splash Screen (Priority: P1)

When a user cold-starts KEXPNowPlaying, they immediately see a branded splash screen. The splash screen displays for a brief, perceptible duration and then automatically transitions to the welcome page — no tap or swipe required.

**Why this priority**: This is the very first visual impression of the app. Without it, the app launches directly into a blank screen, creating a poor and unprofessional experience. It is also a prerequisite for the welcome page being seen at all.

**Independent Test**: Launch the app from a fully closed state. Verify that the splash screen appears immediately and, without any user input, the welcome page is shown within 3 seconds.

**Acceptance Scenarios**:

1. **Given** the app is fully closed, **When** the user taps the app icon, **Then** the splash screen is displayed immediately as the first visible screen.
2. **Given** the splash screen is visible, **When** the minimum display duration elapses, **Then** the app automatically navigates to the welcome page without user interaction.
3. **Given** the app is running in the background, **When** the user brings the app back to the foreground, **Then** the splash screen does NOT replay.
4. **Given** the user is on the welcome page, **When** they press the device back button, **Then** the app exits — it does NOT navigate back to the splash screen.

---

### User Story 2 - Welcome Placeholder Page (Priority: P2)

After the splash screen transitions, the user arrives on a simple landing page that displays the text "WELCOME" prominently. This page serves as a placeholder for future functional content.

**Why this priority**: This page establishes the app shell and navigation baseline. It confirms the splash-to-content handoff works correctly and gives subsequent features a stable root screen to build upon.

**Independent Test**: Navigate directly to the welcome screen (bypassing the splash). Verify that "WELCOME" text is visible and legible on the screen without any scrolling, on both small and large device sizes.

**Acceptance Scenarios**:

1. **Given** the splash screen has completed, **When** the welcome page appears, **Then** the "WELCOME" text is displayed prominently and is immediately legible without scrolling.
2. **Given** the user is on the welcome page, **When** they view the screen on any supported device size (small phone to large tablet), **Then** the "WELCOME" text remains legible and properly centred.
3. **Given** the welcome page is active, **When** the screen is viewed on any device, **Then** the "WELCOME" text (white on black) maintains WCAG AA contrast — the app uses a dark-only colour scheme matching the KEXP brand.

---

### Edge Cases

- What happens when the device is slow and the app takes more than 3 seconds to load? The splash screen MUST remain visible until the welcome page is ready, rather than showing a blank screen.
- What if the system forces the app into the background during the splash transition? On foreground return, the user should land directly on the welcome page — no partial transition or blank screen.
- What if the user's device uses an unusually large accessibility font size? The "WELCOME" text MUST remain fully visible and not be clipped.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST display a branded splash screen as the first visible screen on every cold launch.
- **FR-002**: The splash screen MUST automatically transition to the welcome page after a minimum display duration of 1.5 seconds, without requiring any user interaction.
- **FR-003**: The splash screen MUST NOT replay when the app resumes from a background state.
- **FR-004**: The welcome page MUST display the text "WELCOME" as the primary, prominently positioned content.
- **FR-005**: The "WELCOME" text MUST be readable on all supported screen sizes without horizontal or vertical scrolling.
- **FR-006**: The welcome page MUST maintain WCAG AA contrast ratios for the "WELCOME" text. The app uses a dark-only colour scheme (`#FFFFFF` text on `#000000` background) matching the KEXP brand identity — light-mode variants are intentionally out of scope.
- **FR-007**: The splash screen MUST remain visible until the welcome page is fully rendered, preventing any flash of blank content.
- **FR-008**: The welcome page MUST be the navigation root; pressing the device back button on the welcome page MUST exit the app, not navigate back to the splash screen.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The splash screen is visible within 1 second of the user tapping the app icon on a mid-range device.
- **SC-002**: The automatic transition from splash screen to welcome page completes within 3 seconds of app launch on all supported devices, with no user interaction required.
- **SC-003**: The "WELCOME" text on the landing page is immediately legible (no scrolling required) on 100% of supported screen sizes from small phones to tablets.
- **SC-004**: The splash screen does not appear on any app foreground event after the initial cold launch — verified across 10 consecutive background/foreground cycles.
- **SC-005**: The "WELCOME" text passes WCAG AA contrast requirements: white (`#FFFFFF`) on black (`#000000`) achieves a contrast ratio of 21:1, far exceeding the WCAG AA minimum of 4.5:1.

## Assumptions

- The splash screen displays the KEXP station logo centred on a solid KEXP-branded background colour. A logo image asset and a defined brand background colour are required inputs for implementation.
- "Cold launch" means the app process was not previously running; "background resume" means the process was alive but not in the foreground.
- The welcome page is explicitly a temporary placeholder; its sole purpose is to confirm app shell navigation is functional. Its content will be replaced entirely by a future feature.
- No authentication, network access, or permissions are required to display the splash screen or welcome page.
- The minimum splash display duration of 1.5 seconds is sufficient for brand recognition while not feeling slow — this is a reasonable default and may be adjusted during implementation if user feedback indicates otherwise.
- Supported device sizes follow Expo's standard iOS and Android targets as defined in the project's `app.json`.
- The app uses a **dark-only colour scheme** matching the KEXP brand identity. `userInterfaceStyle` is set to `"dark"` in `app.json`. Light-mode token variants are intentionally not defined (YAGNI). FR-006 and SC-005 are satisfied by the single dark-mode design.
- The splash screen is implemented using the native `expo-splash-screen` package (configured via `app.json` and controlled via `SplashScreen.hideAsync()`), not a custom in-app animated component. This ensures the splash is visible before the JavaScript bundle loads, satisfying FR-007 and SC-001 without requiring any animated overlay route.

## Clarifications

### Session 2026-04-15

- Q: Which splash screen mechanism should be used — native `expo-splash-screen` or a custom in-app animated screen? → A: Native `expo-splash-screen` (Option A)
- Q: What should the splash screen display? → A: KEXP logo centred on a solid KEXP brand-colour background
- Q: Should the welcome page be a non-backtrackable navigation root or a regular stack screen? → A: Non-backtrackable root — back button exits the app
