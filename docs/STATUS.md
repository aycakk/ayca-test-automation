# Status

Updated 2026-10-27.

## Where things stand

Phases 0–2 are done. Phase 3 added the API readiness check, sign-in screen tests and the test account setup; Android was postponed by the user.

- Toolchain: Xcode 27.1 at `/Applications/Xcode-27.1.0.app`, used only for app builds (the default Xcode 26.2 is unchanged); Java 17, CocoaPods 1.17, Maestro 2.12.0.
- Test simulator "MF QA iPhone 17" (iOS 26.3, Turkish). Each run reinstalls the app and sets the location to Istanbul.
- Builds of commit `9992edf8` (dev, 2026-10-22, app 1.6.5 (19)) for the test and prod backends, with OTA updates, analytics and push off.
- Suites, all green on 2026-10-27:
  - smoke: 9 guest flows on test (about 3 min)
  - regression: 10 flows on test incl. the sign-in screen (empty form, wrong password, forgot password, register tab) (about 4 min)
  - prod-safe: 10 flows on prod (about 3 min)
  - language tour: 16/16 languages, welcome screen and home tab (about 6 min)
  - API readiness: 158 endpoints from the service code; none missing on prod that test has (about 2 min)
  - signed-in: one flow written (patient sign-in), not run yet: no test account
- Nightly run every day at 03:00 (or when the Mac wakes), summary in `reports/nightly/latest.md` and a macOS notification. The first run (2026-10-27 03:00) was all green in 14 minutes.
- Release impact reports: `scripts/release-diff.sh` and the `/release-report` skill; first sample for 1.6.2 → 1.6.5 in `docs/releases/`.
- Release checklist, test report template, the request to the dev team (`docs/testid-request.md`) and the app map.

## Next

- Signed-in flows (sign-in, messaging, "Talebim", profile editing) as soon as test accounts exist on apiv3: `scripts/accounts.sh set patient`, then check `flows/signed-in/patient-sign-in.yaml` on its first run.
- Stricter sheet assertions once the bottom sheet accessibility fix lands; switch selectors to testIDs as they arrive.
- The quote form and other sheet-based flows, after the accessibility fix.
- Android: emulator, build script and the same flows.

## Open questions for the dev team

- The commit hash of each TestFlight and App Store build, and whether it had uncommitted changes.
- Read access to lokaldehub/mf-mobile for this Mac's GitHub account. Until then the nightly run cannot fetch new code and keeps testing the last pulled commit.
- Which Xcode version they build with.
- Whether they publish OTA updates to the "production" channel, which TestFlight builds also listen to.
- Test accounts on apiv3: patient, practitioner, provider admin, provider member.
- A separate OneSignal app for test builds (ours now switch push off instead).
- Crashlytics and Firebase read access for QA.
- Which commit the TestFlight 1.6.5 build came from: several builds share version 1.6.5 (the build number moved again in `72c2a82f`, after the 1.6.5 bump), and the home screen differs between them.
- OTA runtime versions: `06a0b0c4` set `runtimeVersion` in app.json to 1.6.3 while Expo.plist stayed at 1.6.4, and native code changed within 1.6.5 without a runtime bump (from the sample report; to be confirmed).
- Whether production already serves the contracts 1.6.5 relies on: reaction keys, the new `/consultation/create/` fields incl. `create_account`, `/user/consultations/*`, `/list-sales/*`.

## Findings to raise with the team

- The app calls endpoints that neither backend serves (404 on test and prod, 2026-10-27): `/community/stories/`, `/community/stories/me/`, `/user/appointments/`, `/user/me/image/` (POST, profile photo upload), `/user/community/actions/v2/`, and the list endpoints `/practitioner/` and `/provider/`. Five paths with ids also answer 404 (to be confirmed). `/atlas/articles` is called without its trailing slash and gets redirected.
- After a failed sign-in, the error toast stays on screen on the next screen ("Şifreni mi unuttun?") and covers its title.

- Bottom sheet content is hidden from accessibility: VoiceOver users cannot use the sign-in, quote or emergency (112) sheets (seen on the simulator, 2026-10-27; details in `docs/testid-request.md`).
- In the "Ücretsiz teklif al" form, the "KVKK Aydınlatma Metni" link opens the Terms of Service instead of a KVKK disclosure (`quote/components/steps/ContactStep.tsx`, `SeoRouteKey.TermsOfService`).
- The app crashes on launch when `MIXPANEL_PROJECT_TOKEN` is empty ("token is not a valid string"): the app's empty-token check runs in `init`, after `new Mixpanel(...)` has already thrown at module load (seen on the simulator, 2026-10-27).
- To be confirmed: in Keşfet → Doktor, sorted "En yakın" with the location in Istanbul, the first result was a doctor in Amsterdam (test backend, 2026-10-27).
- German welcome subtitle mixes the formal "Sie" and the informal "dich" ("Finden Sie …", "… wohin das Leben dich auch führt").
- Some translation keys are still English in other languages, e.g. the quote form's "create my account" checkbox in Arabic and German.
- TestFlight builds use the production analytics, push and Firebase projects: `.env` and `.env.prod` differ only in `API_URL`.
- Session tokens persist in AsyncStorage instead of the Keychain; the user's email goes to Crashlytics and OneSignal.
- The Android release keystore and the `.env` files are committed to git.
- The tracking (ATT) prompt text is not translated. With the device in Arabic the layout correctly turns right-to-left; switching to Arabic inside the app may not (no RTL code; to be confirmed).
- The app asks for notification permission on first launch, guests included, before any context.

## Known issues

- The Claude desktop app's simulator panel cannot list simulators since Xcode 27.1 updated CoreSimulator. Maestro and `simctl` work; the Simulator window shows the device instead.
