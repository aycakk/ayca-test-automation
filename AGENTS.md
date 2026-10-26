# MediFinder test automation

Black-box end-to-end (E2E) tests for the MediFinder mobile app, written in [Maestro](https://maestro.dev) and run on this Mac. iOS comes first; Android follows later.

## Layout

- App under test: `lokaldehub/mf-mobile`, cloned at `~/Desktop/Projects/mf-mobile` (override with `APP_REPO`). Expo SDK 57, React Native 0.86, Yarn 4 (via Corepack), CocoaPods. This repo never touches that working copy: builds run in a private clone at `build/app-src`.
- `scripts/build-ios-sim.sh [test|prod] [commit]`: builds the app for the iOS Simulator into `build/ios-sim/<env>/`, with `build-info.txt` recording commit, Xcode and time.
- `scripts/run-ios-tests.sh [test|prod] [tag]`: installs that build on the test simulator and runs the tagged flows; results go to `reports/<date>_<time>-<env>-<tag>/` (`report.html`, `artifacts/`, `build-info.txt`).
- `scripts/maestro.sh`: the Maestro CLI with this project's environment (JDK, analytics off), e.g. `scripts/maestro.sh studio`.
- `scripts/release-diff.sh <old> <new>`: raw facts about what changed in mf-mobile between two commits (commits, areas, routes, API paths, Turkish UI texts, dependencies, native files, env and Info.plist key names).
- `.claude/skills/release-report/`: the `/release-report` skill that turns that diff into a Turkish release impact report in `docs/releases/`, from `docs/templates/change-report.md`.
- `maestro/`: the Maestro workspace. `flows/<suite>/` holds the tests, `subflows/` reusable steps (`enter-as-guest.yaml`, `allow-notifications.yaml`), `config.yaml` the workspace settings.
- `docs/how-to-run.md`: how testers build and run the suite (Turkish).
- `docs/app-map.md`: screens, roles, API endpoints, permissions and risks, derived from the app's code (Turkish).
- `docs/release-checklist.md` and `docs/templates/test-report.md`: what is checked before each App Store submission and how the result is written down (Turkish).
- `docs/testid-request.md`: the accessibility fix and testIDs requested from the dev team (Turkish).
- `docs/STATUS.md`: where the work stands. `docs/DECISIONS.md`: what was decided and why.
- `build/` and `reports/`: local outputs, not committed.

## Toolchain

- The app's Expo SDK 57 modules need a newer Swift than the Mac's default Xcode 26.2, so builds use the newest Xcode in `/Applications` (Xcode 27.1 at `/Applications/Xcode-27.1.0.app`) through `DEVELOPER_DIR`. Never change the default (`xcode-select`); other projects on this Mac use it.
- Maestro 2.12 (Homebrew) needs `JAVA_HOME` pointing at openjdk@17; `scripts/maestro.sh` sets it.
- Node 25 has no bundled Corepack and a global pnpm blocks a global Corepack install, so Yarn runs through `npx corepack@0.36.0`.
- CocoaPods needs a UTF-8 locale (`LANG=en_US.UTF-8`).

## Environments

| Name | Env file in mf-mobile | Backend | Matches |
|---|---|---|---|
| test | `.env` | apiv3.medifinder.com | TestFlight builds (`tf` target of `scripts/eas-local-build.mjs`) |
| prod | `.env.prod` | api.medifinder.com | App Store builds (`release` target) |

Tests run against test by default. Against prod only flows tagged `prod-safe` run: no messages, requests, posts or payments.

## Conventions

- Test-facing documents (app map, test cases, test reports) and Maestro flow `name:` fields are in Turkish. Code, file names, comments and project docs such as this file are in English.
- Tags: `smoke` (quick check that a build is worth testing), `prod-safe` (allowed against prod). A flow is `prod-safe` only if it causes nothing the backend records: no messages, requests, posts or payments, and also no searches (they feed "popular searches") and no profile opens (they count as profile views).
- Bottom sheets (`@gorhom/bottom-sheet`) hide their content from accessibility until the app sets `accessible={false}`, so flows can only assert `"Bottom Sheet"` there and take a screenshot.
- Each run reinstalls the app, sets the simulator location to Istanbul, and answers the first-launch notification prompt with `subflows/allow-notifications.yaml`.
- The app has no `testID`s yet, so flows select elements by their Turkish text; the test simulator "MF QA iPhone 17" (iOS 26.3) stays in Turkish.
- Simulator builds disable expo-updates (OTA), so a run always exercises the commit that was built.
- Simulator builds also switch off Mixpanel, AppsFlyer, Firebase Analytics, Crashlytics and Facebook app events (a QA env file plus Info.plist flags), so test runs do not count as real users. OneSignal stays on.
- Maestro's usage analytics are off.
- Values from the app repo's `.env` files never go into this repo, reports or chat.
- Releases are compared by commit hash: the app repo has no release tags and its `prod` branch is stale.

## Not an Alrove project

This is a local toolchain (Xcode, Maestro, Java 17, CocoaPods) with no hosting, CI or cloud services, so Alrove's standard stack does not apply.
