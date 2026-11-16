---
name: test-plan
description: Scan two MediFinder packages for the dashboard's Test planı page - read the real code diff between their commits, pick the automated flows and the manual cases (by ID, with reasons and priorities) to run, write drafts for uncovered behaviour, and record the plan (plan.json and a Turkish report.md) in projects/medifinder/test-plans/<base8>-<target8>/ while reporting each step to the dashboard. Use when the user pastes "/test-plan <base> <target>" from the dashboard, or asks for a test plan, a release impact report, or what changed and what to test between two packages or commits.
argument-hint: "<base-commit> <target-commit>"
---

# Test plan: Claude's scan of two packages

## Which project

A plan belongs to the project in use (`PROJECT`, the dashboard's sidebar; `node scripts/lib/projects.mjs info` prints its folders and source repo). It compares two packages built from commits of the project's source repo: today that is MediFinder (`APP_REPO`, `docs/areas.md` maps its code to areas). Dr Calendar and 7W have only store builds without a commit in their libraries and no area table (`affected-areas.mjs` says so), and MF ↔ DC plans are written by hand (`projects/integration/test-plans/README.md`). For those, say what is missing instead of scanning. Every command below runs with `PROJECT=<id>` when it is not MediFinder.

The dashboard's Test planı page opens a request, `projects/medifinder/test-plans/<base8>-<target8>/status.json` in state `requested`, and gives the tester the line `/test-plan <base8> <target8>` to paste here. While you work, the page shows the steps you report through `node scripts/test-plan.mjs`. When you finish, it shows plan.json as lists the tester works through, and report.md as the full report. The record stays in the repo: whoever asks for the same two packages later gets this plan instead of a new scan. The record's format is in `projects/medifinder/test-plans/README.md`.

## Start

1. `node scripts/test-plan.mjs show <base8>-<target8>`.
   - No record (the tester asked in chat): create one with `node scripts/test-plan.mjs request test:<base8> test:<target8>`. Both packages must be in the library (`scripts/packages.sh list`); if one is missing, ask the tester to prepare it on the Paketler page.
   - A `ready` record: say so and give its link, `http://localhost:4747/?plan=<id>`. Scan again only when its state is `requested` again (the page's "Yeniden tarat").
   - A `notes.md` in the plan's folder holds the findings of an earlier scan that was stopped: read it first and go on from it instead of reading those areas again; check its "Unsure" items.
2. `node scripts/test-plan.mjs start <id>`. Report every step with `node scripts/test-plan.mjs step <id> "<n>/5 <short Turkish text>"`. The page marks a scan stalled after 20 minutes without a step, so report long steps in parts.

## Steps

1. **"1/5 Değişiklikler okunuyor".** Run `git -C "$APP_REPO" fetch --all`; it may fail without GitHub access, so then say how old the local copy is (`git -C "$APP_REPO" reflog -1 --date=iso`). Make a first pass with `node scripts/affected-areas.mjs <base> <target>` and `scripts/release-diff.sh <base> <target> > build/release-diffs/<base8>-<target8>.md`. Then read the real diffs with `git -C "$APP_REPO" diff <base> <target> -- <path>`, the risky areas first: payments, sign-in and session, roles and identities, messaging, push and deep links, anything new.
   - The first pass only knows which area a file belongs to. Follow changed shared code (navigation, components, the API layer) to the screens that use it.
   - A change that only bumps `MARKETING_VERSION`, `MEDIFINDER_BUILD_NUMBER` or Android's `versionCode` is not a native change.
   - `node scripts/app-code.mjs text-diff <base> <target>` lists the Turkish texts added, changed and removed; `version <commit>` and `since <app path or text>` tell when something came in. Use them instead of ad-hoc git.
   - A large diff (hundreds of files): let parallel subagents each read one group of areas (e.g. home and search; quote, notifications and messaging; list sales, payments and leads; roles, profile and sign-in; community and shared code). Ask each for the changes as user-visible behaviour with screen and evidence (commit, file), the flows and cases they touch, the behaviour no case covers with a priority, and what stays unsure; never authors. Append each group's findings to `notes.md` in the plan's folder as it arrives, and report a step to the page while they run.
2. **"2/5 Ekranlar ve riskler".** Turn files and routes into screens, roles and user flows with `docs/app-map.md` and `docs/areas.md`. Note the risks.
3. **"3/5 Otomatik senaryolar seçiliyor".** From `projects/medifinder/maestro/flows/`, pick the flows whose screens or behaviour the change touches. Give each a short Turkish `why` that names the change (commit, file or screen). Flows of unchanged areas go in only when shared code reaches them. Known-bug flows that check a fix go under `fixes`, not here.
   - A flow whose version label (`# since:`, AGENTS.md "Version labels") the target lacks is set aside by the plan page by itself: leave it out.
   - Check the texts: `node scripts/test-plan.mjs check-texts <id>`. It compares the texts every flow and case looks for with the target's `src/i18n/tr.json` and with the package in use, which the flows were written for, and says which of the two packages is older.
     - Target older than the package in use (a plan between old packages): a listed flow cannot pass there. Leave it out of `automated`. If it has no label yet, the difference came with a later app version: label the flow (`node scripts/app-code.mjs since <area/flow.yaml>` prints the line), so every later plan gets it right.
     - Target newer: a listed text changed or went away in the new package. Keep the flow, and say in `why` which text changed and that the flow or the case needs an update.
   - The check sees only texts. For each picked flow of a changed screen, read the code too: a link that now opens another screen, or a screen that moved, makes the flow fail just the same. Label such a flow with the commit of that change.
4. **"4/5 Manuel senaryolar seçiliyor".** From `projects/medifinder/test-cases/`, pick the cases to run, each with a `why` and its priority (P0 first). `docs/coverage.md` maps screens to cases.
   - Include the cases that quote a Turkish text the diff changed in `tr.json`, and say in `why` that their expected result needs an update.
   - Cases whose `Sürüm` label the target lacks are listed apart on the plan page ("Bu pakette yok") by themselves: leave them out. When an older target lacks a feature whose cases have no label yet, label them (`node scripts/app-code.mjs since <app path>` gives the version and commit; a whole case file gets one line in its header). For the cases `check-texts` lists that keep their feature, name the missing texts in `why`, so the tester tries that step in the package's own form or marks the case Atlandı.
   - For new or changed behaviour that no case covers, write a new case into the area's file and list it with `"new": true`. Give it the next free ID and the usual fields, an `Otomasyon` line in the vocabulary of `projects/medifinder/test-cases/README.md`, and `- **Durum:** Taslak (<version>, <target8>): koddan yazıldı, ilk koşuda gözden geçirilecek.` right under the title. When its feature came after the oldest package of the library, give it a `Sürüm` line too.
   - An area without a case file gets one, shaped like the others. Add it to the area's row in `docs/areas.md` (the third column) and to its entry in `AREAS` in `dashboard/server.mjs` (`cases`).
   - Update the case file's scenario list, the totals in `projects/medifinder/test-cases/README.md` and `docs/coverage.md`; new screens also go into `docs/app-map.md`.
5. **"5/5 Rapor yazılıyor".**
   - Write `report.md` in the plan's folder from `docs/templates/change-report.md`: Turkish, plain sentences, the reader is a new tester. Back every claim with evidence (commit, file or route) and mark guesses "(doğrulanmalı)".
   - Run `scripts/api-readiness.sh <target>`. Endpoints missing on the live backend are release blockers and go first among the risks.
   - Check `runtimeVersion` in app.json and `EXUpdatesRuntimeVersion` in Expo.plist. If it did not change, JS-only changes may already have reached users through an OTA update; say so.
   - Then write `plan.json` (below).
   - Run `check-texts` again. The plan page also runs the flows that its manual cases name in their "Otomasyon" line, so a flow left out of `automated` can come back through a case. Labelled flows are set aside by the page already. Set aside the others that cannot pass on the target with `node scripts/test-plan.mjs set-aside <id> <area/flow.yaml> "<why, in Turkish>"`: the flows `check-texts` still lists as "planda", the ones the code reading found, and the ones that touch the change but were left out of `automated`. The page shows them greyed under "Bu pakette koşamaz", with the reason, and never runs them in this plan. Name them in the report too.

## plan.json

```json
{
  "summary": "2–4 Turkish sentences: what changed and the biggest risk",
  "size": "Küçük | Orta | Büyük",
  "sizeReason": "why, in one sentence",
  "areas": [{ "key": "community", "files": 176, "note": "what changed there" }],
  "risks": ["one line each, release blockers first"],
  "automated": [{ "flow": "community/feed-filters.yaml", "why": "…", "priority": "P0" }],
  "manual": [{ "id": "TC-MESAJ-002", "why": "…", "priority": "P1", "new": false }],
  "fixes": [{ "bug": "BUG-024", "check": "what to try again", "flow": "roles/practitioner-atlas-articles-message.yaml" }],
  "setAside": [{ "flow": "home/guest-home.yaml", "why": "why it cannot pass on this package" }]
}
```

- `flow` paths are relative to `projects/medifinder/maestro/flows/`. `fixes[].flow` is optional: a known-bug flow that checks the fix.
- `setAside` is optional and written through `set-aside` (step 5). A flow there is never in `automated`. A case that `/automate-case` automated later stays on the manual side of this plan when its flow is set aside here.
- Size: Küçük for one or two areas with changes inside screens; Orta for shared code, changed Turkish texts, or three or four areas; Büyük for dependencies, native settings, navigation, or five or more areas.
- The manual list follows the size: Küçük gets the changed areas' P0 and P1 cases, Orta every P0 plus the changed areas' P1, Büyük every P0 and P1. Add P2 cases only when the change is right on them.
- Run `node scripts/test-plan.mjs validate <id>` until it reports no problems, then `node scripts/test-plan.mjs ready <id>`. If you cannot finish, run `node scripts/test-plan.mjs fail <id> "<why, in Turkish>"`.

## Finish

Give a short Turkish summary in the chat: the size, the automated flows, the flows set aside and why, the manual cases by priority, the new drafts, the fixes to confirm, the release blockers, and the link `http://localhost:4747/?plan=<id>`. Then point to the next steps on the page: "Koşulmayanları çalıştır", then the manual cases, P0 first. Writable cases can go into the automation queue, which `/automate-case` takes.

## Rules

- Blameless: never name who wrote a change.
- Never print values from `.env` files, Info.plist or credentials; names are enough. Never modify mf-mobile.
- Drafts are proposals: never change an existing case's expected result silently; name each case that needs an update in `why` and in the report.
- State the limits: backend changes, remote config and feature flags do not show up in the mobile diff.
- The dashboard reads the files in the plan's folder; `status.json` changes only through `scripts/test-plan.mjs`.
