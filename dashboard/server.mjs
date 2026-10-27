// Local test dashboard: lists the suites and the Maestro flows, starts runs
// through the project's scripts (one at a time), shows their live progress
// and the reports in reports/. It listens on 127.0.0.1 only and can start
// nothing but the actions below.
//
// Usage: node dashboard/server.mjs (scripts/dashboard.sh also opens the
// browser), then http://localhost:4747. Port: PANEL_PORT.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFile, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import {
  PLAN_ID,
  planDir,
  planId,
  readPlan,
  readStatus,
  listPlans,
  setStatus,
  isStale,
  recordRun,
  addManualResult,
  parseTests,
} from '../scripts/lib/plans.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PANEL_PORT) || 4747;
const PUBLIC_DIR = path.join(ROOT, 'dashboard', 'public');
const REPORTS_DIR = path.join(ROOT, 'reports');
const NIGHTLY_DIR = path.join(REPORTS_DIR, 'nightly');
const FLOWS_DIR = path.join(ROOT, 'maestro', 'flows');
const PANEL_DIR = path.join(ROOT, 'build', 'panel');
// Per port, so a second dashboard (another port) never adopts this one's run.
const CURRENT_FILE = path.join(PANEL_DIR, PORT === 4747 ? 'current.json' : `current-${PORT}.json`);
const LOCKS = { simulator: '.simulator.lock', build: '.build.lock', nightly: '.nightly.lock' };
const ROLES = ['patient', 'practitioner', 'provider-admin', 'provider-member'];
// The scripts need Homebrew's tools and a UTF-8 locale; the launcher app starts us with neither.
const CHILD_ENV = {
  ...process.env,
  PATH: '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
  LANG: 'en_US.UTF-8',
  LC_ALL: 'en_US.UTF-8',
};
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
const ALLOWED_ORIGINS = new Set([...ALLOWED_HOSTS].map(host => `http://${host}`));

// Everything the dashboard can start. Requests name one of these (or a flow
// file from maestro/flows), never a command.
const ACTIONS = {
  smoke: { label: 'Smoke testi', script: 'run-ios-tests.sh', args: ['test', 'smoke'], tag: 'smoke' },
  regression: { label: 'Regresyon testi', script: 'run-ios-tests.sh', args: ['test', 'regression'], tag: 'regression' },
  'known-bug': { label: 'Bilinen hatalar', script: 'run-ios-tests.sh', args: ['test', 'known-bug'], tag: 'known-bug' },
  'signed-in': { label: 'Hesaplı testler', script: 'run-ios-tests.sh', args: ['test', 'signed-in'], tag: 'signed-in' },
  prod: { label: 'Canlı kontrol', script: 'run-ios-tests.sh', args: ['prod'], tag: 'prod-safe' },
  'language-tour': { label: 'Dil kontrolü', script: 'language-tour.sh', args: ['test'] },
  'api-readiness': { label: 'Sunucu kontrolü', script: 'api-readiness.sh', args: [] },
  nightly: { label: 'Hepsi (gece turu)', script: 'nightly.sh', args: [] },
  // A package for the library: the commit the tester wrote, built for one backend.
  'build-test': { label: 'Test paketi', script: 'build-ios-sim.sh', args: ['test'], takesCommit: true, needsCommit: true },
  'build-prod': { label: 'Canlı test paketi', script: 'build-ios-sim.sh', args: ['prod'], takesCommit: true, needsCommit: true },
};

// The app's areas, in the order the dashboard shows them. An area's automated
// flows live in maestro/flows/<key>/ and its written manual cases in
// docs/test-cases/<cases>; docs/areas.md maps each to the app's code.
const AREAS = [
  { key: 'onboarding', name: 'Açılış', icon: 'phone' },
  { key: 'auth', name: 'Giriş ve oturum', icon: 'key', cases: 'auth-session.md' },
  { key: 'home', name: 'Ana sayfa', icon: 'home' },
  { key: 'search', name: 'Arama ve keşif', icon: 'search' },
  { key: 'profile', name: 'Uzman profili', icon: 'idCard' },
  { key: 'community', name: 'Topluluk', icon: 'users' },
  { key: 'quote', name: 'Teklif ve Talebim', icon: 'quote', cases: 'my-request-quote.md' },
  { key: 'messaging', name: 'Mesajlar', icon: 'mail', cases: 'messaging.md' },
  { key: 'notifications', name: 'Bildirim ve bağlantılar', icon: 'bell', cases: 'notifications-deeplinks.md' },
  { key: 'payments', name: 'Ödeme ve abonelik', icon: 'card', cases: 'payments-subscription.md' },
  { key: 'list-sales', name: 'Liste satışı', icon: 'listSales', cases: 'list-sales.md' },
  { key: 'leads', name: 'Lead havuzu', icon: 'leads', cases: 'lead-pool.md' },
  { key: 'roles', name: 'Roller ve ekip', icon: 'team', cases: 'roles-permissions.md' },
  { key: 'account', name: 'Hesap ve ayarlar', icon: 'settings', cases: 'profile-settings.md' },
  { key: 'emergency', name: 'Acil durum', icon: 'emergency', cases: 'emergency.md' },
];
const AREA_NAMES = Object.fromEntries(AREAS.map(area => [area.key, area.name]));
const CASES_DIR = path.join(ROOT, 'docs', 'test-cases');

// Report folder suffixes (reports/<date>_<time>-[<env>-]<kind>) and their names.
const KIND_LABELS = {
  smoke: 'Smoke testi',
  regression: 'Regresyon testi',
  'known-bug': 'Bilinen hatalar',
  'signed-in': 'Hesaplı testler',
  'prod-safe': 'Canlı kontrol',
  all: 'Tüm testler',
  'language-tour': 'Dil kontrolü',
  'api-readiness': 'Sunucu kontrolü',
};
// The suffix may hold any flow file name (Turkish letters, spaces), never a path.
const RUN_ID = /^(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})-([^/\\\0]+)$/;
const NIGHTLY_ID = /^(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})$/;

// data: more fields for the page next to the message (e.g. the plan that already exists).
class HttpError extends Error {
  constructor(status, message, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

const readText = file => {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
};

// The last <bytes> of a file, for logs that can grow large (builds).
const readTail = (file, bytes) => {
  try {
    const size = fs.statSync(file).size;
    const fd = fs.openSync(file, 'r');
    const buffer = Buffer.alloc(Math.min(size, bytes));
    fs.readSync(fd, buffer, 0, buffer.length, size - buffer.length);
    fs.closeSync(fd);
    return buffer.toString('utf8');
  } catch {
    return '';
  }
};

const stripAnsi = text => text.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/\r/g, '\n');

const walkFiles = (dir, depth = 6) => {
  if (depth < 0) return [];
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walkFiles(full, depth - 1);
    return entry.isFile() ? [full] : [];
  });
};

const stamp = () => {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
};

// ── Flows ────────────────────────────────────────────────────────────────

// name and tags come from the flow's header (before "---"); no YAML parser needed.
const readFlow = file => {
  const header = (readText(file) ?? '').split(/^---\s*$/m)[0];
  const unquote = s => s.trim().replace(/^(["'])(.*)\1$/, '$2');
  const tags = [];
  const inline = header.match(/^tags:[ \t]*\[(.*)\][ \t]*$/m);
  const block = header.match(/^tags:[ \t]*\n((?:[ \t]*(?:-[ \t]*\S.*|#.*)?\n?)+)/m);
  if (inline) tags.push(...inline[1].split(',').map(unquote).filter(Boolean));
  for (const line of block ? block[1].split('\n') : []) {
    const m = line.match(/^[ \t]*-[ \t]*(\S.*?)\s*$/);
    if (m) tags.push(unquote(m[1]));
  }
  const rel = path.relative(FLOWS_DIR, file).split(path.sep).join('/');
  const name = header.match(/^name:[ \t]*(.+)$/m);
  return {
    file: rel,
    folder: rel.includes('/') ? rel.slice(0, rel.indexOf('/')) : '',
    name: name ? unquote(name[1]) : path.basename(file, '.yaml'),
    tags,
  };
};

const listFlows = () =>
  walkFiles(FLOWS_DIR)
    .filter(file => /\.ya?ml$/.test(file))
    .map(readFlow)
    .sort((a, b) => a.file.localeCompare(b.file));

// ── Runs started from the dashboard ────────────────────────────────────

const loadCurrent = () => {
  try {
    return JSON.parse(fs.readFileSync(CURRENT_FILE, 'utf8'));
  } catch {
    return null;
  }
};
let current = loadCurrent();
// Only a run this process started is stopped when the dashboard closes; one
// adopted from current.json after a restart keeps running.
let ownPid = null;

const saveCurrent = () => {
  fs.mkdirSync(PANEL_DIR, { recursive: true });
  fs.writeFileSync(CURRENT_FILE, JSON.stringify(current, null, 2));
};

const alive = pid => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
};

// nightly.sh writes its own log (build/logs/nightly-<stamp>.log); every other
// script writes to the log the dashboard gave it.
const logPathOf = run => {
  if (run.key !== 'nightly') return run.log;
  const logs = walkFiles(path.join(ROOT, 'build', 'logs'), 0)
    .filter(file => /\/nightly-[\d_-]+\.log$/.test(file))
    .map(file => ({ file, mtime: fs.statSync(file).mtimeMs }))
    .filter(entry => entry.mtime >= run.startedAt - 5000)
    .sort((a, b) => b.mtime - a.mtime);
  return logs[0]?.file ?? run.log;
};

const finish = (exitCode, signal = null) => {
  current.finishedAt = Date.now();
  current.exitCode = exitCode;
  // Ended by a signal it did not get from "Durdur": still shown as stopped.
  if (signal) current.stopped = true;
  const text = readTail(logPathOf(current), 1 << 20);
  const reports = [...text.matchAll(/^Report: .*\/reports\/([^/\n]+?)\s*$/gm)];
  current.reportId = reports.at(-1)?.[1] ?? null;
  current.nightlyId = text.match(/== done: .*\/reports\/nightly\/([\d_-]+)\.md/)?.[1] ?? null;
  // A test plan keeps every run of its flows with each test's result.
  if (current.planId && current.reportId) {
    try {
      recordRun(ROOT, current.planId, path.join(REPORTS_DIR, current.reportId), 'panel');
    } catch (error) {
      console.error(error);
    }
  }
  saveCurrent();
};

// A run survives a dashboard restart; its end is then noticed here.
const isActive = () => {
  if (current && !current.finishedAt && !alive(current.pid)) finish(null);
  return Boolean(current && !current.finishedAt);
};

const startRun = ({ action, env, file, commit, area: areaKey, plan: planKey, mode }) => {
  if (isActive()) throw new HttpError(409, 'Başka bir çalıştırma sürüyor; bitmesini bekle ya da durdur.');
  let spec;
  if (action === 'area') {
    const area = listAreas().find(item => item.key === areaKey);
    if (!area) throw new HttpError(400, 'Bilinmeyen alan.');
    if (env !== 'test' && env !== 'prod') throw new HttpError(400, 'Ortam test ya da prod olmalı.');
    const flows = listFlows().filter(flow => flow.folder === area.key);
    const runnable = flows.filter(flow =>
      env === 'prod' ? flow.tags.includes('prod-safe') : !flow.tags.includes('known-bug') && accountReady(flow),
    );
    if (!runnable.length) throw new HttpError(400, `${area.name} alanında ${env === 'prod' ? 'canlıda çalışabilecek' : 'çalıştırılacak'} test yok.`);
    spec = { label: env === 'prod' ? `${area.name} (canlı)` : area.name, script: 'run-ios-tests.sh', args: [env, area.key], total: runnable.length };
  } else if (action === 'flow') {
    const flow = listFlows().find(f => f.file === file);
    if (!flow) throw new HttpError(400, 'Test bulunamadı.');
    if (env !== 'test' && env !== 'prod') throw new HttpError(400, 'Ortam test ya da prod olmalı.');
    if (env === 'prod' && !flow.tags.includes('prod-safe')) {
      throw new HttpError(400, 'Bu test canlıda çalışamaz: canlıda yalnızca prod-safe etiketli testler çalışır.');
    }
    if (env === 'test' && !accountReady(flow)) {
      const commands = missingRoles(flow).map(role => `scripts/accounts.sh set ${role}`).join(', ');
      throw new HttpError(400, `Bu test için önce test hesabı gerekir: Terminal'de ${commands}`);
    }
    spec = { label: flow.name, script: 'run-ios-tests.sh', args: [env, `maestro/flows/${flow.file}`], total: 1 };
  } else if (action === 'plan-run') {
    // A test plan's flows on the package it tests: those not run in the plan
    // yet ("pending"), those whose latest result failed ("failed"), or all.
    const id = String(planKey ?? '');
    const record = readPlanRecord(id);
    if (!record?.plan) throw new HttpError(400, 'Bu test planı henüz taranmadı.');
    const { base, target } = record.status;
    if (!findPackage(target.env, target.id)) throw new HttpError(400, 'Test edilecek paket artık kütüphanede yok.');
    const flows = planView(record).flows.filter(
      flow => flow.runnable && (mode === 'failed' ? flow.result?.status === 'fail' : mode === 'all' || !flow.result),
    );
    if (!flows.length) throw new HttpError(400, mode === 'failed' ? 'Kalan test yok.' : 'Bu planda koşulmamış test kalmadı.');
    // run-ios-tests.sh runs the listed flows and names the report after the list.
    const list = path.join(PANEL_DIR, `plan-${id}.flows`);
    fs.mkdirSync(PANEL_DIR, { recursive: true });
    fs.writeFileSync(list, `${flows.map(flow => flow.file).join('\n')}\n`);
    spec = {
      label: `Test planı · ${base.version ?? base.id} → ${target.version ?? target.id}`,
      script: 'run-ios-tests.sh',
      args: [target.env, list],
      total: flows.length,
      package: target.id,
      planId: id,
    };
    env = target.env;
  } else {
    const known = ACTIONS[action];
    if (!known) throw new HttpError(400, 'Bilinmeyen işlem.');
    spec = { ...known, args: [...known.args] };
    if (known.needsCommit && !commit) throw new HttpError(400, "Geliştiricinin gönderdiği paketin commit'ini yaz.");
    if (known.takesCommit && commit) {
      if (!/^[0-9A-Za-z][0-9A-Za-z._/-]{0,79}$/.test(commit)) throw new HttpError(400, 'Geçersiz commit ya da dal adı.');
      spec.args.push(commit);
      if (known.needsCommit) spec.label = `${known.label} ${commit.slice(0, 8)}`;
    }
    if (known.tag) {
      // As in run-ios-tests.sh: known bugs run only in their own suite.
      spec.total = listFlows().filter(
        f => f.tags.includes(known.tag) && accountReady(f) && (known.tag === 'known-bug' || !f.tags.includes('known-bug')),
      ).length;
    }
    env = ['test', 'prod'].includes(known.args[0]) ? known.args[0] : null;
  }

  fs.mkdirSync(PANEL_DIR, { recursive: true });
  const id = `${stamp()}-${action}`;
  const log = path.join(PANEL_DIR, `${id}.log`);
  const fd = fs.openSync(log, 'a');
  // Own process group, so "Durdur" can stop the script and everything it started.
  const child = spawn('/bin/bash', [path.join(ROOT, 'scripts', spec.script), ...spec.args], {
    cwd: ROOT,
    // PACKAGE: run-ios-tests.sh installs that package instead of the one in use.
    env: spec.package ? { ...CHILD_ENV, PACKAGE: spec.package } : CHILD_ENV,
    detached: true,
    stdio: ['ignore', fd, fd],
  });
  fs.closeSync(fd);
  current = {
    id,
    key: action,
    label: spec.label,
    env,
    file: action === 'flow' ? file : null,
    planId: spec.planId ?? null,
    script: spec.script,
    pid: child.pid,
    startedAt: Date.now(),
    total: spec.total ?? null,
    log,
    finishedAt: null,
    exitCode: null,
    stopped: false,
    reportId: null,
    nightlyId: null,
  };
  saveCurrent();
  const pid = child.pid;
  ownPid = pid;
  child.on('exit', (code, signal) => {
    if (current?.pid === pid && !current.finishedAt) finish(code, signal);
  });
  child.on('error', () => {
    if (current?.pid === pid && !current.finishedAt) finish(127);
  });
  child.unref();
  return current;
};

// The scripts' EXIT traps remove their locks on SIGTERM; SIGKILL is the fallback.
const stopRun = () => {
  if (!isActive()) return;
  current.stopped = true;
  saveCurrent();
  const pid = current.pid;
  try {
    process.kill(-pid, 'SIGTERM');
  } catch {}
  setTimeout(() => {
    if (!alive(pid)) return;
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {}
  }, 15000).unref();
};

const phaseOf = (run, text, active) => {
  if (!active) return run.stopped ? 'Durduruldu' : 'Bitti';
  const testsStarted = /Waiting for flows to complete|^\[(Passed|Failed)\]|COMPLETED|^[a-z]{2}: /m.test(text);
  if (/Waiting for another run to finish/.test(text) && !testsStarted) {
    return 'Sırada: başka bir çalıştırmanın (ör. gece turu) bitmesi bekleniyor';
  }
  if (run.script === 'build-ios-sim.sh') {
    const step = [...text.matchAll(/^(\d)\/3 /gm)].at(-1)?.[1];
    return step ? `Derleniyor: adım ${step}/3` : 'Derleme hazırlanıyor';
  }
  if (!testsStarted && (run.script === 'run-ios-tests.sh' || run.script === 'language-tour.sh')) {
    return 'Hazırlanıyor: simülatör yeniden başlatılıyor, uygulama kuruluyor';
  }
  return 'Çalışıyor';
};

const runView = () => {
  if (!current) return null;
  const active = isActive();
  const text = stripAnsi(readTail(logPathOf(current), 1 << 20));
  const lines = text.split('\n').map(line => line.trimEnd()).filter(Boolean);
  return {
    id: current.id,
    key: current.key,
    label: current.label,
    env: current.env,
    file: current.file,
    startedAt: current.startedAt,
    finishedAt: current.finishedAt,
    exitCode: current.exitCode,
    stopped: current.stopped,
    reportId: current.reportId,
    nightlyId: current.nightlyId,
    total: current.total,
    active,
    phase: phaseOf(current, text, active),
    passed: (text.match(/^\[Passed\]/gm) ?? []).length,
    failed: (text.match(/^\[Failed\]/gm) ?? []).length,
    languages: (text.match(/^[a-z]{2}: (geçti|\*\*KALDI\*\*)$/gm) ?? []).length,
    log: lines.slice(-14).map(line => line.slice(0, 300)),
  };
};

// ── Environment facts ────────────────────────────────────────────────────

// A build's build-info.txt (build-ios-sim.sh) as an object; runs copy it too.
const readInfo = dir => {
  const text = readText(path.join(dir, 'build-info.txt'));
  if (!text) return null;
  const info = {};
  for (const line of text.split('\n')) {
    const at = line.indexOf('=');
    if (at > 0) info[line.slice(0, at)] = line.slice(at + 1);
  }
  return info;
};

// ── Package library ──────────────────────────────────────────────────────
// Simulator builds kept side by side (build-ios-sim.sh, scripts/packages.sh):
// build/packages/<env>/<id>/, <id> the commit's first 8 characters. The one in
// use, which runs install unless they name another, is linked from
// build/ios-sim/<env>.
const PACKAGES_DIR = path.join(ROOT, 'build', 'packages');
const PACKAGE_ENVS = ['test', 'prod'];
const PACKAGE_ID = /^[0-9a-f]{8}$/;

const inUseId = env => {
  try {
    return path.basename(fs.readlinkSync(path.join(ROOT, 'build', 'ios-sim', env)));
  } catch {
    return null;
  }
};

// A package does not change once built, so its size is measured once.
const sizes = new Map();
const folderSize = (dir, key) => {
  if (!sizes.has(key)) {
    try {
      sizes.set(key, Number(execFileSync('/usr/bin/du', ['-sk', dir], { encoding: 'utf8', timeout: 5000 }).split('\t')[0]) * 1024);
    } catch {
      return null;
    }
  }
  return sizes.get(key);
};

const describePackage = (env, id, info) => ({
  env,
  id,
  full: info.commit_full || null,
  version: info.version || null,
  commitDate: info.commit_date ?? null,
  builtAt: info.built_at ?? null,
  inUse: inUseId(env) === id,
});

// Newest code first.
const listPackages = () =>
  PACKAGE_ENVS.flatMap(env => {
    let ids = [];
    try {
      ids = fs.readdirSync(path.join(PACKAGES_DIR, env)).filter(id => PACKAGE_ID.test(id));
    } catch {}
    return ids.flatMap(id => {
      const dir = path.join(PACKAGES_DIR, env, id);
      const info = readInfo(dir);
      if (!info || !fs.existsSync(path.join(dir, 'MediFinder.app'))) return [];
      return [{ ...describePackage(env, id, info), size: folderSize(dir, `${env}/${id}/${info.built_at}`) }];
    });
  }).sort((a, b) => (b.commitDate ?? '').localeCompare(a.commitDate ?? '') || (b.builtAt ?? '').localeCompare(a.builtAt ?? ''));

const findPackage = (env, id) => listPackages().find(pkg => pkg.env === env && pkg.id === id) ?? null;

// The package in use for an environment, for the sidebar and the run cards.
const buildInfo = env => {
  const info = readInfo(path.join(ROOT, 'build', 'ios-sim', env));
  if (!info) return null;
  const id = inUseId(env) ?? (info.commit_full || info.commit || '').slice(0, 8);
  return { ...describePackage(env, id, info), commit: info.commit, xcode: info.xcode };
};

// "use" and "remove" go through scripts/packages.sh, as in the Terminal; its
// Turkish messages become the error the page shows.
const packageCommand = (command, env, id) => {
  if (!PACKAGE_ENVS.includes(env) || !PACKAGE_ID.test(id)) throw new HttpError(400, 'Geçersiz paket.');
  if (!findPackage(env, id)) throw new HttpError(404, 'Paket kütüphanede yok.');
  try {
    execFileSync('/bin/bash', [path.join(ROOT, 'scripts', 'packages.sh'), command, env, id], {
      cwd: ROOT,
      env: CHILD_ENV,
      encoding: 'utf8',
      timeout: 20000,
    });
  } catch (error) {
    throw new HttpError(400, String(error.stderr || error.message).trim().split('\n').at(-1));
  }
};

// ── Test plans ───────────────────────────────────────────────────────────
// Claude scans two packages of the library (/test-plan) and writes the plan
// into docs/test-plans/<base8>-<target8>/ (scripts/lib/plans.mjs). The
// dashboard asks for a plan, shows Claude's progress and the result, runs the
// plan's flows on the package it tests and keeps the tester's manual results.

const readPlanRecord = id => (PLAN_ID.test(id) ? readPlan(ROOT, id) : null);

// A plan's flows: the ones Claude picked, those of its manual cases that were
// automated since, and the known-bug flows that check its fixes.
const planFlows = record => {
  const byFile = new Map(listFlows().map(flow => [flow.file, flow]));
  const cases = new Map(allCases().map(item => [item.id, item]));
  const entries = [];
  const add = (file, extra) => {
    const flow = byFile.get(file);
    if (flow && !entries.some(entry => entry.file === file)) entries.push({ ...flow, ...extra });
  };
  for (const item of record.plan?.automated ?? []) add(item.flow, { why: item.why, source: 'claude' });
  for (const item of record.plan?.manual ?? []) {
    const automation = cases.get(item.id)?.automation;
    if (['Otomatik', 'Kısmen'].includes(automation?.status)) {
      for (const file of automation.flows) add(file, { why: item.why, source: 'case', caseId: item.id });
    }
  }
  for (const item of record.plan?.fixes ?? []) if (item.flow) add(item.flow, { why: item.check, source: 'fix', bug: item.bug });
  return entries;
};

// The latest result of each test in the plan's runs on the package it tests.
const planResults = record => {
  const latest = new Map();
  for (const run of record.runs) {
    if (run.package !== record.status.target.id) continue;
    for (const result of run.results) latest.set(result.name, { status: result.status, at: run.at, run: run.id, by: run.by });
  }
  return latest;
};
const latestManual = entries => new Map(entries.map(entry => [entry.case, entry]));

// On a live test package only prod-safe flows run; known bugs run only as fix checks.
const runnableOn = (flow, env) =>
  env === 'prod' ? flow.tags.includes('prod-safe') : accountReady(flow) && (flow.source === 'fix' || !flow.tags.includes('known-bug'));

const planView = record => {
  const results = planResults(record);
  const manual = latestManual(record.manual);
  const cases = new Map(allCases().map(item => [item.id, item]));
  const flows = record.plan ? planFlows(record) : [];
  // A case automated since the scan moves to the automated side.
  const open = (record.plan?.manual ?? []).filter(item => cases.get(item.id)?.automation.status !== 'Otomatik');
  const count = result => open.filter(item => manual.get(item.id)?.result === result).length;
  return {
    ...record,
    flows: flows.map(flow => ({ ...flow, runnable: runnableOn(flow, record.status.target.env), result: results.get(flow.name) ?? null })),
    summary: {
      automated: { total: flows.length, run: flows.filter(flow => results.has(flow.name)).length, pass: flows.filter(flow => results.get(flow.name)?.status === 'pass').length },
      manual: { total: open.length, pass: count('pass'), fail: count('fail'), skip: count('skip') },
      lastRunAt: record.runs.at(-1)?.at ?? null,
    },
  };
};

const planRow = record => {
  const { flows, plan, report, runs, manual, ...row } = planView(record);
  return row;
};

// The plan waiting for Claude or being scanned (stalled ones too), for every page.
const activePlan = () => {
  let ids = [];
  try {
    ids = fs.readdirSync(path.join(ROOT, 'docs', 'test-plans')).filter(id => PLAN_ID.test(id));
  } catch {}
  const status = ids
    .map(id => readStatus(ROOT, id))
    .filter(item => item?.state === 'requested' || item?.state === 'scanning')
    .sort((a, b) => (b.updatedAt ?? '').localeCompare(a.updatedAt ?? ''))[0];
  return status ? { ...status, stale: isStale(status) } : null;
};

const pickPackage = side => {
  const pkg = PACKAGE_ENVS.includes(side?.env) && PACKAGE_ID.test(side?.id ?? '') ? findPackage(side.env, side.id) : null;
  if (!pkg) throw new HttpError(400, 'İki paketi de kütüphaneden seç.');
  return { env: pkg.env, id: pkg.id, full: pkg.full, version: pkg.version, commitDate: pkg.commitDate };
};

// A request Claude picks up with "/test-plan <base> <target>". The same two
// commits are scanned once: their record answers instead.
const requestPlan = body => {
  const base = pickPackage(body.base);
  const target = pickPackage(body.target);
  if (base.id === target.id) throw new HttpError(400, 'İki farklı paket seç: kodları aynı.');
  const id = planId(base.id, target.id);
  const existing = readPlanRecord(id);
  if (existing) throw new HttpError(409, 'Bu iki paket arasında zaten bir test planı var.', { existing: planRow(existing) });
  const active = activePlan();
  if (active && !active.stale) {
    throw new HttpError(409, `Bir test planı sürüyor (${active.base.version ?? active.base.id} → ${active.target.version ?? active.target.id}); bitince yenisini iste.`);
  }
  setStatus(ROOT, id, { id, state: 'requested', base, target, requestedAt: new Date().toISOString(), by: 'panel' });
  return planView(readPlanRecord(id));
};

// A request Claude has not started, or a scan that stalled or failed: a plan
// that was never scanned goes away, a re-scan falls back to the earlier scan.
const cancelPlan = id => {
  const record = readPlanRecord(id);
  if (!record) throw new HttpError(404, 'Test planı bulunamadı.');
  const { state, stale } = record.status;
  if (!(state === 'requested' || state === 'failed' || stale)) throw new HttpError(409, 'Claude şu an tarıyor; ancak bir süre yazmazsa iptal edilebilir.');
  if (!record.plan) {
    fs.rmSync(path.join(planDir(ROOT, id), 'status.json'));
    fs.rmdirSync(planDir(ROOT, id));
    return null;
  }
  setStatus(ROOT, id, { state: 'ready', step: null, error: null });
  return planView(readPlanRecord(id));
};

const rescanPlan = id => {
  const record = readPlanRecord(id);
  if (!record?.plan) throw new HttpError(404, 'Taranmış bir test planı bulunamadı.');
  const active = activePlan();
  if (active && !active.stale) throw new HttpError(409, 'Bir test planı sürüyor; bitince yeniden taratabilirsin.');
  setStatus(ROOT, id, { state: 'requested', rescanRequestedAt: new Date().toISOString(), step: null, error: null });
  return planView(readPlanRecord(id));
};

const setManual = (id, body) => {
  const record = readPlanRecord(id);
  if (!record?.plan) throw new HttpError(404, 'Taranmış bir test planı bulunamadı.');
  const caseId = String(body.case ?? '');
  if (!record.plan.manual.some(item => item.id === caseId)) throw new HttpError(400, 'Bu senaryo planda yok.');
  const result = body.result ?? null;
  if (![null, 'pass', 'fail', 'skip'].includes(result)) throw new HttpError(400, 'Sonuç geçti, kaldı ya da atlandı olmalı.');
  addManualResult(ROOT, id, { case: caseId, result, note: String(body.note ?? '').slice(0, 1000) || null });
  return planView(readPlanRecord(id));
};

// Only whether a password is saved: `security` without -w never reads it.
let accountsCache = { at: 0, roles: [] };
const savedAccounts = () => {
  if (Date.now() - accountsCache.at < 30000) return accountsCache.roles;
  const roles = ROLES.filter(role => {
    try {
      execFileSync('/usr/bin/security', ['find-generic-password', '-s', 'ayca-test-automation', '-a', `${role}-password`], {
        stdio: 'ignore',
        timeout: 3000,
      });
      return true;
    } catch {
      return false;
    }
  });
  accountsCache = { at: Date.now(), roles };
  return roles;
};

// A signed-in flow names the role of each account it uses in an as-<role> tag
// (a message between two accounts has two); it can run only once all of them
// are saved (run-ios-tests.sh leaves it out).
const accountRoles = flow => flow.tags.filter(tag => tag.startsWith('as-')).map(tag => tag.slice(3));
const missingRoles = flow => {
  if (!flow.tags.includes('signed-in')) return [];
  const roles = accountRoles(flow);
  if (!roles.length) return savedAccounts().length ? [] : ['patient'];
  return roles.filter(role => !savedAccounts().includes(role));
};
const accountReady = flow => missingRoles(flow).length === 0;

const busyLocks = () =>
  Object.fromEntries(Object.entries(LOCKS).map(([key, dir]) => [key, fs.existsSync(path.join(ROOT, 'build', dir))]));

// ── Reports ──────────────────────────────────────────────────────────────

const summaryResult = md => md.match(/^\| Sonuç \| \*\*(.*)\*\* \|$/m)?.[1] ?? null;

const statusOf = (kind, result) => {
  if (!result) return 'none';
  if (kind === 'known-bug') return /düzelmiş/.test(result) ? 'info' : 'warn';
  if (kind === 'api-readiness') {
    const count = re => Number(result.match(re)?.[1] ?? 0);
    if (count(/canlıda eksik (\d+)/) > 0) return 'fail';
    return count(/ikisinde eksik (\d+)/) > 0 ? 'warn' : 'pass';
  }
  if (kind === 'language-tour') {
    const m = result.match(/(\d+)\/(\d+) dil geçti/);
    return m && m[1] === m[2] ? 'pass' : 'fail';
  }
  if (/KALDI|Hiçbir test çalışmadı/.test(result)) return 'fail';
  return /geçti/.test(result) ? 'pass' : 'none';
};

const describeRun = (id, flows) => {
  const [, year, month, day, hour, minute, rest] = id.match(RUN_ID);
  const envMatch = rest.match(/^(test|prod)-(.+)$/);
  const env = envMatch ? envMatch[1] : null;
  const kind = envMatch ? envMatch[2] : rest;
  const stem = kind.normalize('NFC');
  // A run of several areas is named after them ("messaging,profile").
  const areaList = kind.includes(',') && kind.split(',').every(areaName) ? `Alanlar: ${kind.split(',').map(areaName).join(', ')}` : null;
  const planRun = kind.match(/^plan-([0-9a-f]{8}-[0-9a-f]{8})$/)?.[1];
  const planStatus = planRun ? readStatus(ROOT, planRun) : null;
  const planLabel = planStatus ? `Test planı: ${planStatus.base.version ?? planStatus.base.id} → ${planStatus.target.version ?? planStatus.target.id}` : null;
  const named = KIND_LABELS[kind] ?? areaName(kind) ?? areaList ?? planLabel;
  const flow = named ? null : flows.find(f => path.basename(f.file).replace(/\.ya?ml$/, '').normalize('NFC') === stem);
  const result = summaryResult(readText(path.join(REPORTS_DIR, id, 'summary.md')) ?? '');
  // The package the run tested: run-ios-tests.sh copies its build-info.txt.
  const info = readInfo(path.join(REPORTS_DIR, id));
  return {
    id,
    when: `${year}-${month}-${day}T${hour}:${minute}:00`,
    env,
    package: info ? { version: info.version || null, id: (info.commit_full || info.commit || '').slice(0, 8) } : null,
    kind,
    label: named ?? flow?.name ?? kind.normalize('NFC'),
    single: !named,
    area: areaName(kind) ? kind : null,
    result,
    status: statusOf(kind, result),
  };
};

const listRuns = limit => {
  let names = [];
  try {
    names = fs.readdirSync(REPORTS_DIR);
  } catch {}
  const flows = listFlows();
  return names
    .filter(name => RUN_ID.test(name))
    .sort()
    .reverse()
    .slice(0, limit)
    .map(id => describeRun(id, flows));
};

// The latest result of each test across recent runs, for the test list.
const lastResults = () => {
  const latest = new Map();
  for (const run of listRuns(60)) {
    if (run.kind === 'language-tour' || run.kind === 'api-readiness') continue;
    for (const test of parseTests(readText(path.join(REPORTS_DIR, run.id, 'summary.md')) ?? '')) {
      if (!latest.has(test.name)) latest.set(test.name, { status: test.status, when: run.when, runId: run.id });
    }
  }
  return latest;
};

const reportUrl = file => '/reports/' + path.relative(REPORTS_DIR, file).split(path.sep).map(encodeURIComponent).join('/');

// Screenshots per test: the ones the flow took itself, plus the moment of
// failure for failed tests. Maestro keeps them in
// artifacts/<time>/<test>/{takeScreenshot,screenshots}/, the language tour in
// artifacts/<language>/<time>/<test>/... Maestro writes the test names in
// decomposed Unicode (NFD) and the summary in NFC, so names are compared in NFC.
const screenshotGroups = (dir, failed) => {
  const artifacts = path.join(dir, 'artifacts');
  const groups = new Map();
  for (const file of walkFiles(artifacts)) {
    if (!file.endsWith('.png')) continue;
    const parts = path.relative(artifacts, file).split(path.sep);
    if (parts.length < 4) continue;
    const folder = parts.at(-2);
    const key = (parts.length >= 5 ? parts[0] : parts.at(-3)).normalize('NFC');
    const group = groups.get(key) ?? { title: key, failed: failed.has(key), shots: [], failures: [] };
    if (folder === 'takeScreenshot') {
      group.shots.push({ url: reportUrl(file), caption: path.basename(file, '.png'), mtime: fs.statSync(file).mtimeMs });
    } else if (folder === 'screenshots') {
      group.failures.push({ url: reportUrl(file), step: Number(path.basename(file).match(/^step-(\d+)/)?.[1] ?? 0) });
    }
    groups.set(key, group);
  }
  return [...groups.values()]
    .map(group => {
      const images = group.shots.sort((a, b) => a.mtime - b.mtime).map(({ url, caption }) => ({ url, caption }));
      if (group.failed && group.failures.length) {
        const last = group.failures.sort((a, b) => a.step - b.step).at(-1);
        images.push({ url: last.url, caption: 'Hata anı' });
      }
      return { title: group.title, failed: group.failed, images };
    })
    .filter(group => group.images.length)
    .sort((a, b) => Number(b.failed) - Number(a.failed) || a.title.localeCompare(b.title, 'tr'));
};

// A Maestro selector regex as words: ".*, Gönderi, .*" → "…, Gönderi, …",
// "A|B" → "A" ya da "B".
const readableRegex = regex => {
  const text = String(regex ?? '')
    .replace(/^\.\*/, '…')
    .replace(/\.\*$/, '…')
    .replace(/\\(.)/g, '$1');
  return /^[^()]*\|[^()]*$/.test(text) ? text.split('|').map(part => `"${part}"`).join(' ya da ') : `"${text}"`;
};

// One Maestro command as a Turkish step, or null for bookkeeping commands.
const describeCommand = command => {
  const [type, body = {}] = Object.entries(command)[0] ?? [];
  const selector = body.selector?.textRegex ?? body.selector?.idRegex;
  switch (type) {
    case 'launchAppCommand': {
      const permissions = Object.entries(body.permissions ?? {}).map(([name, value]) => `${name}: ${value}`).join(', ');
      return `Uygulamayı ${body.clearState ? 'verilerini silerek ' : ''}aç${permissions ? ` (izinler: ${permissions})` : ''}`;
    }
    case 'tapOnElement':
      return `${readableRegex(selector)} öğesine dokun${body.selector?.index ? ` (${Number(body.selector.index) + 1}. eşleşen)` : ''}`;
    case 'tapOnPoint':
    case 'tapOnPointV2Command':
      return `Ekranda ${body.point ?? `${body.x},${body.y}`} konumuna dokun`;
    case 'inputTextCommand':
      return body.label ? `${body.label}` : `"${body.text}" yaz`;
    case 'pressKeyCommand':
      return `Klavyede ${body.code} tuşuna bas`;
    case 'eraseTextCommand':
      return 'Yazılan metni sil';
    case 'backPressCommand':
      return 'Geri git';
    case 'hideKeyboardCommand':
      return 'Klavyeyi kapat';
    case 'openLinkCommand':
      return `"${body.link}" bağlantısını aç`;
    case 'scrollCommand':
      return 'Aşağı kaydır';
    case 'scrollUntilVisibleCommand':
      return `${readableRegex(body.selector?.textRegex)} görünene kadar kaydır`;
    case 'swipeCommand':
      return 'Ekranı kaydır';
    case 'assertConditionCommand': {
      const condition = body.condition ?? {};
      // A flow's own wording for a step, e.g. assertTrue with a label in a known-bug flow.
      if (body.label) return body.label;
      if (condition.visible) return `${readableRegex(condition.visible.textRegex ?? condition.visible.idRegex)} görünmeli`;
      if (condition.notVisible) return `${readableRegex(condition.notVisible.textRegex ?? condition.notVisible.idRegex)} görünmemeli`;
      return null;
    }
    default:
      return null;
  }
};

// The folder Maestro wrote for one test of a run: artifacts/<time>/<test>/,
// or artifacts/<language>/<time>/<test>/ in the language tour.
const findTestDir = (runDir, kind, name) => {
  const artifacts = path.join(runDir, 'artifacts');
  const dirs = walkFiles(artifacts)
    .filter(file => file.endsWith(`${path.sep}commands.json`))
    .map(file => path.dirname(file));
  if (kind === 'language-tour') return dirs.find(dir => path.relative(artifacts, dir).split(path.sep)[0] === name) ?? null;
  return dirs.find(dir => path.basename(dir).normalize('NFC') === name) ?? null;
};

const SUBFLOW_NAMES = {
  'enter-as-guest': 'Misafir olarak giriş',
  'allow-notifications': 'Bildirim izni',
  'open-deeplink': 'Bağlantıyı aç',
  'open-sign-in': 'Giriş ekranını aç',
  'search-count': 'Arama sonucunu say',
};

// Every step of a test in words, from Maestro's commands.json: bookkeeping
// commands and skipped conditional blocks are left out, a subflow becomes a
// heading over its indented steps, a screenshot sits at the step that took
// it, and the failed step carries the moment of failure.
const readSteps = testDir => {
  let commands;
  try {
    commands = JSON.parse(fs.readFileSync(path.join(testDir, 'commands.json'), 'utf8'));
  } catch {
    return null;
  }
  let failureShots = [];
  try {
    failureShots = fs.readdirSync(path.join(testDir, 'screenshots'));
  } catch {}
  const steps = [];
  let flow = null;
  for (const entry of commands) {
    const meta = entry.metadata ?? {};
    const command = meta.evaluatedCommand ?? entry.command ?? {};
    flow ??= command.defineVariablesCommand?.env?.MAESTRO_FILENAME ?? null;
    if (meta.status === 'SKIPPED') continue;
    const [type, body = {}] = Object.entries(command)[0] ?? [];
    const base = { status: meta.status, depth: meta.depth ?? 0, ms: meta.duration ?? 0, at: meta.timestamp ?? null };
    if (type === 'runFlowCommand') {
      // A conditional block (e.g. answer a prompt if it appears) shows only its steps.
      if (!body.condition) {
        const name = path.basename(body.sourceDescription ?? '', '.yaml');
        steps.push({ ...base, group: true, text: SUBFLOW_NAMES[name] ?? name });
      }
      continue;
    }
    if (type === 'takeScreenshotCommand') {
      const file = path.join(testDir, 'takeScreenshot', `${body.path}.png`);
      steps.push({ ...base, text: `Ekran görüntüsü: ${body.path}`, image: fs.existsSync(file) ? { url: reportUrl(file), caption: body.path } : null });
      continue;
    }
    if (type === 'runScriptCommand') {
      steps.push({ ...base, text: `Test verisini hazırla (${path.basename(body.sourceDescription ?? 'betik')})` });
      continue;
    }
    // A value from a test account (MAESTRO_<ROLE>_EMAIL, …) is named, not shown.
    const accountValue = type === 'inputTextCommand' && entry.command?.inputTextCommand?.text?.match(/\$\{MAESTRO_([A-Z_]+)_(EMAIL|PASSWORD)\}/);
    const text = accountValue
      ? body.label ?? `Test hesabının ${accountValue[2] === 'EMAIL' ? 'e-postası' : 'şifresi'} yazılıyor`
      : describeCommand(command);
    if (!text) continue;
    const step = { ...base, text, optional: Boolean(body.optional) };
    if (meta.status === 'FAILED') {
      // Maestro numbers its failure screenshots from 1: step-<sequenceNumber + 1>-….png
      const shot = failureShots.find(name => Number(name.match(/^step-(\d+)/)?.[1]) === (meta.sequenceNumber ?? -2) + 1);
      if (shot) step.image = { url: reportUrl(path.join(testDir, 'screenshots', shot)), caption: 'Hata anı' };
    }
    steps.push(step);
  }
  return { steps, flow };
};

// The steps a failed test took, for a bug report: what ran, up to the failure.
const reproSteps = (runDir, kind, name) => {
  const testDir = findTestDir(runDir, kind, name);
  const read = testDir && readSteps(testDir);
  if (!read) return null;
  const ran = read.steps.filter(step => !step.group && !step.text.startsWith('Ekran görüntüsü') && ['COMPLETED', 'FAILED'].includes(step.status));
  const failedAt = ran.findIndex(step => step.status === 'FAILED');
  return {
    steps: (failedAt >= 0 ? ran.slice(0, failedAt + 1) : ran).map(step => ({ text: step.text, failed: step.status === 'FAILED' })),
    flow: read.flow,
  };
};

// "2026-10-27 10:59:39.851553+0300 …" → epoch ms.
const logTime = line => {
  const m = line.match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)\.(\d{3})\d*([+-]\d\d)(\d\d)/);
  return m ? Date.parse(`${m[1]}T${m[2]}.${m[3]}${m[4]}:${m[5]}`) : null;
};

// What the app itself did during a test, from the simulator log Maestro kept:
// its network calls (status, duration, time, and the address when a log line
// ties it to the request; iOS hides most) and crash traces, each placed at the
// step that was running then. Query strings are dropped: they can hold tokens.
const activityCache = new Map();
const appActivity = (testDir, steps) => {
  const file = ['device-simulator.log.gz', 'device-simulator.log'].map(name => path.join(testDir, 'logs', name)).find(candidate => fs.existsSync(candidate));
  if (!file) return null;
  const key = `${file}:${fs.statSync(file).mtimeMs}`;
  if (activityCache.has(key)) return activityCache.get(key);
  let text;
  try {
    const data = fs.readFileSync(file);
    text = (file.endsWith('.gz') ? zlib.gunzipSync(data) : data).toString('utf8');
  } catch {
    return null;
  }
  // The index (in steps) of the step that was running at a time.
  const timed = steps.map((step, index) => ({ step, index })).filter(({ step }) => step.at && !step.group);
  const stepAt = time => (time ? timed.findLast(({ step }) => step.at <= time)?.index ?? null : null);
  const statuses = {};
  const failures = [];
  const crashes = [];
  const urlByTask = new Map();
  for (const line of text.split('\n')) {
    const crashLine = /ReportCrash|osanalyticshelper/.test(line) && line.includes('MediFinder');
    if (!line.includes(' MediFinder[') && !crashLine) continue;
    const task = line.match(/Task <([0-9A-F-]{36})>/)?.[1];
    const url = line.match(/https?:\/\/[^\s,>"']+/)?.[0];
    if (task && url && !urlByTask.has(task)) urlByTask.set(task, url.replace(/[?#].*$/, ''));
    const summary = line.match(/summary for task (?:success|failure) \{transaction_duration_ms=(\d+)(?:, response_status=(\d+))?/);
    if (summary) {
      const status = Number(summary[2] ?? 0);
      statuses[status] = (statuses[status] ?? 0) + 1;
      if (status === 0 || status >= 400) {
        const time = logTime(line);
        failures.push({ time, status, ms: Number(summary[1]), step: stepAt(time), task });
      }
    } else if (crashLine || /Unhandled JS Exception|RCTFatal|Terminating app|SIGABRT|EXC_BAD_ACCESS|fatal error/i.test(line)) {
      const time = logTime(line);
      crashes.push({ time, step: stepAt(time), text: line.replace(/^.*?(MediFinder\[\d+\]|ReportCrash\[\d+\]|osanalyticshelper\[\d+\]): /, '').slice(0, 300) });
    }
  }
  const activity = {
    total: Object.values(statuses).reduce((sum, count) => sum + count, 0),
    statuses,
    failures: failures.slice(0, 50).map(({ task, ...failure }) => ({ ...failure, url: urlByTask.get(task) ?? null })),
    crashes: crashes.slice(0, 20),
  };
  if (activityCache.size > 30) activityCache.clear();
  activityCache.set(key, activity);
  return activity;
};

// Maestro's own log of the test, without the Java class names.
const maestroLog = testDir => {
  const text = readText(path.join(testDir, 'logs', 'maestro.log'));
  if (!text) return [];
  return text
    .split('\n')
    .map(line => line.match(/^(\d\d:\d\d:\d\d)\.\d+ \[\s*(\w+)\] [\w.$]+: (.*)$/))
    .filter(Boolean)
    .map(([, time, level, message]) => ({ time, level, text: message.slice(0, 400) }))
    .slice(-600);
};

const caseDetail = (id, name) => {
  const runDir = path.join(REPORTS_DIR, id);
  if (!RUN_ID.test(id) || !fs.existsSync(runDir)) throw new HttpError(404, 'Rapor bulunamadı.');
  const flows = listFlows();
  const run = describeRun(id, flows);
  const summary = readText(path.join(runDir, 'summary.md')) ?? '';
  const testDir = findTestDir(runDir, run.kind, name);
  if (!testDir) throw new HttpError(404, 'Bu testin kayıtları bulunamadı.');
  const read = readSteps(testDir) ?? { steps: [], flow: null };
  const flow = flows.find(item => item.name.normalize('NFC') === name) ??
    flows.find(item => path.basename(item.file).replace(/\.ya?ml$/, '') === read.flow);
  const test = parseTests(summary).find(item => item.name === name) ?? { name, status: 'none' };
  const logs = ['maestro.log', 'device-xctest.log', 'device-simulator.log.gz', 'device-simulator.log']
    .map(file => path.join(testDir, 'logs', file))
    .filter(file => fs.existsSync(file))
    .map(file => ({ name: path.basename(file), url: reportUrl(file), size: fs.statSync(file).size }));
  return {
    run: {
      ...run,
      commit: summary.match(/commit `([0-9a-f]+)`/)?.[1] ?? null,
      report: fs.existsSync(path.join(runDir, 'report.html')) ? reportUrl(path.join(runDir, 'report.html')) : null,
    },
    test: { ...test, file: flow?.file ?? null, tags: flow?.tags ?? [] },
    steps: read.steps,
    activity: appActivity(testDir, read.steps),
    maestroLog: maestroLog(testDir),
    logs,
  };
};

const runDetail = id => {
  const dir = path.join(REPORTS_DIR, id);
  if (!RUN_ID.test(id) || !fs.existsSync(dir)) throw new HttpError(404, 'Rapor bulunamadı.');
  const summary = readText(path.join(dir, 'summary.md'));
  const flows = listFlows();
  const kind = describeRun(id, flows).kind;
  const tests = parseTests(summary ?? '').map(test => {
    if (test.status !== 'fail') return test;
    const repro = reproSteps(dir, kind, test.name);
    const flow = flows.find(item => item.name.normalize('NFC') === test.name) ??
      flows.find(item => path.basename(item.file).replace(/\.ya?ml$/, '') === repro?.flow);
    return { ...test, steps: repro?.steps ?? [], file: flow?.file ?? null, tags: flow?.tags ?? [] };
  });
  const failed = new Set(tests.filter(test => test.status === 'fail').map(test => test.name));
  const exists = name => fs.existsSync(path.join(dir, name));
  return {
    ...describeRun(id, flows),
    summary,
    tests,
    report: exists('report.html') ? reportUrl(path.join(dir, 'report.html')) : null,
    log: exists('maestro.log') ? reportUrl(path.join(dir, 'maestro.log')) : null,
    groups: screenshotGroups(dir, failed),
  };
};

// The roles a written case is run as, read from its free-text "**Rol:**" line
// ("Hasta (gönderen); hekim (alan)", "Oturumsuz → hasta", "Herkes").
const CASE_ROLES = [
  ['guest', /misafir|oturumsuz/],
  ['patient', /hasta|başvuru sahibi/],
  ['practitioner', /hekim/],
  ['provider-admin', /kurum yöneticisi|kurum hesab/],
  ['provider-member', /kurum üyesi/],
];
const caseRoles = line => {
  const text = line.toLocaleLowerCase('tr');
  if (text.includes('herkes')) return CASE_ROLES.map(([role]) => role);
  return CASE_ROLES.filter(([, pattern]) => pattern.test(text)).map(([role]) => role);
};
// A case's "**Otomasyon:**" line in the vocabulary of docs/test-cases/README.md
// ("Otomasyon durumu"): a status first, blockers after "Engel:". Lines older than
// that vocabulary ("Elle. Engel: …") read as Engelli, or Yazılabilir without one.
const AUTOMATION_STATES = ['Otomatik', 'Kısmen', 'Yazılabilir', 'Engelli', 'Elle kalır'];
const BLOCKERS = ['erişilebilirlik düzeltmesi', 'gerçek cihaz', 'test hesabı', 'test verisi', 'e-posta kodu', 'onay gerekli'];
const automationOf = line => {
  const text = line.trim();
  const after = text.split('Engel:')[1]?.trim() ?? '';
  const blockers = after
    .split(';')
    .map(item => item.trim().replace(/\.$/, ''))
    .filter(item => item && !/^yok\b/i.test(item))
    .map(item => {
      const kind = BLOCKERS.find(word => item.toLocaleLowerCase('tr').startsWith(word)) ?? null;
      return { kind, note: item.match(/\((.*)\)/)?.[1] ?? (kind ? null : item) };
    });
  let status = AUTOMATION_STATES.find(state => text.startsWith(state)) ?? null;
  if (!status && text.startsWith('Elle')) status = blockers.length ? 'Engelli' : 'Yazılabilir';
  const writable = status === 'Yazılabilir' || (status === 'Kısmen' && /Kalanı yazılabilir/.test(text));
  const flows = [...text.matchAll(/`maestro\/flows\/([^`]+\.yaml)`/g)].map(([, file]) => file);
  return { status, writable, blockers, text, flows };
};

const CASE_ID = /^TC-[A-Z]+-\d+$/;
// The cases of a case file: each starts with "### TC-<AREA>-<n> · <title>".
const caseSections = md => md.split(/^(?=### TC-)/m).filter(part => part.startsWith('### TC-'));
const manualCases = md =>
  caseSections(md).map(part => ({
    id: part.match(/^### (TC-[A-Z]+-\d+)/)?.[1] ?? null,
    title: part.match(/^### TC-[A-Z]+-\d+\s*·\s*(.*)$/m)?.[1]?.trim() ?? '',
    priority: part.match(/\*\*Öncelik:\*\*\s*(P\d)/)?.[1] ?? null,
    roles: caseRoles(part.match(/\*\*Rol:\*\*([^·\n]*)/)?.[1] ?? ''),
    automation: automationOf(part.match(/\*\*Otomasyon:\*\*(.*)/)?.[1] ?? ''),
  }));

// Every written case with its area, for the test plan and the automation queue.
const allCases = () =>
  AREAS.filter(area => area.cases).flatMap(area =>
    manualCases(readText(path.join(CASES_DIR, area.cases)) ?? '').map(item => ({ ...item, area: area.key })),
  );

// One case taken apart for "how to test it": its fields, and each step with the
// expected results that name it ("2:", or "3–4:" after step 4). Expected
// results that name no step, and the rest of the section, stay as written.
const writtenCase = id => {
  if (!CASE_ID.test(id)) throw new HttpError(400, 'Geçersiz senaryo kimliği.');
  for (const area of AREAS.filter(item => item.cases)) {
    const section = caseSections(readText(path.join(CASES_DIR, area.cases)) ?? '').find(part => part.startsWith(`### ${id} `));
    if (!section) continue;
    const [summary] = manualCases(section);
    const fields = [];
    for (const line of section.split('\n')) {
      if (!line.startsWith('- **')) continue;
      for (const part of line.slice(2).split(/ · (?=\*\*)/)) {
        const field = part.match(/^\*\*(.+?):\*\*\s*(.*)$/);
        if (field) fields.push({ key: field[1], value: field[2] });
      }
    }
    // A block is the list under a bold heading line ("**Adımlar**").
    const block = name => {
      const lines = section.split('\n');
      const start = lines.findIndex(line => line.trim() === `**${name}**`);
      if (start < 0) return [];
      const rest = lines.slice(start + 1);
      const end = rest.findIndex(line => /^\*\*[^*]+\*\*\s*$/.test(line.trim()));
      return (end < 0 ? rest : rest.slice(0, end)).filter(line => line.trim());
    };
    const steps = [];
    for (const line of block('Adımlar')) {
      const step = line.match(/^(\d+)\.\s+(.*)$/);
      if (step) steps.push({ n: Number(step[1]), text: step[2], more: [], expected: [] });
      else if (steps.length) steps.at(-1).more.push(line.trim().replace(/^- /, ''));
    }
    const general = [];
    let last = null;
    for (const line of block('Beklenen sonuç')) {
      if (/^\s+\S/.test(line) && last) {
        last.more.push(line.trim().replace(/^- /, ''));
        continue;
      }
      const entry = line.match(/^- ([^:]{1,24}):\s*(.*)$/);
      const numbers = entry && /^[\d\s,–\-]+(ve\s+\d+|sonrası)?$/.test(entry[1].trim()) ? entry[1].match(/\d+/g).map(Number) : null;
      last = { key: entry ? entry[1] : null, text: entry ? entry[2] : line.replace(/^- /, ''), more: [] };
      const step = numbers && steps.find(item => item.n === Math.max(...numbers));
      (step ? step.expected : general).push(last);
    }
    return { ...summary, area: area.key, areaName: area.name, file: `docs/test-cases/${area.cases}`, fields, steps, general, markdown: section };
  }
  throw new HttpError(404, 'Senaryo bulunamadı.');
};

// ── Automation queue ─────────────────────────────────────────────────────
// Written cases the tester picked for automation. The page copies
// "/automate-case <ids>" for Claude Code (.claude/skills/automate-case/), which
// writes the flows and removes the ids it handled. A case that is no longer
// writable (now automated, or found blocked) drops out of the queue by itself.
const QUEUE_FILE = path.join(ROOT, 'build', 'automation-queue.json');

const readQueue = () => {
  try {
    const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, 'utf8'));
    return Array.isArray(queue) ? queue.filter(item => CASE_ID.test(item?.id ?? '')) : [];
  } catch {
    return [];
  }
};

const queueView = () => {
  const cases = new Map(allCases().map(item => [item.id, item]));
  return readQueue()
    .filter(item => cases.get(item.id)?.automation.writable)
    .map(item => {
      const found = cases.get(item.id);
      return { id: item.id, addedAt: item.addedAt ?? null, title: found.title, priority: found.priority, area: found.area };
    });
};

const changeQueue = body => {
  let queue = readQueue();
  if (body.clear) queue = [];
  if (body.add) {
    const found = allCases().find(item => item.id === body.add);
    if (!found) throw new HttpError(404, 'Senaryo bulunamadı.');
    if (!found.automation.writable) throw new HttpError(400, 'Bu senaryo bugün otomatikleştirilemiyor; önce engeli kalkmalı.');
    if (!queue.some(item => item.id === found.id)) queue.push({ id: found.id, addedAt: new Date().toISOString() });
  }
  if (body.remove) queue = queue.filter(item => item.id !== body.remove);
  fs.mkdirSync(path.dirname(QUEUE_FILE), { recursive: true });
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2));
  return queueView();
};

// Each area with how many written manual cases it has. A folder in
// maestro/flows that is not in AREAS (e.g. a tester's own tests) is an area too.
const listAreas = () => {
  let folders = [];
  try {
    folders = fs.readdirSync(FLOWS_DIR, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
  } catch {}
  const extra = folders.filter(name => /^[a-z0-9-]+$/.test(name) && !AREA_NAMES[name]).map(key => ({ key, name: key, icon: 'list' }));
  return [...AREAS, ...extra].map(area => {
    const cases = manualCases((area.cases && readText(path.join(CASES_DIR, area.cases))) || '');
    return { ...area, manual: cases.length };
  });
};
const areaName = key => AREA_NAMES[key] ?? (/^[a-z0-9-]+$/.test(key) && fs.existsSync(path.join(FLOWS_DIR, key)) ? key : null);

const areaCases = key => {
  const area = AREAS.find(item => item.key === key);
  const md = area?.cases ? readText(path.join(CASES_DIR, area.cases)) : null;
  if (!md) throw new HttpError(404, 'Bu alanın manuel senaryosu yok.');
  return { area: area.key, name: area.name, file: `docs/test-cases/${area.cases}`, markdown: md, cases: manualCases(md) };
};

const listNightly = () => {
  let names = [];
  try {
    names = fs.readdirSync(NIGHTLY_DIR);
  } catch {}
  return names
    .filter(name => NIGHTLY_ID.test(name.replace(/\.md$/, '')) && name.endsWith('.md'))
    .sort()
    .reverse()
    .slice(0, 10)
    .map(name => {
      const id = name.slice(0, -3);
      const [, year, month, day, hour, minute] = id.match(NIGHTLY_ID);
      const md = readText(path.join(NIGHTLY_DIR, name)) ?? '';
      return {
        id,
        when: `${year}-${month}-${day}T${hour}:${minute}:00`,
        headline: md.match(/^\| Özet \|(.*)\|$/m)?.[1].trim() ?? null,
        // Each group's summary starts with "## <kind>: <run id>"; the history shows those runs under the night.
        runs: [...md.matchAll(/^## [^:\n]+: (\S+)\s*$/gm)].map(([, run]) => run).filter(run => RUN_ID.test(run)),
      };
    });
};

// ── HTTP ─────────────────────────────────────────────────────────────────

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.log': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.gz': 'application/gzip',
};

const sendJson = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

const sendFile = (res, base, relative, headers = {}) => {
  let decoded;
  try {
    decoded = relative.split('/').map(decodeURIComponent).join(path.sep);
  } catch {
    throw new HttpError(400, 'Geçersiz adres.');
  }
  const file = path.resolve(base, decoded);
  if (decoded.includes('\0') || !file.startsWith(base + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    throw new HttpError(404, 'Dosya bulunamadı.');
  }
  res.writeHead(200, {
    'Content-Type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': 'no-cache',
    ...headers,
  });
  fs.createReadStream(file).pipe(res);
};

const readJson = req =>
  new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 10000) reject(new HttpError(413, 'İstek çok büyük.'));
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new HttpError(400, 'Geçersiz istek.'));
      }
    });
    req.on('error', reject);
  });

const PAGE_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'self'",
};

const handle = async (req, res) => {
  // Only pages served from this Mac's own address may talk to the dashboard:
  // the Host check stops DNS rebinding, and POSTs need a custom header that
  // another site's page cannot send without a CORS preflight we never answer.
  if (!ALLOWED_HOSTS.has(req.headers.host ?? '')) throw new HttpError(403, 'Forbidden');
  const url = new URL(req.url, `http://${req.headers.host}`);
  const route = url.pathname;

  if (req.method === 'POST') {
    const origin = req.headers.origin;
    if ((origin && !ALLOWED_ORIGINS.has(origin)) || req.headers['x-mf-panel'] !== '1') throw new HttpError(403, 'Forbidden');
    const body = await readJson(req);
    if (route === '/api/run') return sendJson(res, 200, { run: startRun(body) });
    if (route === '/api/packages/use' || route === '/api/packages/remove') {
      // A run may be installing the package this would delete.
      if (route.endsWith('remove') && isActive()) throw new HttpError(409, 'Bir çalıştırma sürüyor; bitince sil.');
      packageCommand(route.endsWith('use') ? 'use' : 'remove', String(body.env ?? ''), String(body.id ?? ''));
      return sendJson(res, 200, { packages: listPackages() });
    }
    if (route === '/api/plans') return sendJson(res, 200, { plan: requestPlan(body) });
    const planAction = route.match(/^\/api\/plans\/([0-9a-f]{8}-[0-9a-f]{8})\/(cancel|rescan|manual)$/);
    if (planAction) {
      const [, id, what] = planAction;
      if (what === 'cancel') return sendJson(res, 200, { plan: cancelPlan(id) });
      if (what === 'rescan') return sendJson(res, 200, { plan: rescanPlan(id) });
      return sendJson(res, 200, { plan: setManual(id, body) });
    }
    if (route === '/api/queue') {
      const id = value => (value == null ? null : String(value));
      return sendJson(res, 200, { queue: changeQueue({ add: id(body.add), remove: id(body.remove), clear: Boolean(body.clear) }) });
    }
    if (route === '/api/stop') {
      stopRun();
      return sendJson(res, 200, { ok: true });
    }
    if (route === '/api/reveal') {
      const id = String(body.id ?? '');
      let dir = RUN_ID.test(id) ? path.join(REPORTS_DIR, id) : NIGHTLY_ID.test(id) ? NIGHTLY_DIR : null;
      // With a test name: that test's own folder inside the run.
      if (dir && body.name && RUN_ID.test(id)) dir = findTestDir(dir, describeRun(id, listFlows()).kind, String(body.name).normalize('NFC'));
      if (!dir || !fs.existsSync(dir)) throw new HttpError(404, 'Rapor bulunamadı.');
      execFile('/usr/bin/open', [dir], () => {});
      return sendJson(res, 200, { ok: true });
    }
    throw new HttpError(404, 'Bulunamadı.');
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Method not allowed');

  if (route === '/api/state') {
    return sendJson(res, 200, {
      run: runView(),
      busy: busyLocks(),
      builds: { test: buildInfo('test'), prod: buildInfo('prod') },
      plan: activePlan(),
      accounts: savedAccounts(),
    });
  }
  if (route === '/api/packages') return sendJson(res, 200, { packages: listPackages() });
  if (route === '/api/plans') return sendJson(res, 200, { plans: listPlans(ROOT).map(planRow) });
  if (route.startsWith('/api/plans/')) {
    const record = readPlanRecord(decodeURIComponent(route.slice('/api/plans/'.length)));
    if (!record) throw new HttpError(404, 'Test planı bulunamadı.');
    return sendJson(res, 200, { plan: planView(record) });
  }
  if (route === '/api/test-cases') return sendJson(res, 200, { cases: allCases(), queue: queueView() });
  if (route === '/api/test-case') return sendJson(res, 200, writtenCase(url.searchParams.get('id') ?? ''));
  if (route === '/api/flows') {
    const latest = lastResults();
    return sendJson(res, 200, {
      areas: listAreas(),
      flows: listFlows().map(flow => ({ ...flow, last: latest.get(flow.name.normalize('NFC')) ?? null })),
    });
  }
  if (route === '/api/runs') return sendJson(res, 200, { runs: listRuns(Number(url.searchParams.get('limit')) || 40) });
  if (route.startsWith('/api/runs/')) return sendJson(res, 200, runDetail(decodeURIComponent(route.slice('/api/runs/'.length))));
  if (route === '/api/cases') return sendJson(res, 200, areaCases(url.searchParams.get('area') ?? ''));
  if (route === '/api/case') {
    return sendJson(res, 200, caseDetail(url.searchParams.get('run') ?? '', (url.searchParams.get('name') ?? '').normalize('NFC')));
  }
  if (route === '/api/nightly') return sendJson(res, 200, { runs: listNightly() });
  if (route.startsWith('/api/nightly/')) {
    const id = decodeURIComponent(route.slice('/api/nightly/'.length));
    const summary = NIGHTLY_ID.test(id) ? readText(path.join(NIGHTLY_DIR, `${id}.md`)) : null;
    if (!summary) throw new HttpError(404, 'Gece özeti bulunamadı.');
    return sendJson(res, 200, { id, summary });
  }
  if (route.startsWith('/reports/')) return sendFile(res, REPORTS_DIR, route.slice('/reports/'.length));
  if (route === '/' || route === '/index.html') return sendFile(res, PUBLIC_DIR, 'index.html', PAGE_HEADERS);
  if (route === '/app.js' || route === '/style.css') return sendFile(res, PUBLIC_DIR, route.slice(1));
  throw new HttpError(404, 'Bulunamadı.');
};

const server = http.createServer((req, res) => {
  handle(req, res).catch(error => {
    if (res.headersSent) return res.end();
    if (error instanceof HttpError) return sendJson(res, error.status, { error: error.message, ...(error.data ?? {}) });
    console.error(error);
    sendJson(res, 500, { error: `Sunucu hatası: ${error.message}` });
  });
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is in use; is the dashboard already running?` : error);
  process.exit(1);
});

server.listen(PORT, '127.0.0.1', () => {
  isActive();
  console.log(`Test paneli: http://localhost:${PORT}`);
});

// Closing the dashboard stops the run it started: under the launcher app, the
// run's access to ~/Desktop comes through the app.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    if (current?.pid === ownPid) stopRun();
    server.close();
    setTimeout(() => process.exit(0), 200).unref();
  });
}
