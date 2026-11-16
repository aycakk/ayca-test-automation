// Test plan records, shared by the dashboard (dashboard/server.mjs) and the
// command Claude uses while scanning (scripts/test-plan.mjs).
//
// A plan compares two packages from the library and lives in
// projects/medifinder/test-plans/<base8>-<target8>/:
//   status.json          the request and its progress: state (requested,
//                        scanning, ready, failed), the two packages, times, step
//   plan.json            Claude's scan: summary, areas, risks, the automated
//                        flows and the manual cases to run, the fixes to
//                        confirm, the flows set aside on this package
//   report.md            the Turkish report behind it
//   runs.json            every run of the plan's flows, with each test's result
//   manual-results.json  the tester's results for the manual cases, newest last
// projects/medifinder/test-plans/README.md describes the fields.
import fs from 'node:fs';
import path from 'node:path';
import { platformOf } from './platform.mjs';
import { projectDir, projectOf } from './projects.mjs';

export const PLAN_ID = /^[0-9a-f]{8}-[0-9a-f]{8}$/;
export const PLAN_STATES = ['requested', 'scanning', 'ready', 'failed'];
// A scan that has not written a step for this long is shown as stalled.
export const STALE_MS = 20 * 60 * 1000;

// The project in use's plans (MediFinder: projects/medifinder/test-plans; scripts/lib/projects.mjs).
export const plansDir = root => projectDir(root, projectOf(root), 'plans');
export const planDir = (root, id) => {
  if (!PLAN_ID.test(id)) throw new Error(`Geçersiz plan: ${id}`);
  return path.join(plansDir(root), id);
};
export const planId = (base, target) => `${base.slice(0, 8)}-${target.slice(0, 8)}`;

export const readJson = (file, fallback = null) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};

// Written next to the file and moved over it, so a reader never sees half a file.
export const writeJson = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.tmp`, `${JSON.stringify(data, null, 2)}\n`);
  fs.renameSync(`${file}.tmp`, file);
};

const readText = file => {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
};

// A package of the platform's library (build/packages/<env>/<id>/build-info.txt
// on iOS, build/packages-android/… on Android) as plans store it.
export const packageInfo = (root, env, id) => {
  const text = readText(path.join(platformOf(root).packagesDir, env, id, 'build-info.txt'));
  if (!text) return null;
  const info = Object.fromEntries(
    text
      .split('\n')
      .filter(line => line.includes('='))
      .map(line => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
  );
  return { env, id, full: info.commit_full || null, version: info.version || null, commitDate: info.commit_date ?? null };
};

// Every package of the library, oldest code first.
export const libraryPackages = root =>
  ['test', 'prod']
    .flatMap(env => {
      try {
        return fs.readdirSync(path.join(platformOf(root).packagesDir, env)).map(id => packageInfo(root, env, id));
      } catch {
        return [];
      }
    })
    .filter(pkg => pkg?.full)
    .sort((a, b) => (a.commitDate ?? '').localeCompare(b.commitDate ?? ''));

// The package in use for an environment: build/ios-sim/<env> (Android:
// build/android/<env>) links to it.
export const inUsePackage = (root, env) => {
  try {
    return packageInfo(root, env, path.basename(fs.readlinkSync(path.join(platformOf(root).inUseDir, env))));
  } catch {
    return null;
  }
};

export const readStatus = (root, id) => readJson(path.join(planDir(root, id), 'status.json'));

// Merges changes into status.json and stamps updatedAt.
export const setStatus = (root, id, changes) => {
  const file = path.join(planDir(root, id), 'status.json');
  const status = { ...(readJson(file) ?? { id }), ...changes, updatedAt: new Date().toISOString() };
  writeJson(file, status);
  return status;
};

export const isStale = status => status?.state === 'scanning' && Date.now() - Date.parse(status.updatedAt ?? 0) > STALE_MS;
// The plan waiting for Claude or being scanned; it blocks a new request.
export const isActive = status => status?.state === 'requested' || (status?.state === 'scanning' && !isStale(status));

export const readPlan = (root, id) => {
  const dir = planDir(root, id);
  const status = readJson(path.join(dir, 'status.json'));
  if (!status) return null;
  return {
    status: { ...status, stale: isStale(status) },
    plan: readJson(path.join(dir, 'plan.json')),
    runs: readJson(path.join(dir, 'runs.json'), []),
    manual: readJson(path.join(dir, 'manual-results.json'), []),
    report: readText(path.join(dir, 'report.md')),
  };
};

export const listPlans = root => {
  let ids = [];
  try {
    ids = fs.readdirSync(plansDir(root)).filter(id => PLAN_ID.test(id));
  } catch {}
  return ids
    .map(id => readPlan(root, id))
    .filter(Boolean)
    .sort((a, b) => (b.status.requestedAt ?? '').localeCompare(a.status.requestedAt ?? ''));
};

// The flow files a plan runs on its package, in order: the ones Claude picked,
// those its manual cases name once automated (Otomatik or Kısmen), the
// known-bug flows that check its fixes, and last the ones it sets aside
// (setAside: they cannot pass on this package, e.g. one older than the flows).
// A set-aside flow carries the reason in `setAside` wherever it comes from.
// automationOf: case id → the case's automation (scripts/lib/cases.mjs).
export const planFlowEntries = (plan, automationOf) => {
  const setAside = new Map((plan?.setAside ?? []).map(item => [item.flow, item.why]));
  const entries = [];
  const add = (file, extra) => {
    if (!file || entries.some(entry => entry.file === file)) return;
    entries.push({ file, ...extra, ...(setAside.has(file) ? { setAside: setAside.get(file) } : {}) });
  };
  for (const item of plan?.automated ?? []) add(item.flow, { why: item.why, source: 'claude' });
  for (const item of plan?.manual ?? []) {
    const automation = automationOf(item.id);
    if (['Otomatik', 'Kısmen'].includes(automation?.status)) {
      for (const file of automation.flows) add(file, { why: item.why, source: 'case', caseId: item.id });
    }
  }
  for (const item of plan?.fixes ?? []) if (item.flow) add(item.flow, { why: item.check, source: 'fix', bug: item.bug });
  for (const [file, why] of setAside) add(file, { why, source: 'claude' });
  return entries;
};

// A case automated since the scan moves to the plan's automated side, unless
// a flow it names is set aside there: then it is still tested by hand.
// setAside: the set-aside flow files (default: the plan's own list).
export const automatedCases = (plan, automationOf, setAside = new Set((plan?.setAside ?? []).map(item => item.flow))) =>
  new Set(
    (plan?.manual ?? [])
      .filter(item => {
        const automation = automationOf(item.id);
        return automation?.status === 'Otomatik' && !automation.flows.some(file => setAside.has(file));
      })
      .map(item => item.id),
  );

// The tests in a run summary (scripts/summarize-run.sh): "Geçen testler" lists
// "- <name> (<time>)", the failure section ("Kalan testler", or "Hâlâ var olan
// hatalar" for known bugs) is a table "| <name> | <time> | <reason> |", and the
// language tour has a row per language "| <code> | geçti or **KALDI** | <note> |".
export const parseTests = md => {
  const tests = [];
  let section = null;
  for (const line of md.split('\n')) {
    if (line.startsWith('#')) {
      section = /Kalan testler|Hâlâ var olan/.test(line) ? 'fail' : /Geçen testler|Düzelmiş görünen/.test(line) ? 'pass' : null;
      continue;
    }
    const language = line.match(/^\| ([a-z]{2}) \| (geçti|\*\*KALDI\*\*) \| (.*) \|$/);
    if (language) {
      tests.push({ name: language[1], status: language[2] === 'geçti' ? 'pass' : 'fail', reason: language[3] || null });
    } else if (section === 'pass') {
      const item = line.match(/^- (.+) \(([0-9hms ]+)\)$/);
      if (item) tests.push({ name: item[1].normalize('NFC'), status: 'pass', duration: item[2] });
    } else if (section === 'fail' && line.startsWith('|')) {
      const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
      if (cells.length >= 3 && cells[0] !== 'Test' && !/^-+$/.test(cells[0])) {
        // A reason that quotes a regex with "|" spans several cells.
        tests.push({ name: cells[0].normalize('NFC'), status: 'fail', duration: cells[1], reason: cells.slice(2).join('|') });
      }
    }
  }
  return tests;
};

// One result per test: a test run several times in one run (REPEAT=3 in
// run-ios-tests.sh) failed if any of its repetitions failed.
export const testResults = summary => {
  const results = new Map();
  for (const { name, status } of parseTests(summary)) {
    if (results.get(name) !== 'fail') results.set(name, status);
  }
  return [...results].map(([name, status]) => ({ name, status }));
};

// Adds a finished run (reports/<run>/) to the plan's runs.json with each
// test's result. by: "panel" for the plan's run button, "claude" for the runs
// that check a flow Claude wrote for one of the plan's cases.
export const recordRun = (root, id, reportDir, by) => {
  const summary = readText(path.join(reportDir, 'summary.md'));
  if (!summary) throw new Error(`Özet yok: ${reportDir}`);
  const info = readText(path.join(reportDir, 'build-info.txt')) ?? '';
  const field = key => info.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1] ?? null;
  const name = path.basename(reportDir);
  const file = path.join(planDir(root, id), 'runs.json');
  const runs = readJson(file, []).filter(run => run.id !== name);
  const at = name.match(/^(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})/);
  runs.push({
    id: name,
    at: at ? `${at[1]}-${at[2]}-${at[3]}T${at[4]}:${at[5]}:00` : new Date().toISOString(),
    env: field('env')?.split(' ')[0] ?? null,
    package: (field('commit_full') || field('commit') || '').slice(0, 8) || null,
    version: field('version'),
    by,
    results: testResults(summary),
  });
  writeJson(file, runs);
  return runs.at(-1);
};

// The tester's result for one manual case; null clears it. Newest entry wins.
export const addManualResult = (root, id, entry) => {
  const file = path.join(planDir(root, id), 'manual-results.json');
  const results = readJson(file, []);
  results.push({ ...entry, at: new Date().toISOString() });
  writeJson(file, results);
  return results;
};
