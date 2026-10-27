# Decisions

## 2026-10-26: Maestro for E2E tests
Maestro runs black-box YAML flows on the iOS Simulator and the Android emulator without changes to the app, is quick to learn for a new tester, and is free to run locally. Detox needs app-side build changes and JavaScript skills; Appium is heavier to set up and maintain.

## 2026-10-26: Everything runs on this Mac
No GitHub Actions and no Maestro Cloud: the user wants the suite to run locally and for free. Nightly runs need the Mac awake at that time.

## 2026-10-26: iOS first, Android later
The user asked to start with iOS; Android (emulator, Java toolchain already installed) follows once the iOS suite runs.

## 2026-10-26: Build the app under test from source
TestFlight and App Store builds cannot be installed on the Simulator, so the app is compiled from mf-mobile for two backends: test (`.env`, apiv3.medifinder.com, what TestFlight builds use) and prod (`.env.prod`, api.medifinder.com, what App Store builds use). The App Store build is a separate build from the TestFlight one, so a short manual check of the real release build on an iPhone stays in the release checklist.

## 2026-10-26: Change analysis from diffs between build commits
The dev team gives no release notes and is not expected to fill TestFlight "What to Test". Each release gets a change report from the diff between the commit hashes of the previous and the new build. Testers ask the devs for the commit hash of every build, because branches move and there are no release tags.

## 2026-10-26: Disable OTA updates in simulator builds
The app checks the expo-updates "production" channel on every launch; a downloaded update would replace the bundle that was built. The build script sets `EXUpdatesEnabled` to false in the built app.

## 2026-10-26: Turkish test documents
The app map, test cases and test reports are written in Turkish for the testers, matching the dev team's own docs; code and project docs stay in English (the user's choice).

## 2026-10-27: A second Xcode (27.1) for app builds
expo-modules-jsi 57.1.1 (Expo SDK 57) does not compile with Xcode 26.2 (Swift 6.2): its RuntimeScheduler constructor annotations and Swift concurrency checks need a newer compiler. Patching the sources would make the test build differ from the real app, so Xcode 27.1 was installed next to Xcode 26.2 (the user's choice, so the default Xcode and the user's other iOS project stay as they are). The build script picks the newest Xcode in /Applications through DEVELOPER_DIR.

## 2026-10-27: Builds run in a private clone
`pod install` with Homebrew's CocoaPods 1.17 rewrites the app repo's tracked Podfile.lock (generated with 1.16.2), and builds need any commit checked out. A private clone in build/app-src keeps the app repo's working copy untouched.

## 2026-10-27: Analytics off in test builds
TestFlight and App Store builds share the same Mixpanel, AppsFlyer, Firebase and OneSignal projects, so test runs would count as real users. The build script writes a QA env file in the private clone with the AppsFlyer keys blanked (the app skips AppsFlyer when they are empty) and a Mixpanel token that belongs to no project (an empty one crashes the app on launch), and turns off Firebase Analytics, Crashlytics and Facebook app events through Info.plist flags. OneSignal stays on so push can be tested; a separate OneSignal app for test builds is requested from the devs.

## 2026-10-27: What "prod-safe" means
Read-only is not enough against production: searches feed the "popular searches" list and opening a profile counts as a profile view (`POST /analytics/events/`). Prod-safe flows therefore avoid searches and profile opens as well as anything that writes. The community feed stays out until it is known whether feed views are counted.

## 2026-10-27: Sheets are checked by presence until the accessibility fix
The content of every `@gorhom/bottom-sheet` is hidden from accessibility (library default `accessible=true`, never overridden), so Maestro cannot read the sign-in, quote or emergency sheets. Flows assert the sheet itself and keep a screenshot; the fix is requested in `docs/testid-request.md`, and the assertions get stricter once it lands.

## 2026-10-27: Release impact reports through a skill
`scripts/release-diff.sh` gathers the raw facts between two commits and the `/release-report` skill turns them into a Turkish report from a fixed template. The script is plain and repeatable; the reading of the diff and the test plan are Claude's part. Reports never name who wrote a change: they are about risk, not people.

## 2026-10-27: Push off in test builds too
`.env` and `.env.prod` share one OneSignal app, so every fresh test install registered a subscription in the production push audience; a nightly run would add more every day. The app skips OneSignal when `ONESIGNAL_APP_ID` is empty, so the QA env file blanks it; the first-launch push prompt then disappears from test builds. Push stays a manual check on a real device with the TestFlight build.

## 2026-10-27: Nightly run at 03:00 through a launcher app
The user chose 03:00. macOS denies a bare launchd job access to `~/Desktop` (tested: "Operation not permitted"), and granting Full Disk Access to bash would be far broader than needed. A small AppleScript app (`~/Applications/MF Gece Testleri.app`) runs `scripts/nightly.sh`; the user allowed its Desktop access once, and launchd opens it daily. If the Mac is asleep at 03:00, the run starts when it wakes. Builds and simulator runs take turns through lock directories, so manual runs and the nightly run never collide.

The first version waited inside `do shell script` for the whole run, so macOS marked it "Yanıt Vermiyor" and a force quit would have stopped the run. The app is now a stay-open applet: it starts `nightly.sh` in the background, checks every 30 s whether it still runs and quits when it ends; it must stay open, because the script's Desktop access is granted through it. Rebuilding the app changes its ad-hoc signature, so macOS asks for Desktop access again.

## 2026-10-27: Regression suite and language tour
Regression flows cover the risky guest paths found in the app map: search tabs and empty state, Turkish dotted and dotless I, profile tabs and guest guards, explore categories, denied location. The language tour opens the app in all 16 languages through iOS launch arguments (`-AppleLanguages`), which is faster than switching the simulator's language and keeps the test simulator Turkish; expected texts come from the built commit's own translation files.

## 2026-10-27: API readiness through OPTIONS requests
The endpoints come from the app's service code at a commit, so the list follows each release. Each one gets an OPTIONS request without a token: Django REST answers it from routing and permissions without running the endpoint, so nothing is created or changed, and 404 means the route is missing. Requests carry the user agent `MediFinder-QA-readiness-check` so the backend team can recognize them. Paths with ids are probed with 0, so a 404 there is reported separately as uncertain. Android was postponed by the user (it needs the Android SDK licenses and a 6–8 GB download).

## 2026-10-27: Test accounts in the Keychain
Signed-in flows need real test accounts on apiv3, which the dev team has not provided yet. The credentials go into the macOS Keychain through `scripts/accounts.sh` (the user types them; they never enter the repo, the chat or a command line) and reach Maestro as `MAESTRO_*` variables. Password steps carry a `label`, so reports never show the password. Until an account exists, signed-in runs stop early and the nightly run skips them.

## 2026-10-27: Clean, predictable test runs
Each run reinstalls the app, sets the simulator location to Istanbul (the default Cupertino location leaves the "near me" lists empty), and allows the notification prompt the app shows on first launch. Flows carry tags; production runs use an allowlist (`prod-safe`) rather than a blocklist, so a new flow that writes data cannot reach production by mistake.
