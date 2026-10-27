---
name: release-report
description: Write the Turkish release impact report (Sürüm etki raporu) for a MediFinder build from the git diff between two mf-mobile commits. Use when the user says a new build or TestFlight package is coming, gives commit hashes or versions, or asks what changed and what to test.
argument-hint: "<old-commit> <new-commit> [version]"
---

# Release impact report

Turn the code diff between the build users have and the new candidate into a Turkish report the testers can act on: what is new, what changed, what is risky, and what to test.

## Inputs

- Old commit: the build currently in users' hands. New commit: the candidate. Prefer hashes from the dev team.
- When only versions are known, use the "update version to X" commits
  (`git -C ~/Desktop/Projects/mf-mobile log --oneline -G'MARKETING_VERSION' -- ios/MediFinder.xcodeproj/project.pbxproj`)
  and mark the report's confidence "Yaklaşık".
- Try `git -C ~/Desktop/Projects/mf-mobile fetch --all` first. If it fails (no GitHub access yet), say the local copy may be stale and when it was last pulled (`git -C ~/Desktop/Projects/mf-mobile reflog -1 --date=iso`).

## Steps

1. Run `scripts/release-diff.sh <old> <new> > build/release-diffs/<old8>-<new8>.md` and read it. It lists commits, changed areas, added and removed screens, routes, API paths, Turkish UI texts, dependencies, native files, Info.plist keys and env variable names.
2. Read the real diffs of the risky areas (payments, sign-in and session, roles and identities, messaging, push and deep links, anything new) with `git -C ~/Desktop/Projects/mf-mobile diff <old> <new> -- <path>`. Use `docs/app-map.md` to turn files and routes into screens, roles and user flows.
3. Copy `docs/templates/change-report.md` to `docs/releases/<version>-<new8>.md` and fill it in Turkish: plain sentences, tables, the reader is a new tester.
4. Back every claim with evidence (commit hash, file or route). Mark guesses "(doğrulanmalı)".
5. Test plan: map the changed paths to areas with the table in `docs/areas.md` and list the affected areas first; for each, the command `scripts/run-ios-tests.sh test <area>` (or the dashboard's Alanlar tab) and the manual case file in `docs/test-cases/`. Then name other Maestro flows and tags to run, list the new flows worth writing (in which area folder), give exploratory charters, and the checks that need a real device.
6. Run `scripts/api-readiness.sh <new>`: it probes every endpoint the new commit calls on the test and prod backends (OPTIONS without a token). Put its "Canlıda olmayan uçlar" in section 6.4 as release blockers, list the other gaps it reports, and ask the devs about the added API paths from the diff: an app that ships before its backend is a classic production failure.
7. OTA: check `runtimeVersion` in app.json and `EXUpdatesRuntimeVersion` in Expo.plist. If it did not change, JS-only changes may already have reached users through an OTA update; say so.
8. Finish with a short Turkish summary in chat and the report's path.

## Rules

- Blameless: never name who wrote a change. The report is about risk, not people.
- Never print values from `.env` files, Info.plist or credentials; names are enough.
- Never modify mf-mobile.
- State the limits: backend changes, remote config and feature flags do not show up in the mobile diff.
