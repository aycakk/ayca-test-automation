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

## 2026-10-27: Known bugs as failing tests
A confirmed bug gets a flow under `flows/known-bugs/` (tag `known-bug`) that asserts the correct behaviour, so it fails while the bug is there. The nightly run reports the group separately with the wording turned around ("2/2 hata hâlâ var" is the expected state), and a pass means the bug looks fixed and the flow moves to `regression/`. This keeps each bug visible and notices its fix without anyone re-checking by hand, while the regression suite stays green unless something new breaks. `all` runs leave the group out.

## 2026-10-27: Restart the simulator before each run
iOS's "“MediFinder” ile Açılsın mı?" prompt after a deep link can be left behind by an interrupted run; it survives app reinstalls, and Maestro could not detect it with a `when` condition, so every later flow failed. Run scripts now restart the simulator first. Right after a restart Maestro's driver is not ready and the first flows failed within seconds, so one `maestro hierarchy` call warms it up. `subflows/open-deeplink.yaml` answers the prompt with "Aç" whenever it appears.

## 2026-10-27: Test data read at run time
Test-backend data changes: people create and delete posts. Flows that need a specific kind of record (e.g. a one-image post for the deep link test) pick one through a read-only GET from a `maestro/scripts/` helper at run time, instead of a fixed id that turns into a false failure when the record is deleted.

## 2026-10-27: Community flows as a guest
Until test accounts exist, community flows check what a guest sees: the feed filters by post type, and the sign-in sheet for "+" (create post) and for the comment box. The "+" button has no label or testID yet, so it is tapped by its position in the header; the testID request covers it. The post detail flow opens a text-only post, because questions lock the comment box for non-doctors and tapping a post's media opens the media viewer.

## 2026-10-27: A local dashboard over the same scripts
The user wanted to start runs and read results without the terminal, kept simple. `dashboard/server.mjs` is a dependency-free Node server on localhost with one page: buttons for the suites and every flow, live progress, the reports (summary, failure screenshots, Maestro's HTML report) and the nightly summaries. It runs the existing scripts rather than a second way of running tests, so terminal, nightly and dashboard runs produce the same reports and share the same locks. Runs start in their own process group, so "Durdur" can stop the script with everything it started; bash runs the EXIT traps on SIGTERM (tested), so locks do not stay behind. As with the nightly run, macOS gives Desktop access to an app rather than to a launchd job or a bare process, so a stay-open applet ("MF Test Paneli") starts the dashboard and stops it when it quits. The server only starts a fixed list of actions and listed flow files, binds to 127.0.0.1 and checks the Host header and a custom request header, so a web page in the browser cannot start runs through it. The first version listed everything as text; the user found it cluttered, so the page now shows one tile per group (icon, latest result, ▶), puts history, tests, nightly runs and builds in tabs, and keeps explanations in tooltips and folded sections.

## 2026-10-27: Written manual cases until automation can reach the critical flows
Most critical flows cannot be automated yet: there are no test accounts on apiv3, bottom sheet content is hidden from accessibility, and push, universal links, camera and Apple sign-in need a real device. So the two testers run written cases every release: P0 every release, P1 when the release report touches the area, P2 before major releases. Texts come from the built commit's `tr.json` and rules from its code, so a case says exactly what the screen should show; behaviour the code makes likely but nobody has seen on a device is marked "olası hata" or "(doğrulanmalı)" instead of being stated as fact. Payment cases run only on the test backend with Stripe's public test cards, and no case ever taps the emergency call on a real phone. In `docs/coverage.md` a screen counts as automated only when a flow asserts its content: a sheet that is only seen to open, or a known-bug flow, does not count.

## 2026-10-27: Test passwords blanked in run files, simulator logs compressed
An `inputText` label hides a password only in Maestro's console and HTML report: `commands.json` keeps the typed text, and every `MAESTRO_*` variable (which is how the Keychain accounts reach Maestro) is copied into each flow's `commands.json` and Maestro's own log in `~/.maestro/tests`. Accounts are therefore exported only for runs that sign in, and after each run `scripts/lib/artifacts.sh` replaces the password values (also JSON-escaped) with `********` in the run's files and in Maestro's logs of that run. The same step gzips the simulator system log Maestro keeps per flow (about 15 MB each): a regression run took 250 MB, a night about half a gigabyte. Compression is lossless (`zless` reads the files), so nothing that could serve as evidence is deleted; existing reports went from 2.6 GB to 0.5 GB.

## 2026-10-27: Tests grouped by area, run by tag
The automated flows lived in folders by kind (`smoke/`, `regression/`, `known-bugs/`, `signed-in/`), while the manual cases, the coverage table and the bug reports were already by area of the app. The user chose to group the flows by area too. A flow now lives in `maestro/flows/<area>/` (one home, the area it is about), and its tags keep saying when it runs, so smoke, regression, the nightly run and prod runs select across areas exactly as before. A folder per kind would mix the two questions; a group per screen was rejected because a flow crosses several screens and the 94 screens change often, so screens stay a traceability view in `docs/coverage.md`. Benefits: a release report can name the affected areas and the tester runs those first (`scripts/run-ios-tests.sh test <area>`, or the dashboard's Alanlar tab); each area shows its automated and manual coverage side by side. Known bugs no longer move between folders when fixed: their tag changes. The area list is in `docs/areas.md` and `AREAS` in `dashboard/server.mjs`; a new folder appears in the dashboard as an area of its own.

## 2026-10-27: One test account for patient, clinic admin and practitioner
The tester registered a patient account through the app's sign-up. The app lets one account hold several identities: the patient identity, pages it manages and one practitioner page. The user chose to apply for both professional roles from this account rather than registering more accounts: a clinic page ("QA Test Kliniği", Diş Kliniği, handle `mf-qa-test-klinigi`) and an independent practitioner page (Doktor, MD, Aile Hekimliği), both submitted on apiv3 and waiting for the team's approval. Once approved, the one Keychain account serves the patient, provider admin and practitioner flows: a flow picks its identity first and returns to the patient identity at the end, so flows of different roles cannot run at the same time and must not assume the identity a previous flow left. The app keeps messages and quotes apart per identity, so one role's test data does not show in another's. The provider member role cannot come from an application (a clinic invites a practitioner account), so it still needs a second account.

The application's document is a generated "TEST BELGESİ" image that says it is not a real licence. The practitioner page carries the account holder's name, because the app takes it from the account and does not ask for one.

Sending an application needs a code e-mailed to the page's address. The tester types it on the simulator; on the test backend the team uses a fixed test code, which the tester knows and which is not written down here. Flows that would send an application are therefore not automated; a flow may walk through the form and stop before "Gönder".

Update, same day: the team approved the practitioner page, and it merged into the account itself. The main identity became "Ana · Aile Hekimliği" with the professional Sen panel, and the separate patient identity is gone. An account cannot stay a pure patient once it is a practitioner. So this account now serves the practitioner flows, and the clinic admin flows once the clinic is approved, while patient flows need an account of their own.

## 2026-10-27: Signed-in flows name the role of their account
With a second role in the Keychain, "a test account exists" no longer says whether a flow can run: the patient sign-in flow needs the patient account, the practitioner flows the practitioner one. Each signed-in flow therefore carries an `as-<role>` tag next to `signed-in`, and `run-ios-tests.sh` exports the accounts whenever the selected flows include a signed-in one (known-bug runs included) and leaves out the flows whose role has no saved account; a single flow without its account stops with the command that adds it. The dashboard greys out such flows with the same hint, and the nightly run adds the signed-in step as soon as any role has an account. A known bug can carry other tags too (the Atlas one is signed-in, the guest "Talebim" one deeplink), so tag runs other than known-bug now leave known bugs out; otherwise the signed-in suite would fail every night on a bug that is already reported. `scripts/accounts.sh copy` saves one account for a second role: `provider-admin` is the practitioner account, which manages the clinic. That works because a sign-in always starts at the main identity, whatever was active before (checked on the simulator), so the clinic flow switches to the clinic itself and leaves nothing behind for the next flow. Signing in moved into `maestro/subflows/sign-in.yaml`, which takes `EMAIL` and `PASSWORD` from the flow, so the iOS password prompts and the tracking prompt are handled in one place. When the practitioner approval turned the patient account into a practitioner, `scripts/accounts.sh move` gave it the new role without the password being typed or shown: it pipes the password from one Keychain item to the other, and `setsid` makes `security` read it from the pipe instead of asking on the terminal.

## 2026-10-27: Patient flows read, they do not write
The first patient flows (Sen panel and Sağlığım, settings, sign-out, inbox, "Talebim") only read. Sending a message, requesting a quote or editing the profile would create data on the test backend every night: messages and requests reach clinics and doctors that other testers use, and edits change the test account the other flows rely on. Such flows need a decision first: a message between our own patient and practitioner accounts reaches nobody else, a quote request waits for the bottom sheet fix anyway, and a profile edit must put the value back. Sign-out is the exception: it changes nothing on the server, and each flow signs in again from a clean install.
