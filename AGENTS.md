# MediFinder test automation

Black-box end-to-end (E2E) tests for the MediFinder mobile app, written in [Maestro](https://maestro.dev) and run on this Mac. iOS comes first; Android follows later.

## Layout

- App under test: `lokaldehub/mf-mobile`, cloned at `~/Desktop/Projects/mf-mobile` (override with `APP_REPO`). Expo SDK 57, React Native 0.86, Yarn 4 (via Corepack), CocoaPods. This repo never touches that working copy: builds run in a private clone at `build/app-src`.
- `scripts/build-ios-sim.sh [test|prod] [commit]`: builds the app for the iOS Simulator into `build/ios-sim/<env>/`, with `build-info.txt` recording commit, Xcode and time.
- `scripts/run-ios-tests.sh [test|prod] [tag|flow.yaml]`: restarts the test simulator, installs that build and runs the tagged flows (`all`: every flow except `known-bug`) or one flow file; results go to `reports/<date>_<time>-<env>-<tag>/` (`report.html`, `summary.md` in Turkish, `maestro.log`, `artifacts/`, `build-info.txt`).
- `scripts/language-tour.sh [test|prod]`: opens the app in each of its 16 languages and checks the welcome screen and home tab texts against the app's translation files; screenshots for a human look.
- `scripts/nightly.sh`: the nightly run (smoke, regression, known bugs, signed-in once an account exists and the language tour on test; prod-safe on prod; API readiness on both), summary in `reports/nightly/` and a macOS notification. `scripts/install-nightly.sh [remove]` installs or removes it.
- `scripts/api-readiness.sh [commit]`: probes every endpoint the app's service code calls on the test and prod backends (OPTIONS, no token) and reports the ones missing on either side.
- `scripts/accounts.sh set|list|move|copy|remove <role>`: test accounts for signed-in flows, kept in the macOS Keychain; run scripts pass them to Maestro as `MAESTRO_<ROLE>_EMAIL` / `MAESTRO_<ROLE>_PASSWORD`. `move <from> <to>` gives an account a new role and `copy <from> <to>` a second one, both without retyping the password.
- `scripts/release-diff.sh <old> <new>`: raw facts about what changed in mf-mobile between two commits.
- `.claude/skills/release-report/`: the `/release-report` skill that turns that diff into a Turkish release impact report in `docs/releases/`, from `docs/templates/change-report.md`.
- `dashboard/`: the local test dashboard ("Test paneli"). `server.mjs` (Node, no dependencies) lists the suites and flows, starts runs through the scripts above (one at a time), shows live progress from the run's log and serves `reports/`; `public/` holds the page. A test's detail (`/api/case`) reads Maestro's `commands.json` (steps, screenshots, failure moment), its `maestro.log`, and the simulator log for the app's network calls (status, time, step; the address only when a log line ties it to the task) and crash traces. `scripts/dashboard.sh [open|stop|status|busy]` runs it in the background on http://localhost:4747, and `scripts/install-dashboard.sh [remove]` installs the "MF Test Paneli" app that opens it.
- `scripts/maestro.sh`: the Maestro CLI with this project's environment, e.g. `scripts/maestro.sh studio`. `scripts/summarize-run.sh` writes a run's `summary.md`. `scripts/lib/lock.sh` makes runs take turns; `scripts/lib/artifacts.sh` blanks test passwords in a run's files and gzips the simulator logs.
- `maestro/`: the Maestro workspace. `flows/<area>/` holds the tests, one folder per area of the app (`docs/areas.md`), `subflows/` reusable steps, `scripts/` JavaScript helpers that read test data from the test backend at run time, `language/` the language tour step (outside `flows/` on purpose), `config.yaml` the workspace settings.
- `docs/how-to-run.md`: how testers build and run everything (Turkish).
- `docs/app-map.md`: screens, roles, API endpoints, permissions and risks, derived from the app's code (Turkish).
- `docs/areas.md`: the areas of the app, their test folders, manual case files and code paths (Turkish).
- `docs/bug-reports/`: one Turkish bug report per finding, ready to send to the dev team, with an index (`README.md`); `docs/templates/bug-report.md` is their template.
- `docs/release-checklist.md` and `docs/templates/test-report.md`: what is checked before each App Store submission and how the result is written down (Turkish).
- `docs/test-reports/`: the filled-in test reports, one per release or manual session (Turkish). Screenshots from manual sessions go to `reports/manual/<date>-<topic>/`, which is local and not listed by the dashboard (it lists only run folders).
- `docs/testid-request.md`: the accessibility fix and testIDs requested from the dev team (Turkish).
- `docs/test-cases/`: written manual test cases for the critical flows automation cannot reach yet, one file per area, IDs `TC-<AREA>-<n>`, priorities P0–P2; `README.md` explains how to read and run them (Turkish).
- `docs/coverage.md`: every screen from the app map with its Maestro flows, manual case IDs, status (Otomatik / Elle / Ölü rota / Boşluk) and blocker; update it when a flow or case is added (Turkish).
- `docs/STATUS.md`: where the work stands. `docs/DECISIONS.md`: what was decided and why.
- `build/` and `reports/`: local outputs, not committed.

## Toolchain

- The app's Expo SDK 57 modules need a newer Swift than the Mac's default Xcode 26.2, so builds use the newest Xcode in `/Applications` (Xcode 27.1 at `/Applications/Xcode-27.1.0.app`) through `DEVELOPER_DIR`. Never change the default (`xcode-select`); other projects on this Mac use it.
- Maestro 2.12 (Homebrew) needs `JAVA_HOME` pointing at openjdk@17; `scripts/maestro.sh` sets it.
- Node 25 has no bundled Corepack and a global pnpm blocks a global Corepack install, so Yarn runs through `npx corepack@0.36.0`.
- CocoaPods needs a UTF-8 locale (`LANG=en_US.UTF-8`).
- Scripts run under macOS's bash 3.2: no `head` in pipelines under `pipefail` (SIGPIPE), guard empty arrays under `set -u`.
- Builds and simulator runs take turns through lock directories in `build/` (`.build.lock`, `.simulator.lock`), so a manual run and the nightly run never collide.
- The dashboard app `~/Applications/MF Test Paneli.app` works the same way: a stay-open applet that runs `scripts/dashboard.sh`, holds the Desktop access for the dashboard and its runs, and stops them when it quits.
- The nightly run is started at 03:00 by launchd through `~/Applications/MF Gece Testleri.app`: macOS blocks a bare launchd job from reading `~/Desktop`, and the app was granted Desktop access once. It is a stay-open applet that must stay open for the whole run (the script's Desktop access goes through it); rebuilding it re-triggers the permission prompt.

## Environments

| Name | Env file in mf-mobile | Backend | Matches |
|---|---|---|---|
| test | `.env` | apiv3.medifinder.com | TestFlight builds (`tf` target of `scripts/eas-local-build.mjs`) |
| prod | `.env.prod` | api.medifinder.com | App Store builds (`release` target) |

Tests run against test by default. Against prod only flows tagged `prod-safe` run.

## Conventions

- Test-facing documents (app map, test cases, test reports, run summaries) and Maestro flow `name:` fields are in Turkish. Code, file names, comments and project docs such as this file are in English.
- Tests are grouped on two axes. The folder is the area of the app the test is about (`maestro/flows/<area>/`, one home per test; the list and its mapping to the app's code is `docs/areas.md`, mirrored by `AREAS` in `dashboard/server.mjs`). Tags say when it runs: `smoke` (quick check that a build is worth testing), `regression` (deeper checks of risky areas on the test backend), `known-bug` (asserts the correct behaviour of a known bug, so it fails until the fix; when it passes, its tag becomes `regression` and it stays in its folder), `signed-in` (signs in with a test account) together with the role of that account (`as-patient`, `as-practitioner`, `as-provider-admin`, `as-provider-member`; runs leave out the flows whose role has no account in the Keychain, and the dashboard greys them out), `prod-safe` (allowed against prod), and the cross-area `deeplink`. `scripts/run-ios-tests.sh test <area>` runs an area's flows without its known bugs. Screens are not a grouping: `docs/coverage.md` maps them to tests.
- Test account credentials live only in the Keychain and are exported only for runs that sign in. Type passwords with `inputText` plus a `label`, so the console and HTML report show the label; Maestro still copies every `MAESTRO_*` variable and each typed text into `commands.json` and its own logs, so `run-ios-tests.sh` blanks the passwords there (`scrub_passwords`) after every run. Keep that step when changing the run scripts, and run signed-in experiments through `run-ios-tests.sh` too: a Maestro run started by hand leaves the password in `~/.maestro/tests` unless `scrub_passwords` runs afterwards (in bash, it uses `compgen`). A flow is `prod-safe` only if it causes nothing the backend records: no messages, requests, posts or payments, and also no searches (they feed "popular searches") and no profile opens (they count as profile views).
- Each run restarts the simulator (stale system prompts survive reinstalls), reinstalls the app and sets the location to Istanbul. Flows start through `subflows/enter-as-guest.yaml`, `subflows/allow-notifications.yaml`, or `subflows/sign-in.yaml` with `EMAIL` and `PASSWORD` set from the role's `MAESTRO_<ROLE>_*` values; deep links go through `subflows/open-deeplink.yaml`, which answers iOS's "Open in MediFinder?" prompt.
- Don't hard-code ids of test-backend data that people can delete: read it at run time with a `runScript` helper in `maestro/scripts/` (plain GET, user agent `MediFinder-QA-readiness-check`).
- A community feed card or post is one accessibility element whose label holds author, time, specialty, type badge, title, text and counts; match it with a regex such as `".*, Soru, .*"`. Posts with media show the media instead of the type badge, and a post can be taller than the screen, so use `extendedWaitUntil` rather than `scrollUntilVisible` (which needs 100% visibility by default).
- Simulator builds disable expo-updates (OTA) and switch off Mixpanel, AppsFlyer, Firebase Analytics, Crashlytics, Facebook app events and OneSignal push (a QA env file plus Info.plist flags), so a run exercises exactly the built commit and never counts as a real user.
- The app has no `testID`s yet, so flows select elements by their Turkish text; the test simulator "MF QA iPhone 17" (iOS 26.3) stays in Turkish, and other languages come in through launch arguments.
- Bottom sheets (`@gorhom/bottom-sheet`) hide their content from accessibility until the app sets `accessible={false}`, so flows can only assert `"Bottom Sheet"` there and take a screenshot.
- The app shows its own "Bildirimleri aç / Şimdi değil" sheet on every 5th cold launch of a signed-in session while it sees no push permission, which in our builds is always (OneSignal is off). Keep a flow to at most 3 relaunches after signing in, or dismiss the sheet with "Şimdi değil".
- On the home screen "Mesajlar" is both a quick-access tile and the tab, so flows go to the Sen tab first, where only the tab has that text.
- `assertNotVisible` waits until the element is gone, so it passes for a message that shows for a few seconds. To fail on such a message, wait for it with an optional `extendedWaitUntil` and fail in a `runFlow` `when: visible:` block with a labelled `assertTrue: ${false}` (see `roles/practitioner-atlas-articles-message.yaml`); the summary then says "Testin hata koşulu görüldü" and the dashboard shows the label.
- After a sign-in, iOS either offers to save the password ("Parola Kaydedilsin mi?") or warns that it appeared in a data leak ("Bu parola veri sızıntısında görüldü…"), and sometimes shows neither. The prompt can come up to about 20 s after the home screen and then hides it from Maestro, so `subflows/sign-in.yaml` waits for the home screen or a prompt, then up to 20 s more for a late prompt, and dismisses both ("Sonra", "Şimdi Değil"); it never saves or changes the password. iOS writes a no-break space before the last word of such titles ("Kaydedilsin mi?"), so match that gap with "." rather than a space.
- One account can hold several identities. An approved practitioner page merges into the account itself: the main identity ("Ana") becomes the practitioner and the patient view is gone. A managed page such as a clinic is an extra identity: a flow for it picks that identity from the name menu at the top of the Sen tab after signing in. A sign-in always starts at "Ana", whatever identity was active before (checked 2026-10-27), so flows need not switch back. One account can therefore be saved for two roles (`provider-admin` is a copy of `practitioner`). So the patient and the practitioner need separate accounts (STATUS.md lists the accounts). Sending an application needs a code e-mailed to the page's address; the tester enters it, so flows stop before "Gönder".
- The dashboard starts only the entries of `ACTIONS` in `dashboard/server.mjs` and flow files listed from `maestro/flows`, never a command from a request. It listens on 127.0.0.1, rejects other Host headers (DNS rebinding) and needs the `X-MF-Panel` header on POSTs (cross-site pages cannot send it). A new suite needs an `ACTIONS` entry there and a button in `SUITES` in `dashboard/public/app.js`; a new report kind a name in `KIND_LABELS`. Runs get their own process group, and "Durdur" sends SIGTERM to it; the scripts' EXIT traps then remove their locks.
- Maestro names artifact folders after the flow's `name:` in decomposed Unicode (NFD) while summaries are NFC: normalize before comparing Turkish test names.
- Values from the app repo's `.env` files never go into this repo, reports or chat.
- Releases are compared by commit hash: the app repo has no release tags and its `prod` branch is stale.

## Not an Alrove project

This is a local toolchain (Xcode, Maestro, Java 17, CocoaPods) with no hosting, CI or cloud services, so Alrove's standard stack does not apply.
