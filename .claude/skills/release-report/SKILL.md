---
name: release-report
description: Write the Turkish release impact report (Sürüm etki raporu) for a MediFinder build from the git diff between two mf-mobile commits, with the manual cases to run by ID, the bug fixes to confirm and drafts of the new cases the change needs. Use when the user says a new build or TestFlight package is coming, pastes the dashboard's "/release-report <old> <new>" line, gives commit hashes or versions, or asks what changed and what to test.
argument-hint: "<old-commit> <new-commit> [version]"
---

# Release impact report

Turn the code diff between the package tested before and the new one into a Turkish report the testers can act on: what is new, what changed, what is risky, what to run (automated suites, manual cases by ID, fix confirmations), and the new cases the change needs, written as drafts.

## Inputs

- Old commit: the package tested before. New commit: the package to test. Prefer hashes from the dev team. The dashboard's "Paket" box gives both in its copyable line (`/release-report <old> <new>`). For "what reaches users", compare with the App Store build's commit instead and say so in the report.
- When only versions are known, use the "update version to X" commits
  (`git -C ~/Desktop/Projects/mf-mobile log --oneline -G'MARKETING_VERSION' -- ios/MediFinder.xcodeproj/project.pbxproj`)
  and mark the report's confidence "Yaklaşık".
- Try `git -C ~/Desktop/Projects/mf-mobile fetch --all` first. If it fails (no GitHub access yet), say the local copy may be stale and when it was last pulled (`git -C ~/Desktop/Projects/mf-mobile reflog -1 --date=iso`).

## Steps

1. Start from the dashboard's analysis. If `build/package/current.json` is for these two commits (`previous.full`, `commit.full`), read both versions ("1.6.5 (19)", for the report's header), its areas, shared code, new screen files and suggested size; otherwise run `node scripts/affected-areas.mjs <old> <new>`. Both map changed files to areas with the table in `docs/areas.md`, the longest matching path winning; code outside the table counts as shared.
2. Run `scripts/release-diff.sh <old> <new> > build/release-diffs/<old8>-<new8>.md` and read it. It lists commits, changed areas, added and removed screens, routes, API paths, Turkish UI texts, dependencies, native files, Info.plist keys and env variable names.
3. Read the real diffs of the risky areas (payments, sign-in and session, roles and identities, messaging, push and deep links, anything new) with `git -C ~/Desktop/Projects/mf-mobile diff <old> <new> -- <path>`. Use `docs/app-map.md` to turn files and routes into screens, roles and user flows.
4. Copy `docs/templates/change-report.md` to `docs/releases/<version>-<new8>.md` and fill it in Turkish: plain sentences, tables, the reader is a new tester.
5. Back every claim with evidence (commit hash, file or route). Mark guesses "(doğrulanmalı)".
6. Size and run plan (section 6.1). Confirm or change the suggested size with the reason, and give the plan that goes with it. Smoke always runs first (the box runs it after the build); a red smoke stops everything else.
   - Küçük (one or two areas, changes inside screens): the affected areas' automated flows ("Etkilenen alanları çalıştır" in the box, or `scripts/run-ios-tests.sh test <area1,area2>`); manually the P0 and P1 cases of those areas.
   - Orta (shared code, changed Turkish texts, three or four areas): Regresyon as well; manually every P0 case and the affected areas' P1 cases.
   - Büyük (dependencies, native settings, navigation, five or more areas): Hepsi, with the language tour when texts changed; manually every P0 and P1 case.
7. Manual cases by ID (section 6.3): one table row per case to run: ID, title, priority, and why (the changed screen, file or text). Find them through `docs/coverage.md` (screen → cases) and the steps of the cases in the area's file in `docs/test-cases/`. Include the cases that quote a Turkish text the diff changed in `tr.json`, and say their expected result needs an update. Give the counts by priority above the table.
8. Fix confirmations (section 6.4): the open reports in `docs/bug-reports/` whose screens, files or texts the diff touches. For each, what to check again and the known-bug flow if one exists. Nothing counts as fixed before it is tested.
9. New cases (section 6.5): for every new or changed behaviour no case covers, write a draft into the area's file in `docs/test-cases/` with the next free ID and the usual fields, plus `- **Durum:** Taslak (<version>, <new8>): koddan yazıldı, ilk koşuda gözden geçirilecek.` right under the title. Update that file's scenario list, the totals in `docs/test-cases/README.md` and `docs/coverage.md` (a new screen gets its row); new screens also go into `docs/app-map.md`. List the drafts in the report.
10. Automated flows (section 6.2): the affected areas and suites from step 6, and the new flows worth writing (area folder, what they assert). Then exploratory charters (6.6) and the checks that need a real device (6.7).
11. Run `scripts/api-readiness.sh <new>`: it probes every endpoint the new commit calls on the test and prod backends (OPTIONS without a token). Put its "Canlıda olmayan uçlar" in section 6.8 as release blockers, list the other gaps it reports, and ask the devs about the added API paths from the diff: an app that ships before its backend is a classic production failure.
12. OTA: check `runtimeVersion` in app.json and `EXUpdatesRuntimeVersion` in Expo.plist. If it did not change, JS-only changes may already have reached users through an OTA update; say so.
13. Finish with a short Turkish summary in chat: the size, the manual cases by priority, the fixes to confirm, the drafts written, and the report's path.

## Rules

- Blameless: never name who wrote a change. The report is about risk, not people.
- Never print values from `.env` files, Info.plist or credentials; names are enough.
- Never modify mf-mobile.
- Drafts are proposals: never change an existing case's expected result silently; name each case that needs an update in the report.
- State the limits: backend changes, remote config and feature flags do not show up in the mobile diff.
