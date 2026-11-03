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
//     note (the question, or why it stopped), updatedAt
import path from 'node:path';
import { readJson, writeJson } from './plans.mjs';

export const CASE_ID = /^TC-[A-Z]+-\d+$/;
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

export const progressFile = root => path.join(root, 'build', 'automation-progress.json');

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
