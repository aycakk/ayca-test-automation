# Status

Updated 2026-10-27.

## Where things stand

Phases 0–2 are done. Phase 3 added the API readiness check, sign-in screen tests and the test account setup; Android was postponed by the user. On 2026-10-27 deep link and community flows, the known-bug group and the local test dashboard ("MF Test Paneli") followed. The same day, the patient test account applied for a clinic page and a practitioner page, which the team approved; patient, practitioner and clinic admin flows followed, and in the evening the first flow that writes: a message from the patient to the practitioner account. Then the new-package workflow: the dashboard's Paket box and a release report that lists the manual cases by ID and drafts the new ones. Around midnight the Paket box gave way to a package library (Paketler: any commit built for either backend and kept) and a Test planı page that compares two packages from it and lists the automated and the manual scenarios, with an automation queue that hands written cases to Claude (`/automate-case`).

- Toolchain: Xcode 27.1 at `/Applications/Xcode-27.1.0.app`, used only for app builds (the default Xcode 26.2 is unchanged); Java 17, CocoaPods 1.17, Maestro 2.12.0.
- Test simulator "MF QA iPhone 17" (iOS 26.3, Turkish). Each run restarts it, reinstalls the app and sets the location to Istanbul.
- Builds of commit `9992edf8` (dev, 2026-10-22, app 1.6.5 (19)) for the test and prod backends, with OTA updates, analytics and push off.
- Suites (results of 2026-10-27):
  - smoke: 9 guest flows on test, green (about 3 min)
  - regression: 18 flows on test, green: search, profile, explore, location, the sign-in screen, five deep links (reset password, invalid login link, invalid team invite, a one-image post, a post with images and a video) and three community flows (feed filters, guest "+" and comment guards, post detail) (about 8 min)
  - known-bug: 3 flows, all still failing as expected on 2026-10-27 16:02 (guest "Talebim" link, username length message, and the practitioner's Atlas message, BUG-024, which signs in with the practitioner account); see "Findings" and `docs/bug-reports/`
  - prod-safe: 10 flows on prod, green (about 3 min)
  - language tour: 16/16 languages, welcome screen and home tab (about 6 min)
  - API readiness: 158 endpoints from the service code; none missing on prod that test has (about 2 min)
  - signed-in: 10 flows plus 1 known bug, each tagged with the role of its account (the message flow carries two); 10/10 green together on 2026-10-27 19:28 (about 15 min), with no test password left in its report or in Maestro's logs. Patient (new patient account), all reading only: sign-in and the session kept after a relaunch; the Sen panel, Sağlığım and the empty consultation list; settings with Hesap bilgileri, Bilgilerim and Uygulama ayarları; sign-out back to guest; the empty inbox and the new chat search; another patient's "Talebim" link answering "Talep bulunamadı". Practitioner: TC-ROL-003 (Sen panel, İşletmem rows, settings, Planım) and the re-apply lock (TC-ROL-010 step 5). Provider admin: the clinic identity's panel, İşletmem with "Ekip" and the team screen (TC-ROL-004 in part). Patient and practitioner together: the patient finds the practitioner by username and sends a message, the practitioner sees the unread counts and reads it, the patient deletes it ("İptal" first), the practitioner still has it and deletes the conversation (TC-MESAJ-001, 007, 008, 012); it writes only between our two accounts and leaves both inboxes empty. Sign-in goes through `maestro/subflows/sign-in.yaml`, which also dismisses iOS's late "Parola Kaydedilsin mi?" prompt (its title has a no-break space, which made the first runs fail).
- Test accounts (Keychain, `scripts/accounts.sh list`): `practitioner` is the first account, registered by the tester through the app's sign-up on 2026-10-27 (which also ran TC-GIRIS-003) and moved from `patient` after its practitioner approval. `patient` is a second account the tester registered the same day. `provider-admin` is a copy of `practitioner`: the same account manages the approved clinic. The patient's and the practitioner's public usernames are saved too (`scripts/accounts.sh username`), for flows that look an account up. Every report and log shows the passwords as `********`. iOS once warned after sign-in that the first account's password appeared in a data leak; the sign-in subflow dismisses that warning.
- Professional roles (2026-10-27): from the patient account the tester applied for a clinic page ("QA Test Kliniği", Diş Kliniği) and an independent practitioner page (Doktor, MD, Aile Hekimliği). The team approved the practitioner page around 15:00 and the clinic between 16:41 and 16:51. The practitioner approval turned the account itself into the practitioner: its main identity is now "Ana · Aile Hekimliği" with the professional Sen panel (plan, credits, İşletmem), and it no longer has a separate patient identity. The clinic is a second identity, switched from the Sen tab's name menu or Hesabım > "Profil değiştir"; as the clinic, İşletmem shows "Ekip" (DECISIONS.md). Manual cases TC-ROL-009, 010 and 003 passed with extra findings, TC-ROL-014 failed (`docs/test-reports/2026-10-27-pro-applications.md`).
- Nightly run every day at 03:00 (or when the Mac wakes), summary in `reports/nightly/latest.md` and a macOS notification. Since 2026-10-28 it tests the packages in use and builds nothing; its summary names them. A full run started from the dashboard on 2026-10-27 12:06 was green everywhere (smoke 9/9, regression 18/18, language tour 16/16, prod 10/10, known bugs still there, no endpoint missing on prod) in 28 minutes; a night now keeps about 120 MB of reports instead of half a gigabyte.
- Tests are grouped by area of the app (`maestro/flows/<area>/`, 15 areas in `docs/areas.md`; 11 have automated flows), with smoke, regression and the other groups as tags. Areas with manual cases only: notifications, payments, list sales, leads.
- Test dashboard: the "MF Test Paneli" app in ~/Applications (or `scripts/dashboard.sh`) opens http://localhost:4747, which starts suites or single flows, shows live progress, stops runs and shows every report; a test's detail shows its steps with their screenshots, the app's failed network calls by step, crash traces and the logs. Since 2026-10-27 evening it is full width with its pages in a left sidebar (Genel bakış, Paketler, Test planı, Senaryolar, Geçmiş); the tests page went into the areas page, which became Senaryolar on 2026-10-28: area cards without a filter, and with a filter or the search one list of automated and manual scenarios grouped by area; the nightly page went into Geçmiş, where each night is one row with its group runs folded under it. Senaryolar filters by kind (40 automated, 151 manual), role (flows: 29 guest, 7 patient, 4 practitioner, 1 provider admin, 0 provider member; manual cases: 39, 78, 57, 42, 5), priority and automation status (31 writable today). Every non-obvious element has a tooltip of the dashboard's own.
- Packages and test plan (2026-10-28): the package library (`build/packages/<env>/<commit8>/`, `scripts/packages.sh`) holds 1.6.5 (19) `9992edf8` as test and live test package (both in use) and 1.6.5 (15) `a0c347b3` as test package (built in about 4 minutes). The dashboard's Paketler page builds any commit for either backend and picks the package in use; Genel bakış shows the packages in use as two selects. Since 2026-10-28 the test plan is Claude's scan, not a rule-based one: the Test planı page opens a request, the tester pastes `/test-plan <base> <target>`, Claude reports each step to the page and writes the plan into `docs/test-plans/<base8>-<target8>/` (automated flows and manual cases with why and priority, risks, fixes, a Turkish report). The page runs the plan's flows not run yet on the package under test, keeps every run and the tester's manual results, and answers a repeated pair with its record. The whole round trip was tried with a throwaway plan (request, steps, ready, a 3-flow run recorded in the plan, manual results, the same-pair warning, the plan's own address); no real scan has run yet. A run on a package not in use passed (`PACKAGE=a0c347b3`, onboarding 1/1). Written cases carry an automation status from a fixed vocabulary (`docs/test-cases/README.md`), reviewed for all 151 on 2026-10-28: 1 Otomatik, 26 Kısmen, 14 Yazılabilir, 108 Engelli, 2 Elle kalır; 31 can be queued today. The queue's `/automate-case` line hands them to Claude.
- Linear (2026-10-27): the tester's own free trial workspace is connected through the Linear connector (OAuth). `/linear-bug` sent BUG-029 as [AYC-5](https://linear.app/ayca-test-automation/issue/AYC-5) with priority, labels and a cropped screenshot; reports stay the source of truth and get a "Linear" row. The company workspace comes next, once the team invites the tester (`docs/linear.md`).
- Bug reports ready to send: 30 in `docs/bug-reports/` (8 high, 10 medium, 12 low), each from the template in `docs/templates/bug-report.md`; the dashboard copies a filled-in report for any failed test. Filled-in test reports go to `docs/test-reports/`.
- Release impact reports are part of the test plans now (`/test-plan`, `docs/test-plans/`); the first sample report, for 1.6.2 → 1.6.5, stays in `docs/releases/`.
- Release checklist, test report template, the request to the dev team (`docs/testid-request.md`) and the app map.
- Manual test cases for the flows automation cannot reach yet: 151 in `docs/test-cases/` (P0 31, P1 84, P2 36), written from the code of `9992edf8`; those run so far carry a "Gözlenen" line (TC-ROL-003, 004, 007, 009, 010, 014, 015 and TC-MESAJ-001, 007, 008, 012). Coverage table in `docs/coverage.md`: of 94 screens 28 automated, 41 manual only, 10 dead routes, 15 gaps (reviews, medications, community writing, `SearchFocus`, `FindProviders`, `AtlasMyArticles`).

## Next

- The rest of TC-ROL-004 (each İşletmem row, the clinic inbox, business settings, billing) and TC-ROL-006 (identity switching from every place; Hesabım's sheet needs the accessibility fix).
- Linear: once the team invites the tester, reconnect the connector to the company workspace, fill in its team, project and labels in `docs/linear.md`, and send the reviewed reports (security ones only where the team says).
- First real `/test-plan` scan: the tester's pair 1.6.2 (1) `b094b311` → 1.6.3 (5) `1e573e01` (both packages are in the library). Then the next package from the developers; check the area mapping in `docs/areas.md` against what the scan finds and adjust its paths.
- First `/automate-case` run on the queue: start with writable P0 and P1 cases of the changed areas.
- Patient flows that write data, if the tester wants them: a quote request (its form is a bottom sheet, so it waits for the accessibility fix), profile edits that put the values back.
- The rest of messaging: media and documents (TC-MESAJ-003, 004, with a fixed set of test files), the other side's message (TC-MESAJ-007 step 3), marking a conversation read by swiping (TC-MESAJ-008 step 1).
- The provider member role needs a practitioner account that the clinic invites (TC-ROL-005, 016, 017).
- Stricter sheet assertions once the bottom sheet accessibility fix lands; switch selectors to testIDs as they arrive.
- When a known-bug flow passes, change its tag to `regression`; it stays in its area folder (the nightly summary says when).
- The quote form and other sheet-based flows, after the accessibility fix.
- Android: emulator, build script and the same flows.

## Open questions for the dev team

- The commit hash of each TestFlight and App Store build, and whether it had uncommitted changes.
- Read access to lokaldehub/mf-mobile for this Mac's GitHub account. Until then the nightly run cannot fetch new code and keeps testing the last pulled commit.
- Which Xcode version they build with.
- Whether they publish OTA updates to the "production" channel, which TestFlight builds also listen to.
- After both approvals the home screen still shows the "Profilin doğrulanıyor" card (BUG-025): is the practitioner application still "pending" on the server?
- The test backend accepts a fixed e-mail verification code. Confirm that production never does.
- A separate OneSignal app for test builds (ours now switch push off instead).
- Crashlytics and Firebase read access for QA.
- Which commit the TestFlight 1.6.5 build came from: several builds share version 1.6.5 (the build number moved again in `72c2a82f`, after the 1.6.5 bump), and the home screen differs between them.
- OTA runtime versions: `06a0b0c4` set `runtimeVersion` in app.json to 1.6.3 while Expo.plist stayed at 1.6.4, and native code changed within 1.6.5 without a runtime bump (from the sample report; to be confirmed).
- Whether production already serves the contracts 1.6.5 relies on: reaction keys, the new `/consultation/create/` fields incl. `create_account`, `/user/consultations/*`, `/list-sales/*`.

## Findings to raise with the team

- The app calls endpoints that neither backend serves (404 on test and prod, 2026-10-27): `/community/stories/`, `/community/stories/me/`, `/user/appointments/`, `/user/me/image/` (POST, profile photo upload), `/user/community/actions/v2/`, and the list endpoints `/practitioner/` and `/provider/`. Five paths with ids also answer 404 (to be confirmed). `/atlas/articles` is called without its trailing slash and gets redirected.
- After a failed sign-in, the error toast stays on screen on the next screen ("Şifreni mi unuttun?") and covers its title.
- A guest who opens a "Talebim" link (`medifinder://my-request/<id>`) gets an empty screen with only its title; the app's other guest guards open the sign-in sheet instead (flow `quote/deeplink-my-request-guest.yaml`, 2026-10-27).
- An invalid or expired team invite link leaves the user on a screen without any button or header: `TeamInviteJoinScreen` has `headerShown: false`, and its error state (`QueryStateView` without `onRetry`) shows only the title and "Bu davet linki geçerli değil." Whether the iOS edge swipe still goes back was not checked.
- Community accessibility: the "+" (create post) button has no label, each feed card is one accessibility element (its like, comment, bookmark and "…" buttons cannot be reached separately), and a two-photo before/after card was missing from the accessibility tree altogether (2026-10-27; details in `docs/testid-request.md` §2).
- Seen once: on the morning of 2026-10-27, post 1699 (images and a video) opened through its link showed "Bu gönderi artık mevcut değil" while `GET /community/posts/1699/` answered 200 to us; later that day it opened normally. The app shows that message only when the same request returns 404, so the backend answered 404 to the app at that moment. `community/deeplink-post-mixed-media.yaml` watches for it.
- From reading the code of `9992edf8` (the manual cases mark each one; to be confirmed on a device with a test account):
  - The list request statuses are swapped in the translations: `screens.listSales.requests.status.rejected` is "Tamamlandı" (hint "Sıranız aktif.") and `completed` is "Reddedildi" (hint "Bu talep kabul edilmedi."), so a rejected request reads as completed (TC-LISTE-009; the translation file confirms it).
  - Sign-in rejects usernames over 50 characters (`USERNAME_MAX_LENGTH = 50`) with the message "en fazla 150 karakter", in every language (BUG-004; seen on the simulator, now a known-bug flow).
  - When sending a message fails, the typed text is cleared; a chat opened only by its id shows empty and cannot send (TC-MESAJ-009, TC-MESAJ-010).
  - One step of the provider application changes the personal account's location and website, while the screen says the opposite (TC-ROL-014).
  - After a 409 on the first subscription purchase, the code meant to refresh the screen never runs (TC-ODEME-007).
- From the app's network calls in the simulator log (test detail in the dashboard, 2026-10-27 regression run):
  - Opening the community tab as a guest gets three 404s every time, which matches `/community/stories/` missing on both backends (BUG-009).
  - In search results, one doctor's profile photo (`media/profiles/profile-images/dr-serkan-aygn-842b95af.webp`) answers 403 from S3, so it shows broken; whether production has the same gap is not checked.
  - Every launch starts with a failed `/api/health/` call (connection error after about 1 ms, possibly cancelled) and a 401 (guest call to an endpoint that needs a session).
  - Our simulator builds still contact `ep2.facebook.com` (incl. `server_domain_infos`), the Crashlytics settings endpoint and Mixpanel (with the `qa-disabled` token, so no real project receives events). Whether the Facebook calls log app events to the production app is to be checked; until then a test run may count there.
- From the professional applications (2026-10-27, BUG-018–023):
  - The clinic form's "Devam" updates the personal account's location and website (`PATCH /user/update/`) while the screen says the personal account is not affected (BUG-018, high). Shown at 17:37 with the patient account: its location went from İzmir to the form's İstanbul without any application being sent (TC-ROL-014), then was set back.
  - After a practitioner application the app shows the generic welcome with "Profesyonel sayfa ekle" instead of "under review", and "Başvurularım" lists only clinic applications (BUG-019).
  - Smaller: the name typed in the search is not carried into the form, gallery documents are uploaded as WebP, the practitioner's service screen describes category fields it does not have, and the keyboard hides the search results (BUG-020–023).
  - Before approval a pending clinic identity can be selected, but it only shows a preview ("Profiliniz onay sürecinde"), and İşletmem stays inactive.
  - The service list is not filtered by type or specialty: a dental clinic and a family doctor see the same list (product question, in BUG-022).
- On relaunch, the home screen's "Yakınımdakiler" chips briefly showed the raw English keys "hospital", "pharmacy", "clinic", "doctor" before the Turkish names (simulator, 2026-10-27).

- The Sen tab's gear, several back arrows, the chat's send button and the sign-out and "Mesajı Sil" confirmations cannot be used with a screen reader (BUG-026).
- From the message test between our patient and practitioner accounts (2026-10-27, BUG-027–030):
  - The approved practitioner's "İletişim" sheet shows the e-mail entered as the "corporate e-mail" of the application, which the application screen promised not to publish; signed-in users see it in full, guests masked (BUG-027, high).
  - "Mesajı Sil" removes a message only for the sender; the receiver keeps it and the dialog does not say so (BUG-028). A deleted conversation comes back with its whole history when the other side writes again (BUG-030).
  - The server turns long numbers in a message (10 and 11 digits, phone numbers) into "***" for both sides without telling the sender (BUG-029).
  - The new chat search lists the searching user too, when the name matches (TC-MESAJ-012 step 5).
- In our builds the app shows its own "Bildirimleri aç / Şimdi değil" sheet on every 5th cold launch of a signed-in session, because OneSignal is off and the app sees no push permission. Real users without permission get it too (by design); flows stay below that many relaunches.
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
- iOS says the first test account's password (now the `practitioner` account) appeared in a data leak. The sign-in subflow dismisses the warning; a unique password would end it (change it in the app, then `scripts/accounts.sh set practitioner`).
