# Status

Updated 2026-10-31, on the Android Mac (branch `main`).

## Where things stand

The project was built on another Mac for the iOS Simulator (`docs/sistem-analizi.md` describes how it works). On this Mac its owner keeps the structure and writes new cases, without the first Mac's flows, cases, bug reports and plans (they are in the git history). The history holds only the owner's commits (`Ayça Kayacalı`), on `main`; nothing is pushed (no remote).

- Platform layer: `PLATFORM`, `ANDROID_SERIAL` and `APP_REPO` in the gitignored `.env` (`scripts/lib/platform.sh`, `scripts/lib/platform.mjs`). The iOS path is unchanged when `PLATFORM=ios`.
- Toolchain: Maestro 2.12 and openjdk@17 (Homebrew), adb, the Android SDK from Homebrew's `android-commandlinetools` (platform 36, build-tools 36, NDK 27.1, CMake 3.22.1, emulator, Android 16 arm64 image), maestro-runner 1.1.29 in `build/tools/` (SHA-256 checked, telemetry off). Xcode 27.1 is installed but its licence is not accepted yet, which stops `/usr/bin/git` and `python3` until the owner runs `sudo xcodebuild -license accept` (meanwhile `DEVELOPER_DIR=/Library/Developer/CommandLineTools` works around it).
- Test devices and the run form (2026-10-29): one ▶ per test, area and test suite opens a form (device, platform, package, backend; `docs/how-to-run.md`). The emulator `MF_QA_Pixel` (`ANDROID_SERIAL=emulator-5554`, Pixel 7, Android 16; Turkish, Istanbul; a run starts it when it is off) runs a library package (none on 2026-10-31, see Packages) or the app already on it; the Samsung phone (`PHONE_SERIAL=R5GL65T2LKF`) runs its own app, today the Play Store internal-test build 1.6.5 (245) on the live backend (read from its APK), so only `prod-safe` flows run there, flow by flow, or a library package after the form's warning (it uninstalls the Play build). iOS runs on the simulator "MF QA iPhone 17". Checked end to end through the form: emulator + library package, emulator + the app on it, and the Smoke suite (all green); the phone paths were checked before the form (2026-10-29) and the server's refusals (no tick, iOS, suite on the wrong backend, unknown package) by request. Since 2026-10-31 each row checks only its own question, in order (the platform its device, the package whether the platform's library has one, the backend whether there is one for it); the rows after one with no answer that can run say to answer it first, the device's state is said once (under the platform), and the summary line names the first thing in the way, with "Paketler'e git" for a missing package (checked on the empty library and on a throwaway package, without running).
- Packages: the library is empty. All four packages were deleted on 2026-10-31 at 12:47: test 1.6.5 (245) `d3c1e889` and 1.6.5 (242) `956a6bac`, live 1.6.5 (245) `d3c1e889`, and the iOS test package 1.6.5 (33) `d3c1e889`; a run needs a new one first. The Android ones were built from source by `scripts/build-android.sh` (debug-signed, OTA and analytics off, arm64; 24 minutes the first time, 3 after). The Paketler page groups the library by platform, Android then iOS, each with its test and live test packages, and deletes any package, the one in use too: the newest one left takes over (2026-10-30, checked on throwaway packages of both platforms).
- Store packages (2026-10-29): the Paketler page splits into "Derlenen paketler" and "Mağaza paketleri" (Google Play internal testing: list and download; TestFlight: list only), `scripts/lib/store.mjs`. Not connected yet: the Play service account and the App Store Connect key come from the admins (`.env.example`), and the clients are tested only against a local stand-in, not the real APIs. The phone's Play build 1.6.5 (245) carries Play's protection, so a copy does not open on the emulator (checked); the download takes Play's unprotected APKs instead.
- Pilot (2026-10-28), three pilot flows outside the repo (sign-in screen, guest, keyboard) on the emulator: Maestro 3/3 runs green (9/9 flows, about 69 s a run), maestro-runner 3/3 green with the same YAML unchanged (about 48 s), the same steps taken, including the conditional ones. The dashboard reads a Maestro run of the run script end to end (steps in Turkish, screenshots, logcat). Still open: the dashboard reading maestro-runner's reports, and the iPhone leg.
- Findings on Android: a flow's `clearState` also clears the app's own language, so the emulator's system language is Turkish (on a phone the run will have to clear the app and set its language before each flow); Google's "Location Accuracy" dialog can cover the app after entering the home screen (`subflows/dismiss-location-settings.yaml` declines it, checked with location off); `hideKeyboard` presses BACK (`subflows/dismiss-keyboard.yaml`, checked); Maestro types ASCII only on Android.
- Cases and flows (2026-10-29): the owner's login and register cases from `qa-automation` are in `docs/test-cases/auth-session.md` (36 cases: 20 automated, 16 blocked by a test account or the e-mailed code) with 20 flows in `maestro/flows/auth/` (smoke 2, regression 17, known-bug 1; three `android-only`). New shared steps: `open-sign-up`, `submit-sign-in`, `signin-identifier-error`, `register-email-error`, `dismiss-location-settings`. Bug reports: BUG-001 (username limit 50, message says 150), BUG-002 (password toggle labels English).
- iOS simulator (2026-10-29): CocoaPods 1.17 from Homebrew; the first iOS package, test 1.6.5 (33) `d3c1e889`, built with Xcode 27.1 (`PLATFORM=ios scripts/build-ios-sim.sh test d3c1e889`; deleted on 2026-10-31); `auth/continue-as-guest` passed from the run form on "MF QA iPhone 17" (iOS 27.0). No iOS live test package yet. The iPhone still waits for the maestro-runner pilot.
- Devices box (dashboard sidebar, 2026-10-29): the four kinds of test device with a status dot each and an ⓘ legend: iOS simulator "MF QA iPhone 17" (created on this Mac: iPhone 17, iOS 27.0, Turkish; Xcode's iOS 27.1 runtime only supports the iPhone Duo; no iOS package yet), Android emulator, the paired iPhone 15 "Ayça" (iOS 26.4, Developer Mode on; its MediFinder build number shows once it is connected) and the Android phone.
- Test accounts: `.env` (`MAESTRO_<ROLE>_*`), none filled in yet: the six account cases (TC-GIRIS-012–014, 021, 022, 105) wait for a patient account.
- Unit tests: 23, green (`node --test 'scripts/tests/*.test.mjs'`).

## Next

- The iPhone leg of the pilot: the owner accepts the Xcode licence, gives a Team ID, connects the iPhone (Developer Mode on) and gets an IPA signed for it from the developers; then the same three flows with `scripts/maestro-runner.sh --platform ios --team-id …`, three green runs.
- If the pilot holds: a runner switch in `.env` (`RUNNER=maestro|maestro-runner`) for the run script, and the dashboard reading maestro-runner's `report.json` (it marks a conditional block that did not run as passed, not skipped).
- Night-time discovery on the emulator: a scheduled Claude Code task, read-only on the test backend, drafts marked "Taslak" (designed after the pilot).
- Fill in a patient account in `.env`, then try `subflows/sign-in.yaml` and automate TC-GIRIS-012–014, 021 and 105 (`/automate-case`); more areas' cases after that.
- Version reading for Android packages in `scripts/lib/app.mjs` and `scripts/affected-areas.mjs` (they still read the Xcode project; `scripts/lib/packages.sh` already reads `android/app/build.gradle`).
- Linear: connect this owner's workspace before `/linear-bug`.
- Connect the stores: once the admins provide a Play service account (invited in Play Console with access to MediFinder) and an App Store Connect team key, put the key files outside the repo and their paths in `.env`; then check a real listing and one Play download (which splits Play returns for the emulator, and that the unprotected build opens there).

## Open questions for the dev team

- The commit hash of each TestFlight and App Store build, and whether it had uncommitted changes.
- Which Xcode version they build with.
- Whether they publish OTA updates to the "production" channel, which TestFlight builds also listen to.
- The test backend accepts a fixed e-mail verification code. Confirm that production never does.
- A separate OneSignal app for test builds (ours now switch push off instead).
- Crashlytics and Firebase read access for QA.
- Which commit the TestFlight 1.6.5 build came from: several builds share version 1.6.5 (the build number moved again in `72c2a82f`, after the 1.6.5 bump), and the home screen differs between them.
- OTA runtime versions: `34971c65` (1.6.4 (11)) set 1.6.4, `06a0b0c4` (1.6.4 (13)) went back to 1.6.3 in app.json, `a0c347b3` (1.6.5 (15)) set 1.6.5. Then `3d8d89e3` updated the native `react-native-reanimated` (4.5.1 → 4.5.5) without a runtime bump, so 1.6.5 builds from `a0c347b3` and later ones share runtime 1.6.5 with different native code. Was an OTA update published under 1.6.3 or 1.6.5 since then?
- Whether production already serves the contracts 1.6.5 relies on: reaction keys, the new `/consultation/create/` fields incl. `create_account`, `/user/consultations/*`, `/list-sales/*`.
- An Android build for the test backend (apiv3), or the Gradle setup to build one here: the Play Store build talks to the live backend, so only `prod-safe` flows can run on it.
- Which commit each Play Store build (versionCode) came from: the phone has 1.6.5 (245), while `android/app/build.gradle` on `dev` said 235 on 2026-10-22.

## Known issues

- Maestro Studio or a Maestro MCP server with a live session for the phone makes every CLI flow fail within a second ("Device server died"); runs stop before starting when they see one.
- On Android, Maestro's `hideKeyboard` presses BACK; use `subflows/dismiss-keyboard.yaml`.
