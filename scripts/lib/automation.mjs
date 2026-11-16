// The progress of /automate-case, for the dashboard: which written cases Claude
// is turning into flows, the step it is on, and how each one ended. Claude
// writes it through scripts/automation.mjs, whether the tester pasted the
// command into the chat or the dashboard started it (scripts/automate.sh);
// dashboard/server.mjs reads it.
//
// build/automation-progress.json (one session at a time, the latest wins):
//   by         "chat" or "panel": who started it
//   startedAt, updatedAt, endedAt (ISO times; endedAt null while it runs)
//   items      one per case id, in the order given:
//     id, state, step (the latest step, "3/5 …"), flow (area/file.yaml),
//     note (the question, or why it stopped), updatedAt, and attempts: the
//     test runs made while the flow was written, oldest first, each
//     { at, run (its reports/ folder), result (summary.md's line), passed,
//     reason (the first failed test's, in Turkish) }, the newest MAX_ATTEMPTS,
//     and tries, how many there were in all
import fs from 'node:fs';
import path from 'node:path';
import { readJson, writeJson } from './plans.mjs';
import { statusOf, summaryResult } from './runs.mjs';
import { CASE_ID } from './cases.mjs';
import { projectDir, projectOf } from './projects.mjs';

export { CASE_ID };
// queued: not started; working: on a step; automated: the flow passes (or
// covers part of the case: note says what stays manual); waiting: needs the
// tester's answer (note); skipped: not writable after all (note); failed: no
// stable flow (note); stopped: the session ended while the case was on a step
// ("Durdur", or the chat closed).
export const ITEM_STATES = ['queued', 'working', 'automated', 'waiting', 'skipped', 'failed', 'stopped'];
export const FINAL_STATES = new Set(['automated', 'waiting', 'skipped', 'failed', 'stopped']);
// A session that has not written a step for this long is shown as stalled: a
// chat closed in the middle, or a crashed run.
export const STALE_MS = 45 * 60 * 1000;

// In the project in use's state folder (MediFinder: build/).
export const progressFile = root => path.join(projectDir(root, projectOf(root), 'state'), 'automation-progress.json');

export const readProgress = root => readJson(progressFile(root), null);

const now = () => new Date().toISOString();

const checkIds = ids => {
  if (!ids.length) throw new Error('En az bir senaryo kimliği gerekir (TC-<ALAN>-<sıra>).');
  for (const id of ids) if (!CASE_ID.test(id)) throw new Error(`Geçersiz senaryo kimliği: ${id}`);
  return [...new Set(ids)];
};

const isRunning = (progress, at = Date.now()) =>
  Boolean(progress && !progress.endedAt && at - Date.parse(progress.updatedAt) < STALE_MS);

// A new session for these ids. The dashboard starts one before Claude does, so
// Claude's own "start" for the same ids keeps it (and who started it).
export const startSession = (root, ids, by = 'chat') => {
  const list = checkIds(ids);
  const current = readProgress(root);
  if (isRunning(current) && current.items.map(item => item.id).join(' ') === list.join(' ')) {
    current.updatedAt = now();
    writeJson(progressFile(root), current);
    return current;
  }
  const at = now();
  const progress = {
    by: by === 'panel' ? 'panel' : 'chat',
    startedAt: at,
    updatedAt: at,
    endedAt: null,
    items: list.map(id => ({ id, state: 'queued', step: null, flow: null, note: null, updatedAt: at })),
  };
  writeJson(progressFile(root), progress);
  return progress;
};

// Changes one case. A case missing from the session (an id added on the way)
// joins it; with no session at all, one is started for it.
export const updateItem = (root, id, change) => {
  checkIds([id]);
  if (change.state && !ITEM_STATES.includes(change.state)) throw new Error(`Bilinmeyen durum: ${change.state}`);
  const progress = isRunning(readProgress(root)) ? readProgress(root) : startSession(root, [id]);
  let item = progress.items.find(entry => entry.id === id);
  if (!item) {
    item = { id, state: 'queued', step: null, flow: null, note: null };
    progress.items.push(item);
  }
  Object.assign(item, change, { updatedAt: now() });
  progress.updatedAt = item.updatedAt;
  writeJson(progressFile(root), progress);
  return item;
};

export const step = (root, id, text) => updateItem(root, id, { state: 'working', step: text });
export const finishItem = (root, id, state, { flow = null, note = null } = {}) => {
  if (!FINAL_STATES.has(state)) throw new Error(`Bitiş durumu değil: ${state}`);
  return updateItem(root, id, { state, flow, note });
};

// A run's tries are kept up to this many, the newest.
export const MAX_ATTEMPTS = 30;

// The case a test run belongs to: AUTOMATION_CASE names it (the skill's run
// line), else the case on a step among MF_AUTOMATION_CASES (scripts/automate.sh
// sets them for Claude's whole run). Runs outside an automation have neither.
export const attemptCase = (progress, env = process.env) => {
  if (!isRunning(progress)) return null;
  const named = env.AUTOMATION_CASE?.trim();
  if (named) return progress.items.some(item => item.id === named) ? named : null;
  const ids = (env.MF_AUTOMATION_CASES ?? '').split(/\s+/).filter(Boolean);
  return progress.items.find(item => ids.includes(item.id) && item.state === 'working')?.id ?? null;
};

// What a run's summary.md says: its result line and the first failed test's reason.
export const attemptOf = md => {
  const result = summaryResult(md);
  // Maestro quotes the text it looked for as a regex: "nerede olmak istersin\?".
  const reason = md.match(/^\| Test \| Süre \| Neden \|\n\|---\|---\|---\|\n\| [^|\n]* \| [^|\n]* \| ([^\n]*) \|$/m)?.[1]?.trim().replace(/\\(.)/g, '$1') ?? null;
  const passed = statusOf('test', result) === 'pass';
  return { result, passed, reason: passed ? null : reason };
};

// Records the run in reports/<run> as a try of the case being automated, if
// there is one; the case's state and step stay as Claude last wrote them.
export const recordAttempt = (root, runDir, env = process.env) => {
  const progress = readProgress(root);
  const id = attemptCase(progress, env);
  if (!id) return null;
  const md = fs.readFileSync(path.join(runDir, 'summary.md'), 'utf8');
  const item = progress.items.find(entry => entry.id === id);
  const attempt = { at: now(), run: path.basename(runDir), ...attemptOf(md) };
  item.attempts = [...(item.attempts ?? []), attempt].slice(-MAX_ATTEMPTS);
  item.tries = (item.tries ?? 0) + 1;
  item.updatedAt = attempt.at;
  progress.updatedAt = attempt.at;
  writeJson(progressFile(root), progress);
  return { id, ...attempt, tries: item.tries };
};

// The session is over: a case still on a step stopped there; cases it never
// reached stay "queued".
export const endSession = root => {
  const progress = readProgress(root);
  if (!progress || progress.endedAt) return progress;
  progress.endedAt = now();
  for (const item of progress.items) {
    if (item.state === 'working') Object.assign(item, { state: 'stopped', note: item.step ? `${item.step} adımında durdu` : null, updatedAt: progress.endedAt });
  }
  progress.updatedAt = progress.endedAt;
  writeJson(progressFile(root), progress);
  return progress;
};

// What the dashboard shows: the session with its counts, and whether it is
// still running or has stalled.
export const automationView = (root, at = Date.now()) => {
  const progress = readProgress(root);
  if (!progress?.items) return null;
  const count = state => progress.items.filter(item => item.state === state).length;
  return {
    ...progress,
    active: isRunning(progress, at),
    stalled: !progress.endedAt && !isRunning(progress, at),
    total: progress.items.length,
    done: progress.items.filter(item => FINAL_STATES.has(item.state)).length,
    automated: count('automated'),
    waiting: count('waiting'),
    failed: count('failed') + count('skipped') + count('stopped'),
    current: progress.items.find(item => item.state === 'working') ?? null,
  };
};
