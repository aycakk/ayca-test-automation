# Status

Updated 2026-10-27.

## Where things stand

Phase 0 (iOS setup) is done and most of Phase 1 is in place.

- Toolchain: Xcode 27.1 at `/Applications/Xcode-27.1.0.app`, used only for app builds (the default Xcode 26.2 is unchanged); Java 17, CocoaPods 1.17, Maestro 2.12.0.
- Test simulator "MF QA iPhone 17" (iOS 26.3, Turkish). Each run reinstalls the app and sets the location to Istanbul.
- Builds of commit `9992edf8` (dev, 2026-10-22, app 1.6.5 (19)) for the test and prod backends. OTA updates, Mixpanel, AppsFlyer, Firebase Analytics, Crashlytics and Facebook app events are off in them.
- Smoke suite: 9 guest flows, 9/9 passing on the test backend (2 min 36 s). The 7 `prod-safe` ones pass on the prod backend (1 min 52 s).
- Release impact reports: `scripts/release-diff.sh` and the `/release-report` skill; first sample for 1.6.2 → 1.6.5 in `docs/releases/`.
- Release checklist (`docs/release-checklist.md`) and test report template (`docs/templates/test-report.md`).
- Request to the dev team for the bottom sheet accessibility fix and testIDs (`docs/testid-request.md`).
- `docs/app-map.md`: 94 screens, about 245 endpoints in use, roles, permissions, deep links, SDKs, guest rules, testability, an index of the app repo's docs and the 15 riskiest areas.

## Next

- Signed-in flows (sign-in, messaging, "Talebim", profile editing) as soon as test accounts exist on apiv3.
- Stricter sheet assertions once the bottom sheet accessibility fix lands; switch selectors to testIDs as they arrive.
- A regression suite for the riskiest areas in the app map (payments, list sales, roles).
- Nightly run on this Mac (launchd) with a short Turkish summary of the results.
- Android: emulator, build script and the same flows.

## Open questions for the dev team

- The commit hash of each TestFlight and App Store build, and whether it had uncommitted changes.
- Read access to lokaldehub/mf-mobile for this Mac's GitHub account (fetching fails today).
- Which Xcode version they build with.
- Whether they publish OTA updates to the "production" channel, which TestFlight builds also listen to.
- Test accounts on apiv3: patient, practitioner, provider admin, provider member.
- A separate OneSignal app for test builds: every test install now registers a push subscription in the production app.
- Crashlytics and Firebase read access for QA.
- Which commit the TestFlight 1.6.5 build came from: several builds share version 1.6.5 (the build number moved again in `72c2a82f`, after the 1.6.5 bump), and the home screen differs between them.
- OTA runtime versions: `06a0b0c4` set `runtimeVersion` in app.json to 1.6.3 while Expo.plist stayed at 1.6.4, and native code changed within 1.6.5 without a runtime bump (from the sample report; to be confirmed).
- Whether production already serves the contracts 1.6.5 relies on: reaction keys, the new `/consultation/create/` fields incl. `create_account`, `/user/consultations/*`, `/list-sales/*`.

## Findings to raise with the team

- In the "Ücretsiz teklif al" form, the "KVKK Aydınlatma Metni" link opens the Terms of Service instead of a KVKK disclosure (`quote/components/steps/ContactStep.tsx`, `SeoRouteKey.TermsOfService`).

- Bottom sheet content is hidden from accessibility: VoiceOver users cannot use the sign-in, quote or emergency (112) sheets (seen on the simulator, 2026-10-27; details in `docs/testid-request.md`).
- The app crashes on launch when `MIXPANEL_PROJECT_TOKEN` is empty ("token is not a valid string"): the app's empty-token check runs in `init`, after `new Mixpanel(...)` has already thrown at module load (seen on the simulator, 2026-10-27).
- TestFlight builds use the production analytics, push and Firebase projects: `.env` and `.env.prod` differ only in `API_URL`.
- Session tokens persist in AsyncStorage instead of the Keychain; the user's email goes to Crashlytics and OneSignal.
- The Android release keystore and the `.env` files are committed to git.
- Arabic is offered, but there is no right-to-left layout code; the tracking (ATT) prompt text is not translated.
- The app asks for notification permission on first launch, guests included, before any context.

## Known issues

- The Claude desktop app's simulator panel cannot list simulators since Xcode 27.1 updated CoreSimulator. Maestro and `simctl` work; the Simulator window shows the device instead.
