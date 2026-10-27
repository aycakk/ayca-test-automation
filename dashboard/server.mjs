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
  // A new package from the developers: maps its changes to areas, builds it, runs smoke.
  package: { label: 'Yeni paket', script: 'prepare-package.sh', args: [], takesCommit: true, needsCommit: true, tag: 'smoke' },
  'build-test': { label: 'Test paketini derle', script: 'build-ios-sim.sh', args: ['test'], takesCommit: true },
  'build-prod': { label: 'Canlı paketini derle', script: 'build-ios-sim.sh', args: ['prod'], takesCommit: true },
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

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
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
  saveCurrent();
};

// A run survives a dashboard restart; its end is then noticed here.
const isActive = () => {
  if (current && !current.finishedAt && !alive(current.pid)) finish(null);
  return Boolean(current && !current.finishedAt);
};

const startRun = ({ action, env, file, commit, area: areaKey }) => {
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
  } else if (action === 'package-areas') {
    // The automated flows of the areas the current package changed, in one run.
    const pkg = packageInfo();
    if (!pkg) throw new HttpError(400, 'Önce bir paket hazırla.');
    const runnable = listFlows().filter(flow => !flow.tags.includes('known-bug') && accountReady(flow));
    const keys = pkg.areas.map(area => area.key).filter(key => runnable.some(flow => flow.folder === key));
    if (!keys.length) throw new HttpError(400, 'Etkilenen alanlarda otomatik test yok; elle senaryolara bak.');
    spec = {
      label: 'Paketten etkilenen alanlar',
      script: 'run-ios-tests.sh',
      args: ['test', keys.join(',')],
      total: runnable.filter(flow => keys.includes(flow.folder)).length,
    };
    env = 'test';
  } else {
    const known = ACTIONS[action];
    if (!known) throw new HttpError(400, 'Bilinmeyen işlem.');
    spec = { ...known, args: [...known.args] };
    if (known.needsCommit && !commit) throw new HttpError(400, "Geliştiricinin gönderdiği paketin commit'ini yaz.");
    if (known.takesCommit && commit) {
      if (!/^[0-9A-Za-z][0-9A-Za-z._/-]{0,79}$/.test(commit)) throw new HttpError(400, 'Geçersiz commit ya da dal adı.');
      spec.args.push(commit);
      if (known.needsCommit) spec.label = `Paket ${commit.slice(0, 8)}`;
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
    env: CHILD_ENV,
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
  if (run.script === 'build-ios-sim.sh') return 'Derleniyor';
  if (run.script === 'prepare-package.sh' && !testsStarted) {
    const step = [...text.matchAll(/^== (\d)\/3/gm)].at(-1)?.[1];
    if (step === '1') return 'Değişiklikler alanlara eşleniyor';
    if (step === '2') return 'Paket derleniyor';
    return 'Smoke hazırlanıyor: simülatör yeniden başlatılıyor, uygulama kuruluyor';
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

const buildInfo = env => {
  const text = readText(path.join(ROOT, 'build', 'ios-sim', env, 'build-info.txt'));
  if (!text) return null;
  const info = {};
  for (const line of text.split('\n')) {
    const at = line.indexOf('=');
    if (at > 0) info[line.slice(0, at)] = line.slice(at + 1);
  }
  return { commit: info.commit, commitDate: info.commit_date, builtAt: info.built_at, xcode: info.xcode };
};

// The package prepared last (scripts/prepare-package.sh): its changes by area and its
// progress. It may be preparing from the Terminal too, hence its own pid.
const packageInfo = () => {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'build', 'package', 'current.json'), 'utf8'));
    return { ...pkg, active: Boolean(pkg.pid) && alive(pkg.pid) };
  } catch {
    return null;
  }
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
  const named = KIND_LABELS[kind] ?? areaName(kind) ?? areaList;
  const flow = named ? null : flows.find(f => path.basename(f.file).replace(/\.ya?ml$/, '').normalize('NFC') === stem);
  const result = summaryResult(readText(path.join(REPORTS_DIR, id, 'summary.md')) ?? '');
  return {
    id,
    when: `${year}-${month}-${day}T${hour}:${minute}:00`,
    env,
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

// The tests in a run summary (scripts/summarize-run.sh): "Geçen testler" lists
// "- <name> (<time>)", the failure section ("Kalan testler", or "Hâlâ var olan
// hatalar" for known bugs) is a table "| <name> | <time> | <reason> |", and the
// language tour has a row per language "| <code> | geçti or **KALDI** | <note> |".
const parseTests = md => {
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

// Each area with how many written manual cases it has. A folder in
// maestro/flows that is not in AREAS (e.g. a tester's own tests) is an area too.
const listAreas = () => {
  let folders = [];
  try {
    folders = fs.readdirSync(FLOWS_DIR, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
  } catch {}
  const extra = folders.filter(name => /^[a-z0-9-]+$/.test(name) && !AREA_NAMES[name]).map(key => ({ key, name: key, icon: 'list' }));
  return [...AREAS, ...extra].map(area => {
    const md = area.cases ? readText(path.join(CASES_DIR, area.cases)) : null;
    return { ...area, manual: md ? (md.match(/^### TC-/gm) ?? []).length : 0 };
  });
};
const areaName = key => AREA_NAMES[key] ?? (/^[a-z0-9-]+$/.test(key) && fs.existsSync(path.join(FLOWS_DIR, key)) ? key : null);

const areaCases = key => {
  const area = AREAS.find(item => item.key === key);
  const md = area?.cases ? readText(path.join(CASES_DIR, area.cases)) : null;
  if (!md) throw new HttpError(404, 'Bu alanın elle senaryosu yok.');
  return { area: area.key, name: area.name, file: `docs/test-cases/${area.cases}`, markdown: md };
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
      package: packageInfo(),
      accounts: savedAccounts(),
    });
  }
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
    if (error instanceof HttpError) return sendJson(res, error.status, { error: error.message });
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
