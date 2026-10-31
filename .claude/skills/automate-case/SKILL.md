---
name: automate-case
description: Turn written manual test cases (TC-<AREA>-<n> in docs/test-cases/) into Maestro flows - read the case and the app's code, write the flow in the area's folder with the right tags, run it until it is stable, then mark the case automated and update the coverage docs. Use when the user pastes the dashboard's "/automate-case TC-…" line from the automation queue, or asks to automate specific written cases.
argument-hint: "<TC-ID> [TC-ID …]"
---

# Written case → Maestro flow

The tester queues writable cases on the dashboard (Test planı page, or a case's window) and pastes `/automate-case <ids>` here. Each id is one written case in `docs/test-cases/<file>.md`; its `**Otomasyon:**` line follows the vocabulary in `docs/test-cases/README.md` ("Otomasyon durumu"). Work through the ids one at a time.

## Before writing

1. Read AGENTS.md "Conventions": selectors by Turkish text, bottom sheets, iOS password prompts, the notification sheet on every 5th launch, deep links, password handling, what `prod-safe` means, and the platform rules (`appId: ${APP_ID}`, `when: platform:`, `subflows/dismiss-keyboard.yaml` instead of `hideKeyboard`). `PLATFORM` in `.env` says which device the flow runs on here (Android on the current Mac); write it so it runs on both when the screen is the same.
2. Read the case: role, preconditions, steps, expected results, and its "Otomasyon" line. In scope are `Yazılabilir` cases and `Kısmen` cases with "Kalanı yazılabilir". For anything else, say why and skip it.
3. Check the blockers again against today's facts:
   - Role accounts: `scripts/accounts.sh list test` (or `prod`) shows which roles have an account on that backend; never print e-mails or passwords. When the case needs an account that is not saved (a clinic member, a second patient), ask the tester to create it, say what it needs, and go on with the other ids. They add it on the dashboard's Hesaplar page (backend, role, e-mail, password).
   - Data the flow would write on the shared test backend (apiv3), every night: reading, signing out, messages between our own patient and practitioner accounts, and changes to our own accounts that the flow puts back need no question. Anything other people can see (quote requests, posts, comments, likes, reviews, applications, payments, lead purchases) needs the tester's yes first: ask once per case and say exactly what would be written.
4. Find the screens and their exact Turkish texts in the app's code, at the commit of the test package in use (`commit_full` in `$(scripts/packages.sh path test)/build-info.txt`): `docs/app-map.md` maps routes to screens; read `src/i18n/tr.json` and the screen components with `git -C "$APP_REPO" show <commit>:<path>` (`APP_REPO` in `.env`). On Android with the phone's own app in use there is no commit: use the newest commit of the app's `dev` branch and check the texts on the phone. Never modify mf-mobile.
5. Reuse what exists: the flows in the same area folder and `maestro/subflows/`.

## Writing the flow

- File `maestro/flows/<area>/<short-kebab-name>.yaml`, the area being the case's area (`docs/areas.md`). Its `name:` is Turkish and says what it checks.
- Tags: `regression` (`smoke` only if the tester asks); `signed-in` plus `as-<role>` for each account it uses; `deeplink` when it opens one; `prod-safe` only when the flow causes nothing the backend records.
- Start through `subflows/enter-as-guest.yaml`, `subflows/allow-notifications.yaml` or `subflows/sign-in.yaml` with `EMAIL` and `PASSWORD` from the role's `MAESTRO_<ROLE>_*` values; open deep links through `subflows/open-deeplink.yaml`.
- Assert the case's expected results step by step, with a comment `# TC-<AREA>-<n> <step>` above each group of steps so the flow maps back to the case.
- Read test data from the backend at run time with a `runScript` helper in `maestro/scripts/`; never hard-code ids of data people can delete.
- Leave the test accounts as they were: put settings back, delete the messages it sent.
- Version label: `node scripts/app-code.mjs since <area/file.yaml>` prints `# since: …` when the flow's texts came after the oldest package of the library; put that line at the end of the flow's header (before `---`). When the case has a `Sürüm` line and the flow tests that feature, use the case's version and commit if they are newer. `node scripts/app-code.mjs labels` checks them all.

## Running

- Run it with `scripts/run-ios-tests.sh test maestro/flows/<area>/<file>.yaml`, never a bare Maestro command for signed-in flows: the run script blanks the passwords afterwards. The test device is shared: wait while `scripts/dashboard.sh busy` says a run is going. On Android the run stops when Maestro Studio or a Maestro MCP holds the phone; then ask the tester to close it, never kill it yourself.
- It must pass three runs in a row. Fix flakiness with waits on elements, not sleeps.
- Test plans: `node scripts/test-plan.mjs plans-with <TC-id>` lists the ready plans that list the case, with the package each tests. Make the three runs on the package of the newest such plan (`PACKAGE=<target8> scripts/run-ios-tests.sh test maestro/flows/<area>/<file>.yaml`), and run it once on every other plan's package; a live test package only takes prod-safe flows. Record each run in its plan with `node scripts/test-plan.mjs record-run <plan-id> reports/<run> --by claude`. Then "Koşulmayanları çalıştır" on the plan page does not run it again.
- A plan's package can be older than the one you wrote the flow for. A flow whose label that package lacks is set aside on the plan page by itself: do not run it there. When it fails there for another reason the package's age explains (check with `node scripts/test-plan.mjs check-texts <plan-id>` and the code at its commit), it is not a bug: fix the label if a later app version brought the difference, or else set the flow aside in that plan with `node scripts/test-plan.mjs set-aside <plan-id> <area/file.yaml> "<why, in Turkish>"`. Either way the plan page shows it greyed and keeps the case on its manual side.
- When the app misbehaves, do not bend the flow around it: write a bug report (`docs/bug-reports/`, from the template) and, if the tester agrees, keep the flow tagged `known-bug`.
- A step that turns out impossible (hidden in a bottom sheet, needs a real device) becomes a blocker on the case instead.

## Afterwards

- The case's "Otomasyon" line becomes `Otomatik: \`maestro/flows/<area>/<file>.yaml\` (<steps>).`, or `Kısmen: … Engel: …` when part of it stays manual. Name the flow in exactly that form: the dashboard reads it, and on the plan pages a case that became Otomatik moves to the automated side with its flow.
- `docs/coverage.md`: the rows of the screens the flow now covers name it.
- `docs/STATUS.md`: the suite counts.
- Remove the handled ids from `build/automation-queue.json`; the dashboard also drops ids that are no longer writable.
- Report in Turkish, per id: the flow file, the runs that passed, what it checks, and what is blocked or waits for the tester's answer. Commit only when the tester asks.

## Rules

- Passwords, e-mail addresses and name-based usernames never go into flows, docs or the chat; they come from the accounts the tester saved on the Hesaplar page.
- Never tap 112 or "Hesabı sil". Flows stop before "Gönder" when a step needs an e-mailed code.
- Messages only between our own test accounts.
