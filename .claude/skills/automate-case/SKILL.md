---
name: automate-case
description: Turn written manual test cases (TC-<AREA>-<n> in projects/medifinder/test-cases/, or another project's TC-DC-…, TC-SER-…, TC-ENT-… in projects/<id>/test-cases/) into Maestro flows - read the case and the app's code, write the flow in the area's folder with the right tags, run it until it is stable, then mark the case automated and update the coverage docs. Use when the user pastes the dashboard's "/automate-case TC-…" line from the automation queue, or asks to automate specific written cases.
argument-hint: "<TC-ID> [TC-ID …]"
---

# Written case → Maestro flow

## Which project

The panel tests several apps (`projects/<id>/project.json`; AGENTS.md "Projects"). A case id names its project: `node scripts/lib/projects.mjs case <id>` (TC-DC-… Dr Calendar, TC-SER-… 7W, TC-ENT-… MF ↔ DC, other TC-… MediFinder), and `node scripts/lib/projects.mjs info <project>` prints its folders, source repo and account project. Everything below is written with MediFinder's folders; for another project read them from its definition:

- cases `paths.cases` instead of `projects/medifinder/test-cases/`, flows `paths.flows/<area>/` instead of `projects/medifinder/maestro/flows/<area>/`, subflows `paths.subflows`, bug reports `paths.bugs` with its `bugPrefix`;
- the app's code: the repo in `info`'s `repo.path` (its variable `repo.env` in `.env`), read-only like mf-mobile; Dr Calendar's texts are in `src/i18n/locales/tr.json`;
- every command runs with the project: `PROJECT=<id> node scripts/automation.mjs …`, `PROJECT=<id> AUTOMATION_CASE=<id> scripts/run-ios-tests.sh <env> <paths.flows>/<area>/<file>.yaml` (started from the dashboard, `PROJECT` is already set);
- the project's rules: `keepAppData` projects (Dr Calendar, 7W, MF ↔ DC) keep the app's session between flows, so a flow starts from it (Dr Calendar: `subflows/ensure-session.yaml`) and leaves it signed in; 7W's only backend is its live one (the backend `prod`), so its flows must be `prod-safe` and anything that writes waits for the tester; a flow that writes data gets the tag `write` and runs only on its own.

The tester queues writable cases on the dashboard (Test planı page, or a case's window) and pastes `/automate-case <ids>` here, or presses "Claude ile otomatikleştir" there, which runs this skill without a chat (`scripts/automate.sh`). Each id is one written case in `projects/medifinder/test-cases/<file>.md`; its `**Otomasyon:**` line follows the vocabulary in `projects/medifinder/test-cases/README.md` ("Otomasyon durumu"). Work through the ids one at a time.

## Progress on the dashboard

The tester follows the work on the dashboard, not in the chat, so report as you go (`scripts/automation.mjs`, Turkish texts):

- First `node scripts/automation.mjs start <ids…>` (a start the dashboard already made for the same ids is kept).
- Each step of a case: `node scripts/automation.mjs step <id> "<n>/5 <what is happening>"`, the five steps being 1 the rules and the case, 2 the screen and its texts, 3 writing the flow, 4 the runs ("4/5 Üç kez koşturuluyor"), 5 the case and coverage records.
- Each test run reports itself as a try of the case (result and the failed step's reason; `scripts/summarize-run.sh` calls `automation.mjs attempt`), so the tester sees the tries between steps. Started from the dashboard, `MF_AUTOMATION_CASES` already names the cases; from the chat, start every run line with `AUTOMATION_CASE=<id>` (Running).
- How it ended: `done <id> <area/file.yaml> ["<what stays manual>"]`; `ask <id> "<question>"` when it needs the tester (an account to create, a yes before writing data others can see); `skip <id> "<why>"` when it is not writable after all; `fail <id> "<why>"` when no stable flow came out (a bug report, a blocker). Then `node scripts/automation.mjs end`.

Started from the dashboard, nobody can answer until the end: record a question with `ask` instead of waiting, and go on with the next id.

## Before writing

1. Read AGENTS.md "Conventions": selectors by Turkish text, bottom sheets, iOS password prompts, the notification sheet on every 5th launch, deep links, password handling, what `prod-safe` means, and the platform rules (`appId: ${APP_ID}`, `when: platform:`, `subflows/dismiss-keyboard.yaml` instead of `hideKeyboard`). `PLATFORM` in `.env` says which device the flow runs on here (Android on the current Mac); write it so it runs on both when the screen is the same.
2. Read the case: role, preconditions, steps, expected results, and its "Otomasyon" line. In scope are `Yazılabilir` cases and `Kısmen` cases with "Kalanı yazılabilir". For anything else, say why and skip it.
3. Check the blockers again against today's facts:
   - Role accounts: `scripts/accounts.sh list test` (or `prod`) shows which roles have an account on that backend; never print e-mails or passwords. When the case needs an account that is not saved (a clinic member, a second patient), ask the tester to create it, say what it needs, and go on with the other ids. They add it on the dashboard's Hesaplar page (backend, role, e-mail, password).
   - Data the flow would write on the shared test backend (apiv3), every night: reading, signing out, messages between our own patient and practitioner accounts, and changes to our own accounts that the flow puts back need no question. Anything other people can see (quote requests, posts, comments, likes, reviews, applications, payments, lead purchases) needs the tester's yes first: ask once per case and say exactly what would be written.
4. Find the screens and their exact Turkish texts in the app's code, at the commit of the test package in use (`commit_full` in `$(scripts/packages.sh path test)/build-info.txt`): `docs/app-map.md` maps routes to screens; read `src/i18n/tr.json` and the screen components with `git -C "$APP_REPO" show <commit>:<path>` (`APP_REPO` in `.env`). On Android with the phone's own app in use there is no commit: use the newest commit of the app's `dev` branch and check the texts on the phone. Never modify mf-mobile.
5. Reuse what exists: the flows in the same area folder and `projects/medifinder/maestro/subflows/`.

## Writing the flow

- File `projects/medifinder/maestro/flows/<area>/<short-kebab-name>.yaml`, the area being the case's area (`docs/areas.md`). Its `name:` is Turkish and says what it checks.
- Tags: `regression` (`smoke` only if the tester asks); `signed-in` plus `as-<role>` for each account it uses; `deeplink` when it opens one; `prod-safe` only when the flow causes nothing the backend records; `iphone` only after three passes on the iPhone (Running).
- Start through `subflows/enter-as-guest.yaml`, `subflows/allow-notifications.yaml` or `subflows/sign-in.yaml` with `EMAIL` and `PASSWORD` from the role's `MAESTRO_<ROLE>_*` values; open deep links through `subflows/open-deeplink.yaml`.
- Assert the case's expected results step by step, with a comment `# TC-<AREA>-<n> <step>` above each group of steps so the flow maps back to the case.
- Read test data from the backend at run time with a `runScript` helper in `projects/medifinder/maestro/scripts/`; never hard-code ids of data people can delete.
- Leave the test accounts as they were: put settings back, delete the messages it sent.
- Version label: `node scripts/app-code.mjs since <area/file.yaml>` prints `# since: …` when the flow's texts came after the oldest package of the library; put that line at the end of the flow's header (before `---`). When the case has a `Sürüm` line and the flow tests that feature, use the case's version and commit if they are newer. `node scripts/app-code.mjs labels` checks them all.

## Running

- Run it with `AUTOMATION_CASE=<id> scripts/run-ios-tests.sh test projects/medifinder/maestro/flows/<area>/<file>.yaml` (the prefix lists the run as a try on the dashboard; keep it on the REPEAT and PACKAGE runs below too), never a bare Maestro command for signed-in flows: the run script blanks the passwords afterwards. The test device is shared: wait while `scripts/dashboard.sh busy` says a run is going. On Android the run stops when Maestro Studio or a Maestro MCP holds the phone; then ask the tester to close it, never kill it yourself.
- It must pass three times in a row: `REPEAT=3 scripts/run-ios-tests.sh test projects/medifinder/maestro/flows/<area>/<file>.yaml` prepares the device once and runs the flow three times into one report (each repetition still starts the app clean), which is faster than three runs that each reinstall it; all three must pass. While a flow is still failing, try single runs; the REPEAT=3 run is the proof. Fix flakiness with waits on elements, not sleeps.
- Test plans: `node scripts/test-plan.mjs plans-with <TC-id>` lists the ready plans that list the case, with the package each tests. Make the REPEAT=3 run on the package of the newest such plan (`REPEAT=3 PACKAGE=<target8> scripts/run-ios-tests.sh test projects/medifinder/maestro/flows/<area>/<file>.yaml`), and run it once on every other plan's package; a live test package only takes prod-safe flows. Record each run in its plan with `node scripts/test-plan.mjs record-run <plan-id> reports/<run> --by claude`. Then "Koşulmayanları çalıştır" on the plan page does not run it again.
- A plan's package can be older than the one you wrote the flow for. A flow whose label that package lacks is set aside on the plan page by itself: do not run it there. When it fails there for another reason the package's age explains (check with `node scripts/test-plan.mjs check-texts <plan-id>` and the code at its commit), it is not a bug: fix the label if a later app version brought the difference, or else set the flow aside in that plan with `node scripts/test-plan.mjs set-aside <plan-id> <area/file.yaml> "<why, in Turkish>"`. Either way the plan page shows it greyed and keeps the case on its manual side.
- When the app misbehaves, do not bend the flow around it: write a bug report (`projects/medifinder/bug-reports/`, from the template) and, if the tester agrees, keep the flow tagged `known-bug`.
- A step that turns out impossible (hidden in a bottom sheet, needs a real device) becomes a blocker on the case instead.
- The iPhone, when the dashboard's Cihazlar box shows it ready (connected, unlocked) and the flow can start from the state its TestFlight app is in (the guest home; never the welcome screen): try it there too with `IPHONE_TRY=1 PLATFORM=ios IOS_DEVICE=iphone REPEAT=3 scripts/run-ios-tests.sh test projects/medifinder/maestro/flows/<area>/<file>.yaml`, and after three passes add the tag `iphone`, which lets the run form offer it there. The app is the tester's own install and is never reset: the flow must leave it as it found it. iOS hides a bottom sheet's content: check the sheet itself there (`when: platform: iOS`) and leave its content to the screenshot.

## Afterwards

- The case's "Otomasyon" line becomes `Otomatik: \`maestro/flows/<area>/<file>.yaml\` (<steps>).`, or `Kısmen: … Engel: …` when part of it stays manual. Name the flow in exactly that form: the dashboard reads it, and on the plan pages a case that became Otomatik moves to the automated side with its flow.
- `docs/coverage.md`: the rows of the screens the flow now covers name it.
- `docs/STATUS.md`: the suite counts.
- Remove the handled ids from `build/automation-queue.json`; the dashboard also drops ids that are no longer writable.
- `node scripts/automation.mjs done|ask|skip|fail …` for the id, and `end` after the last one.
- Report in Turkish, per id: the flow file, the runs that passed, what it checks, and what is blocked or waits for the tester's answer. Commit only when the tester asks; a run started from the dashboard never commits.

## Rules

- Passwords, e-mail addresses and name-based usernames never go into flows, docs or the chat; they come from the accounts the tester saved on the Hesaplar page.
- Never tap 112 or "Hesabı sil". Flows stop before "Gönder" when a step needs an e-mailed code.
- Messages only between our own test accounts.
