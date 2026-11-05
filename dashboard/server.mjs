// Local test dashboard: lists the suites and the Maestro flows, starts runs
// through the project's scripts (one at a time), shows their live progress
// and the reports in reports/. It listens on 127.0.0.1 only and can start
// nothing but the actions below.
//
// Usage: node dashboard/server.mjs (scripts/dashboard.sh also opens the
// browser), then http://localhost:4747. Port: PANEL_PORT.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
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
  planFlowEntries,
  automatedCases,
} from '../scripts/lib/plans.mjs';
import { automationOf, caseSections, fileLabel, sectionLabel } from '../scripts/lib/cases.mjs';
import { flowLabel, packageHas, missingReason } from '../scripts/lib/since.mjs';
import { envValue, platformOf, platformInfo, INSTALLED_ID } from '../scripts/lib/platform.mjs';
import { StoreError, playDownload, playMissing, playReleases, storeConfig, testflightBuilds, testflightMissing } from '../scripts/lib/store.mjs';
import { AccountError, accountsFile, makeDefault, publicAccount, readAccounts, removeAccount, saveAccount } from '../scripts/lib/accounts.mjs';
import { automationView } from '../scripts/lib/automation.mjs';
import { KIND_LABELS as CRASH_LABELS, androidEvents, readCrashes, readSystemCrashes } from '../scripts/lib/crashes.mjs';
import { reruns } from '../scripts/lib/rerun.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// iOS simulator or Android phone, from .env (scripts/lib/platform.mjs); read
// once: after changing PLATFORM, restart the dashboard (scripts/dashboard.sh restart).
const PLATFORM = platformOf(ROOT);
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
const ROLE_NAMES = { patient: 'hasta', practitioner: 'hekim', 'provider-admin': 'kurum yöneticisi', 'provider-member': 'kurum üyesi' };
// The scripts need Homebrew's tools and a UTF-8 locale; the launcher app starts us with neither.
const CHILD_ENV = {
  ...process.env,
  PATH: '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
  LANG: 'en_US.UTF-8',
  LC_ALL: 'en_US.UTF-8',
};
const ALLOWED_HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
const ALLOWED_ORIGINS = new Set([...ALLOWED_HOSTS].map(host => `http://${host}`));

// The package build of each platform; "Paketi hazırla" picks one (default: PLATFORM's).
const BUILD_SCRIPTS = { android: 'build-android.sh', ios: 'build-ios-sim.sh' };
const BUILD_SCRIPT = BUILD_SCRIPTS[PLATFORM.key];

// Everything the dashboard can start. Requests name one of these (or a flow
// file from maestro/flows, or written cases for Claude to automate:
// scripts/automate.sh with case ids checked against docs/test-cases), never a command.
const ACTIONS = {
  smoke: { label: 'Smoke testi', script: 'run-ios-tests.sh', args: ['test', 'smoke'], tag: 'smoke' },
  regression: { label: 'Regresyon testi', script: 'run-ios-tests.sh', args: ['test', 'regression'], tag: 'regression' },
  'known-bug': { label: 'Bilinen hatalar', script: 'run-ios-tests.sh', args: ['test', 'known-bug'], tag: 'known-bug' },
  'signed-in': { label: 'Hesaplı testler', script: 'run-ios-tests.sh', args: ['test', 'signed-in'], tag: 'signed-in' },
  prod: { label: 'Canlı kontrol', script: 'run-ios-tests.sh', args: ['prod'], tag: 'prod-safe' },
  'language-tour': { label: 'Dil kontrolü', script: 'language-tour.sh', args: ['test'], childEnv: { PLATFORM: 'ios' }, platform: 'ios' },
  'api-readiness': { label: 'Sunucu kontrolü', script: 'api-readiness.sh', args: [] },
  nightly: { label: 'Hepsi (gece turu)', script: 'nightly.sh', args: [] },
  // A package for the library: the commit the tester wrote, built for one backend
  // and for the platform in use (an APK on Android, a simulator app on iOS).
  'build-test': { label: 'Test paketi', script: BUILD_SCRIPT, args: ['test'], takesCommit: true, needsCommit: true },
  'build-prod': { label: 'Canlı test paketi', script: BUILD_SCRIPT, args: ['prod'], takesCommit: true, needsCommit: true },
};

// The app's areas, in the order the dashboard shows them. An area's automated
// flows live in maestro/flows/<key>/ and its written manual cases in
// docs/test-cases/<cases>; docs/areas.md maps each to the app's code.
const AREAS = [
  { key: 'onboarding', name: 'Açılış', icon: 'phone' },
  { key: 'auth', name: 'Giriş ve oturum', icon: 'key', cases: 'auth-session.md' },
  { key: 'home', name: 'Ana sayfa', icon: 'home', cases: 'home.md' },
  { key: 'search', name: 'Arama ve keşif', icon: 'search', cases: 'search.md' },
  { key: 'profile', name: 'Uzman profili', icon: 'idCard' },
  { key: 'community', name: 'Topluluk', icon: 'users', cases: 'community.md' },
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

// Whether a flow starts at the welcome screen: it runs subflows/open-welcome.yaml,
// itself or through another subflow (sign-in, sign-up, the form errors). The
// iPhone's TestFlight app cannot be reset, so its welcome screen never comes
// back: such a flow cannot run there.
const WELCOME_SUBFLOW = path.join(ROOT, 'maestro', 'subflows', 'open-welcome.yaml');
const startsAtWelcome = (file, seen = new Set()) => {
  if (file === WELCOME_SUBFLOW) return true;
  if (seen.has(file)) return false;
  seen.add(file);
  for (const [, ref] of (readText(file) ?? '').matchAll(/^[ \t-]*(?:runFlow|file):[ \t]*["']?([^\s"'#]+\.ya?ml)/gm)) {
    if (startsAtWelcome(path.resolve(path.dirname(file), ref), seen)) return true;
  }
  return false;
};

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
    // "# since: <version> <commit>": the first app version it can pass on (scripts/lib/since.mjs).
    since: flowLabel(header),
    welcome: startsAtWelcome(file),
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

// A "Telefonda" run needs the phone connected and its app read.
const requirePhone = () => {
  if (PLATFORM.key !== 'android') throw new HttpError(400, "Telefonda çalıştırma yalnız Android'de var.");
  if (!phoneValue.connected) throw new HttpError(409, 'Telefon bağlı değil: kabloyu ve USB hata ayıklamayı kontrol et.');
  if (!phoneValue.installed) throw new HttpError(409, phoneValue.checking ? 'Telefondaki uygulama okunuyor; birkaç saniye sonra yeniden dene.' : 'Telefonda MediFinder kurulu değil.');
};

// ── Run targets ──────────────────────────────────────────────────────────
// The run form (dashboard/public/app.js) says where tests run and with what:
// { device: simulator|physical, platform: android|ios, source: library|installed,
//   env: test|prod, package, replace }. Checked here again; the answer is what
// run-ios-tests.sh needs: its first argument (the env, or "installed" for the
// app already on the device, whose backend then decides the env), the device
// (ANDROID_SERIAL), a package other than the one in use (PACKAGE) and leave to
// replace a phone's own app (REPLACE_APP, only after the form's warning).
const resolveTarget = target => {
  const device = target?.device === 'physical' ? 'physical' : 'simulator';
  const source = target?.source === 'installed' ? 'installed' : 'library';
  if (target?.platform === 'ios') return resolveIosTarget(device, source, target);
  if (PLATFORM.key !== 'android') throw new HttpError(409, "Bu Mac'te testler iOS'ta koşuyor (.env: PLATFORM).");
  let serial;
  let app;
  if (device === 'physical') {
    if (!phoneValue.connected) throw new HttpError(409, 'Telefon bağlı değil: kabloyu ve USB hata ayıklamayı kontrol et.');
    serial = phoneValue.serial;
    app = phoneValue;
  } else {
    if (emulatorValue.exists === false) throw new HttpError(409, 'Emülatör yok: scripts/android-emulator.sh ile oluştur.');
    serial = EMULATOR_SERIAL;
    app = emulatorValue.connected ? emulatorApp : null;
  }
  if (source === 'installed') {
    if (!app?.installed) {
      throw new HttpError(409, device === 'physical'
        ? 'Telefonda MediFinder kurulu değil ya da henüz okunmadı.'
        : 'Emülatördeki uygulama okunamadı: emülatör kapalı ya da üzerinde MediFinder yok.');
    }
    return { platform: 'android', device, source, serial, env: app.env === 'test' ? 'test' : 'prod', arg: 'installed', childEnv: { ANDROID_SERIAL: serial } };
  }
  const env = target?.env === 'prod' ? 'prod' : 'test';
  const id = target?.package ? String(target.package) : null;
  if (id && (!PACKAGE_ID.test(id) || !findPackage(env, id))) throw new HttpError(400, 'Seçilen paket kütüphanede yok.');
  if (!id && (!buildInfo(env) || buildInfo(env).installed)) {
    throw new HttpError(409, `Kullanımda ${env === 'test' ? 'test' : 'canlı test'} paketi yok: Paketler'den hazırla ya da seç.`);
  }
  if (device === 'physical' && target?.replace !== true) {
    throw new HttpError(409, 'Telefona paket kurmak için formdaki onay gerekir: telefondaki uygulama kaldırılır.');
  }
  return {
    platform: 'android',
    device,
    source,
    serial,
    env,
    arg: env,
    childEnv: { ANDROID_SERIAL: serial, ...(id ? { PACKAGE: id } : {}), ...(device === 'physical' ? { REPLACE_APP: '1' } : {}) },
  };
};
// iOS: the simulator "MF QA iPhone 17" with a package from the iOS library,
// which every run installs afresh after restarting the simulator
// (run-ios-tests.sh with PLATFORM=ios), or the paired iPhone with the
// MediFinder installed there from TestFlight, as it is (IOS_DEVICE=iphone):
// nothing is installed or reset, and TestFlight builds talk to the test backend.
const resolveIosTarget = (device, source, target) => {
  if (device === 'physical') {
    const { why } = iphoneReadiness();
    if (why) throw new HttpError(409, `${why}.`);
    if (source !== 'installed') throw new HttpError(409, "iPhone'a bilgisayardan paket kurulmaz: iPhone'da TestFlight'tan kurulu uygulamayla koşulur.");
    return { platform: 'ios', device, source, env: 'test', arg: 'test', iphone: true, childEnv: { PLATFORM: 'ios', IOS_DEVICE: 'iphone' } };
  }
  if (!iosSimValue.xcode) throw new HttpError(409, 'Xcode yok: iOS simülatörü için Xcode gerekir.');
  if (!iosSimValue.exists) throw new HttpError(409, 'iOS simülatörü yok: scripts/ios-simulator.sh ile oluştur.');
  if (source === 'installed') throw new HttpError(409, 'iOS simülatöründe yalnız bilgisayarda derlenmiş paketle koşulur: her koşu paketi temiz kurar.');
  const env = target?.env === 'prod' ? 'prod' : 'test';
  const id = target?.package ? String(target.package) : null;
  if (id && (!PACKAGE_ID.test(id) || !findPackage(env, id, 'ios'))) throw new HttpError(400, 'Seçilen iOS paketi kütüphanede yok.');
  if (!id && !buildInfo(env, 'ios')) {
    throw new HttpError(409, `Kullanımda iOS ${env === 'test' ? 'test' : 'canlı test'} paketi yok: Paketler'den iOS için hazırla.`);
  }
  return { platform: 'ios', device, source, env, arg: env, childEnv: { PLATFORM: 'ios', ...(id ? { PACKAGE: id } : {}) } };
};
const targetLabel = where =>
  where.platform === 'ios'
    ? where.iphone ? "iPhone'daki uygulama" : 'iOS simülatörü'
    : where.device === 'physical'
      ? where.source === 'installed' ? 'telefondaki uygulama' : 'telefon, bilgisayardaki paket'
      : where.source === 'installed' ? 'emülatördeki uygulama' : 'emülatör';

const startRun = ({ action, env, file, commit, area: areaKey, plan: planKey, mode, target, platform, cases }) => {
  if (isActive()) throw new HttpError(409, 'Başka bir çalıştırma sürüyor; bitmesini bekle ya da durdur.');
  // Where the tests run: the run form's target, or for older requests the env
  // alone (test and prod install the package in use on the default device,
  // phone uses the phone's app). Only test-case runs take a target.
  const testCases = action === 'area' || action === 'flow' || ACTIONS[action]?.script === 'run-ios-tests.sh';
  let where = null;
  if (target && testCases) {
    where = resolveTarget(target);
    env = where.env;
    const accounts = chosenAccounts(target.accounts, env);
    if (accounts) where.childEnv = { ...where.childEnv, ACCOUNTS: accounts };
  } else if (env === 'phone' && (action === 'area' || action === 'flow')) {
    requirePhone();
    where = { device: 'physical', source: 'installed', env: phoneEnv(), arg: 'phone', childEnv: {} };
    env = where.env;
  }
  const arg = where?.arg ?? env;
  const suffix = where ? ` · ${targetLabel(where)}` : env === 'prod' ? ' (canlı)' : '';
  // Flows tagged for the other platform than the one the tests run on.
  const runPlatform = where?.platform ?? PLATFORM.key;
  const skipTag = runPlatform === 'ios' ? 'android-only' : 'ios-only';
  // On the iPhone only flows tried there (tag iphone): they start from the app's own state.
  const onIphone = Boolean(where?.iphone);
  let spec;
  if (action === 'area') {
    const area = listAreas().find(item => item.key === areaKey);
    if (!area) throw new HttpError(400, 'Bilinmeyen alan.');
    if (env !== 'test' && env !== 'prod') throw new HttpError(400, 'Ortam test ya da prod olmalı.');
    const flows = listFlows().filter(flow => flow.folder === area.key);
    // As run-ios-tests.sh picks them: no known bugs, no flows of the other platform.
    const runnable = flows.filter(
      flow =>
        !flow.tags.includes('known-bug') &&
        !flow.tags.includes(skipTag) &&
        (!onIphone || flow.tags.includes('iphone')) &&
        accountReady(flow, env) &&
        (env !== 'prod' || flow.tags.includes('prod-safe')),
    );
    if (!runnable.length) {
      throw new HttpError(400, `${area.name} alanında ${onIphone ? "iPhone'da denenmiş" : env === 'prod' ? 'canlıda çalışabilecek' : 'çalıştırılacak'} test yok.`);
    }
    spec = { label: `${area.name}${suffix}`, script: 'run-ios-tests.sh', args: [arg, area.key], total: runnable.length };
  } else if (action === 'flow') {
    const flow = listFlows().find(f => f.file === file);
    if (!flow) throw new HttpError(400, 'Test bulunamadı.');
    if (env !== 'test' && env !== 'prod') throw new HttpError(400, 'Ortam test ya da prod olmalı.');
    if (env === 'prod' && !flow.tags.includes('prod-safe')) {
      throw new HttpError(400, where?.source === 'installed'
        ? 'Cihazdaki uygulama canlı sunucuya bağlı: bu test veri yazdığı için orada çalışmaz.'
        : 'Bu test canlıda çalışamaz: canlıda yalnızca prod-safe etiketli testler çalışır.');
    }
    if (flow.tags.includes(skipTag)) throw new HttpError(400, `Bu test ${LIBRARIES[runPlatform].name}'da çalışmaz (${skipTag}).`);
    if (onIphone && !flow.tags.includes('iphone')) {
      throw new HttpError(400, flow.welcome
        ? "Bu test karşılama ekranıyla başlıyor: iPhone'daki uygulama sıfırlanamadığı için o ekran açılmaz, test iPhone'da koşamaz. iOS simülatöründe koş."
        : "Bu test iPhone'da henüz onaylanmadı (iphone etiketi yok): iPhone'da yalnız orada üç kez arka arkaya geçmiş testler koşar.");
    }
    if (!accountReady(flow, env)) {
      const roles = missingRoles(flow, env).map(role => ROLE_NAMES[role]).join(' ve ');
      throw new HttpError(400, `Bu test için önce ${env === 'prod' ? 'canlı' : 'test'} ortamında ${roles} hesabı gerekir: Hesaplar sayfasından ekle.`);
    }
    spec = { label: `${flow.name}${where ? suffix : ''}`, script: 'run-ios-tests.sh', args: [arg, `maestro/flows/${flow.file}`], total: 1 };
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
  } else if (action === 'automate') {
    // Written cases Claude turns into flows without the chat: only cases that
    // are writable today, one session at a time, and Claude Code signed in.
    const ids = [...new Set((Array.isArray(cases) ? cases : []).map(String))];
    if (!ids.length || ids.length > 20) throw new HttpError(400, 'Bir ile yirmi arası senaryo seç.');
    const known = new Map(allCases().map(item => [item.id, item]));
    for (const id of ids) {
      const item = known.get(id);
      if (!CASE_ID.test(id) || !item) throw new HttpError(400, `Bilinmeyen senaryo: ${id}`);
      if (!item.automation.writable) throw new HttpError(409, `${id} otomatikleştirmeye hazır değil (${item.automation.status}).`);
    }
    if (automationView(ROOT)?.active) throw new HttpError(409, 'Claude şu an başka senaryoları otomatikleştiriyor; bitmesini bekle.');
    requireClaude();
    spec = {
      label: `Claude ile otomatikleştirme · ${ids[0]}${ids.length > 1 ? ` +${ids.length - 1}` : ''}`,
      script: 'automate.sh',
      args: ids,
      total: ids.length,
    };
  } else {
    const known = ACTIONS[action];
    if (!known) throw new HttpError(400, 'Bilinmeyen işlem.');
    spec = { ...known, args: [...known.args] };
    // A package build for one platform's library: its own script (PLATFORM by default).
    const buildPlatform = known.takesCommit ? platformKey(platform) : null;
    if (buildPlatform) {
      spec.script = BUILD_SCRIPTS[buildPlatform];
      spec.childEnv = { PLATFORM: buildPlatform };
      spec.platform = buildPlatform;
    }
    if (known.needsCommit && !commit) throw new HttpError(400, "Geliştiricinin gönderdiği paketin commit'ini yaz.");
    if (known.takesCommit && commit) {
      if (!/^[0-9A-Za-z][0-9A-Za-z._/-]{0,79}$/.test(commit)) throw new HttpError(400, 'Geçersiz commit ya da dal adı.');
      spec.args.push(commit);
      if (known.needsCommit) spec.label = `${LIBRARIES[buildPlatform].name} ${known.label.toLocaleLowerCase('tr')} ${commit.slice(0, 8)}`;
    }
    if (action === 'language-tour') {
      if (!iosSimValue.xcode || !iosSimValue.exists) throw new HttpError(409, 'Dil kontrolü iOS simülatöründe koşar: önce Xcode ve "MF QA iPhone 17" gerekir (scripts/ios-simulator.sh).');
      if (!buildInfo('test', 'ios')) throw new HttpError(409, "Dil kontrolü kullanımdaki iOS test paketiyle koşar: Paketler'den iOS için hazırla.");
    }
    if (known.tag) {
      // As in run-ios-tests.sh: known bugs run only in their own suite.
      spec.total = listFlows().filter(
        f =>
          f.tags.includes(known.tag) &&
          accountReady(f, known.args[0] === 'prod' ? 'prod' : 'test') &&
          (known.tag === 'known-bug' || !f.tags.includes('known-bug')) &&
          (!onIphone || f.tags.includes('iphone')),
      ).length;
      if (onIphone && !spec.total) throw new HttpError(400, `${known.label} içinde iPhone'da denenmiş test yok.`);
    }
    // A suite of test cases from the run form: its tag on the chosen device. A
    // suite belongs to one backend (the package checks to test, Canlı kontrol
    // to live), so the device's app must talk to that one.
    const suiteEnv = ['test', 'prod'].includes(known.args[0]) ? known.args[0] : null;
    if (where) {
      if (env !== suiteEnv) {
        throw new HttpError(409, suiteEnv === 'test'
          ? `${known.label} test sunucusunda koşar; seçilen uygulama canlı sunucuya bağlı. Canlıda Canlı kontrol'ü çalıştır.`
          : 'Canlı kontrol canlı sunucuda koşar; seçilen uygulama test sunucusuna bağlı.');
      }
      spec.args = [arg, known.tag];
      spec.label = `${known.label}${suffix}`;
    }
    env = suiteEnv;
  }

  fs.mkdirSync(PANEL_DIR, { recursive: true });
  const id = `${stamp()}-${action}`;
  const log = path.join(PANEL_DIR, `${id}.log`);
  const fd = fs.openSync(log, 'a');
  // Own process group, so "Durdur" can stop the script and everything it started.
  const child = spawn('/bin/bash', [path.join(ROOT, 'scripts', spec.script), ...spec.args], {
    cwd: ROOT,
    // PACKAGE: run-ios-tests.sh installs that package instead of the one in use;
    // the target adds the device and, after the form's warning, REPLACE_APP;
    // a build names its platform.
    env: { ...CHILD_ENV, ...(spec.package ? { PACKAGE: spec.package } : {}), ...(where?.childEnv ?? {}), ...(spec.childEnv ?? {}) },
    detached: true,
    stdio: ['ignore', fd, fd],
  });
  fs.closeSync(fd);
  current = {
    id,
    key: action,
    label: spec.label,
    env,
    target: where ? { platform: where.platform ?? PLATFORM.key, device: where.device, source: where.source } : null,
    // A package build: the library it adds to, where the Paketler page shows
    // it; the language tour: the iOS simulator it runs on.
    platform: spec.platform ?? null,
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

// Claude automating cases from the dashboard (scripts/automate.sh): its own
// session in build/automation-progress.json, not one an earlier chat left.
const runAutomation = run =>
  run.script === 'automate.sh' ? (view => (view && Date.parse(view.startedAt) >= run.startedAt - 5000 ? view : null))(automationView(ROOT)) : null;

const phaseOf = (run, text, active) => {
  if (!active) return run.stopped ? 'Durduruldu' : 'Bitti';
  if (run.script === 'automate.sh') {
    const view = runAutomation(run);
    if (!view) return 'Claude başlıyor';
    if (!view.current) return view.done < view.total ? 'Sıradaki senaryoya geçiliyor' : 'Rapor yazılıyor';
    return `Otomatikleştiriliyor ${view.done + 1}/${view.total}: ${view.current.id} · ${view.current.step ?? 'başlıyor'}`;
  }
  const testsStarted = /Waiting for flows to complete|^\[(Passed|Failed)\]|COMPLETED|^[a-z]{2}: /m.test(text);
  if (/Waiting for another run to finish/.test(text) && !testsStarted) {
    return 'Sırada: başka bir çalıştırmanın (ör. gece turu) bitmesi bekleniyor';
  }
  if (Object.values(BUILD_SCRIPTS).includes(run.script)) {
    const step = [...text.matchAll(/^(\d)\/3 /gm)].at(-1)?.[1];
    return step ? `Derleniyor: adım ${step}/3` : 'Derleme hazırlanıyor';
  }
  if (!testsStarted && (run.script === 'run-ios-tests.sh' || run.script === 'language-tour.sh')) {
    if (run.target?.platform === 'ios' && run.target.device === 'physical') return "Hazırlanıyor: iPhone ve üzerindeki uygulama kontrol ediliyor";
    if ((run.target?.platform ?? run.platform ?? PLATFORM.key) === 'ios') return 'Hazırlanıyor: simülatör yeniden başlatılıyor, uygulama kuruluyor';
    const device = run.target?.device === 'physical' || run.key === 'phone' ? 'telefon' : 'emülatör';
    return run.target?.source === 'installed'
      ? `Hazırlanıyor: ${device} kontrol ediliyor, cihazdaki uygulama okunuyor`
      : `Hazırlanıyor: ${device} kontrol ediliyor, paket kuruluyor`;
  }
  // Maestro lost its driver on the device and the run runs the flows it lost
  // again (scripts/lib/rerun.mjs), until the next repetition starts.
  const rerun = [...text.matchAll(/^Test sürücüsü koptu: (\d+) test yeniden koşuluyor/gm)].at(-1);
  const round = [...text.matchAll(/^Tekrar \d+\/\d+$/gm)].at(-1);
  if (rerun && rerun.index > (round?.index ?? -1)) return `Test sürücüsü koptu: ${rerun[1]} test yeniden koşuluyor`;
  return 'Çalışıyor';
};

const runView = () => {
  if (!current) return null;
  const active = isActive();
  const text = stripAnsi(readTail(logPathOf(current), 1 << 20));
  const lines = text.split('\n').map(line => line.trimEnd()).filter(Boolean);
  // Claude's cases count instead of Maestro's tests: automated, not, waiting.
  const automating = runAutomation(current);
  return {
    id: current.id,
    key: current.key,
    label: current.label,
    env: current.env,
    target: current.target ?? null,
    platform: current.platform ?? null,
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
    passed: automating ? automating.automated : (text.match(/^\[Passed\]/gm) ?? []).length,
    // A [Yeniden] line takes the place of a failure Maestro's lost driver caused (scripts/lib/rerun.mjs).
    failed: automating ? automating.failed : Math.max(0, (text.match(/^\[Failed\]/gm) ?? []).length - (text.match(/^\[Yeniden\]/gm) ?? []).length),
    waiting: automating?.waiting ?? 0,
    languages: (text.match(/^[a-z]{2}: (geçti|\*\*KALDI\*\*)$/gm) ?? []).length,
    log: lines.slice(-14).map(line => line.slice(0, 300)),
  };
};

// ── Environment facts ────────────────────────────────────────────────────

// A build's build-info.txt (build-ios-sim.sh) as an object; runs copy it too.
// readInfo(dir, file): the key=value lines of a run's or package's
// build-info.txt (or another such file, e.g. a run's target.txt).
const readInfo = (dir, file = 'build-info.txt') => {
  const text = readText(path.join(dir, file));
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
// On Android the folders are build/packages-android/ and build/android/<env>,
// and the package in use can be the app already on the phone (INSTALLED_ID).
// Android's library also keeps Google Play builds, <id> play-<versionCode>
// (scripts/packages.sh from-phone, or a download below): no commit, so no
// test plan picks them.
// Both platforms' libraries are listed, whatever .env's PLATFORM says: each
// package carries its platform, and the run form can install either (an APK on
// an Android device, a simulator app on the iOS simulator). PLATFORM stays the
// platform of the nightly run, the test plans and requests without a target.
const LIBRARIES = Object.fromEntries(['android', 'ios'].map(key => [key, platformInfo(ROOT, key)]));
const PACKAGE_ENVS = ['test', 'prod'];
const PACKAGE_ID = /^([0-9a-f]{8}|play-\d+)$/;
const platformKey = value => (value === 'ios' || value === 'android' ? value : PLATFORM.key);

const inUseId = (env, platform = PLATFORM.key) => {
  try {
    return path.basename(fs.readlinkSync(path.join(LIBRARIES[platform].inUseDir, env)));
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

const describePackage = (env, id, info, platform = PLATFORM.key) => ({
  platform,
  env,
  id,
  full: info.commit_full || null,
  version: info.version || null,
  commitDate: info.commit_date || null,
  builtAt: info.built_at ?? null,
  inUse: inUseId(env, platform) === id,
  // A store build: where it came from and the OTA channel it asks on launch.
  store: info.store || null,
  source: info.store ? info.source || null : null,
  ota: info.ota || null,
});

// The platform in use first, then the other; newest code first in each.
const listPackages = () =>
  [PLATFORM.key, ...Object.keys(LIBRARIES).filter(key => key !== PLATFORM.key)].flatMap(platform =>
    PACKAGE_ENVS.flatMap(env => {
      const library = LIBRARIES[platform];
      let ids = [];
      try {
        ids = fs.readdirSync(path.join(library.packagesDir, env)).filter(id => PACKAGE_ID.test(id));
      } catch {}
      return ids.flatMap(id => {
        const dir = path.join(library.packagesDir, env, id);
        const info = readInfo(dir);
        if (!info || !fs.existsSync(path.join(dir, library.packageFile))) return [];
        return [{ ...describePackage(env, id, info, platform), size: folderSize(dir, `${platform}/${env}/${id}/${info.built_at}`) }];
      });
    }).sort((a, b) => (b.commitDate ?? '').localeCompare(a.commitDate ?? '') || (b.builtAt ?? '').localeCompare(a.builtAt ?? '')),
  );

const findPackage = (env, id, platform = PLATFORM.key) => listPackages().find(pkg => pkg.platform === platform && pkg.env === env && pkg.id === id) ?? null;

// The package in use for an environment, for the sidebar and the run cards.
const buildInfo = (env, platform = PLATFORM.key) => {
  const info = readInfo(path.join(LIBRARIES[platform].inUseDir, env));
  if (!info) return null;
  const id = inUseId(env, platform) ?? (info.commit_full || info.commit || '').slice(0, 8);
  return {
    ...describePackage(env, id, info, platform),
    commit: info.commit,
    xcode: info.xcode,
    installed: id === INSTALLED_ID,
    source: info.source ?? null,
  };
};

// The test device as the sidebar shows it, and the phone for the "Telefonda"
// buttons. iOS: the simulator is started by each run. Android: asked in the
// background every few seconds and kept here, so a slow adb never holds up a
// page request. The phone's facts come from scripts/packages.sh phone, which
// reads the backend of a newly installed build from its APK.
const deviceFallbackName = () => (String(PLATFORM.serial ?? '').startsWith('emulator-') ? 'Android emülatörü' : PLATFORM.deviceName);
let deviceValue = PLATFORM.key === 'android'
  ? { platform: 'android', name: deviceFallbackName(), serial: PLATFORM.serial, state: 'yok', connected: false }
  : { platform: PLATFORM.key, name: PLATFORM.deviceName, connected: true };
let phoneValue = { connected: false, checking: true };
let devicePolling = false;
let phonePolling = false;
const pollDevice = () => {
  if (PLATFORM.key !== 'android' || devicePolling) return;
  devicePolling = true;
  execFile('adb', ['-s', PLATFORM.serial || '-', 'get-state'], { env: CHILD_ENV, timeout: 4000 }, (error, stdout) => {
    const state = error ? '' : String(stdout).trim();
    const done = model => {
      devicePolling = false;
      deviceValue = { platform: 'android', name: model ? `${model} (Android)` : deviceFallbackName(), serial: PLATFORM.serial, state: state || 'yok', connected: state === 'device' };
    };
    if (state !== 'device') return done(null);
    execFile('adb', ['-s', PLATFORM.serial, 'shell', 'getprop', 'ro.product.model'], { env: CHILD_ENV, timeout: 4000 }, (err, out) => done(err ? null : String(out).trim()));
  });
};
const pollPhone = () => {
  // Not while a run works the device: the run reads the phone's app itself.
  if (PLATFORM.key !== 'android' || phonePolling || isActive()) return;
  phonePolling = true;
  execFile('/bin/bash', [path.join(ROOT, 'scripts', 'packages.sh'), 'phone'], { cwd: ROOT, env: CHILD_ENV, timeout: 180000 }, (error, stdout) => {
    phonePolling = false;
    try {
      phoneValue = JSON.parse(String(stdout).trim().split('\n').at(-1));
    } catch {
      phoneValue = { connected: false };
    }
  });
};
if (PLATFORM.key === 'android') {
  setTimeout(() => {
    pollDevice();
    pollPhone();
  }, 0);
  setInterval(pollDevice, 8000).unref();
  setInterval(pollPhone, 20000).unref();
}
const deviceState = () => deviceValue;

// ── Store packages ───────────────────────────────────────────────────────
// The developers' own builds in the stores (scripts/lib/store.mjs), read in the
// background once .env names their keys: Google Play's internal testing track
// and TestFlight. A Play build enters the library as Play's unprotected APKs
// (downloadPlayBuild) or as the phone's own copy (copyFromPhone), the latter
// only when Play's protection is off (it never opens outside Play otherwise);
// a TestFlight build cannot be downloaded at all, so its builds are only listed.
const STORE_POLL = 30 * 60 * 1000;
const STORE_DIR = path.join(ROOT, 'build', 'store');
const storeValue = {
  play: { configured: false, missing: null, releases: null, error: null, checking: false, checkedAt: null, downloading: null, downloadError: null, downloadDone: null },
  testflight: { configured: false, missing: null, builds: null, error: null, checking: false, checkedAt: null },
  phoneCopy: { running: false, error: null, done: null },
};
const lastLine = text => String(text ?? '').trim().split('\n').at(-1);
const readStore = async (entry, missing, rows, field) => {
  Object.assign(entry, { missing, configured: !missing });
  if (missing) return Object.assign(entry, { [field]: null, error: null });
  if (entry.checking) return;
  entry.checking = true;
  try {
    entry[field] = await rows();
    entry.error = null;
  } catch (error) {
    entry.error = error instanceof StoreError ? error.message : 'Okunamadı.';
  } finally {
    entry.checking = false;
    entry.checkedAt = new Date().toISOString();
  }
};
const pollStore = () => {
  const config = storeConfig(ROOT);
  readStore(storeValue.play, playMissing(config.play), () => playReleases(config.play), 'releases');
  readStore(storeValue.testflight, testflightMissing(config.testflight), () => testflightBuilds(config.testflight), 'builds');
};
setTimeout(pollStore, 2000);
setInterval(pollStore, STORE_POLL).unref();

const downloadPlayBuild = versionCode => {
  const play = storeValue.play;
  const config = storeConfig(ROOT).play;
  if (PLATFORM.key !== 'android') throw new HttpError(409, 'Play paketleri yalnız Android emülatöründe koşar.');
  if (playMissing(config)) throw new HttpError(409, `Google Play bağlı değil: ${playMissing(config)}.`);
  if (play.downloading) throw new HttpError(409, 'Bir indirme sürüyor; bitince dene.');
  Object.assign(play, { downloading: versionCode, downloadError: null, downloadDone: null });
  const dir = path.join(STORE_DIR, `play-${versionCode}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  playDownload(config, versionCode, dir)
    .then(
      files =>
        new Promise((resolve, reject) =>
          execFile(
            '/bin/bash',
            [path.join(ROOT, 'scripts', 'packages.sh'), 'import-apk', files.base, 'Google Play (indirildi)', ...files.splits],
            { cwd: ROOT, env: CHILD_ENV, timeout: 120000 },
            (error, stdout, stderr) => (error ? reject(new StoreError(lastLine(stderr) || 'Kütüphaneye alınamadı.')) : resolve(stdout)),
          ),
        ),
    )
    .then(stdout => (play.downloadDone = lastLine(stdout)))
    .catch(error => (play.downloadError = error instanceof StoreError ? error.message : 'İndirilemedi.'))
    .finally(() => {
      fs.rmSync(dir, { recursive: true, force: true });
      play.downloading = null;
    });
};

const copyFromPhone = () => {
  const copy = storeValue.phoneCopy;
  if (PLATFORM.key !== 'android') throw new HttpError(409, "Telefondaki paket yalnız Android'de alınır.");
  if (copy.running) throw new HttpError(409, 'Telefondan alınıyor.');
  // A run may be working the phone.
  if (isActive()) throw new HttpError(409, 'Bir çalıştırma sürüyor; bitince al.');
  Object.assign(copy, { running: true, error: null, done: null });
  execFile('/bin/bash', [path.join(ROOT, 'scripts', 'packages.sh'), 'from-phone'], { cwd: ROOT, env: CHILD_ENV, timeout: 300000 }, (error, stdout, stderr) =>
    Object.assign(copy, { running: false, error: error ? lastLine(stderr) || 'Telefondan alınamadı.' : null, done: error ? null : lastLine(stdout) }),
  );
};

// The four kinds of test device the sidebar lists, each asked in the
// background like the phone above: the iOS simulator "MF QA iPhone 17"
// (xcrun simctl), the Android emulator MF_QA_Pixel (adb), a physical iPhone
// paired with this Mac (xcrun devicectl, with the MediFinder build installed
// on it once it is connected) and the physical Android phone (phoneValue).
const IOS_SIM_NAME = 'MF QA iPhone 17';
const IOS_BUNDLE_ID = 'com.medifinder.dev';
const EMULATOR_SERIAL = String(PLATFORM.serial ?? '').startsWith('emulator-') ? PLATFORM.serial : 'emulator-5554';
const EMULATOR_AVD = path.join(os.homedir(), '.android', 'avd', 'MF_QA_Pixel.avd');
const ANDROID_SDK = process.env.ANDROID_HOME || '/opt/homebrew/share/android-commandlinetools';
// The emulator's Android version, also while it is off: its system image's
// build.prop (the image the AVD's config.ini names), e.g. "Android 16".
const emulatorOs = () => {
  try {
    const config = fs.readFileSync(path.join(EMULATOR_AVD, 'config.ini'), 'utf8');
    const sysdir = config.match(/^image\.sysdir\.1\s*=\s*(.+)$/m)?.[1]?.trim();
    const prop = sysdir ? fs.readFileSync(path.join(ANDROID_SDK, sysdir, 'build.prop'), 'utf8') : '';
    const release = prop.match(/^ro\.system\.build\.version\.release=(.+)$/m)?.[1]?.trim();
    const api = config.match(/^target\s*=\s*android-(\d+)/m)?.[1];
    return release ? `Android ${release}` : api ? `Android API ${api}` : null;
  } catch {
    return null;
  }
};
let iosSimValue = { checking: true };
let emulatorValue = { checking: true };
let iphoneValue = { checking: true };
const polling = new Set();
const pollOnce = (key, work) => {
  if (polling.has(key)) return;
  polling.add(key);
  work(() => polling.delete(key));
};
const readJsonFile = file => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

const pollIosSim = () =>
  pollOnce('ios-sim', done =>
    execFile('xcrun', ['simctl', 'list', 'devices', '-j'], { env: CHILD_ENV, timeout: 20000, maxBuffer: 16 << 20 }, (error, stdout) => {
      done();
      const iosPackage = readInfo(path.join(ROOT, 'build', 'ios-sim', 'test'));
      const pkg = iosPackage ? { version: iosPackage.version ?? null, id: (iosPackage.commit_full || iosPackage.commit || '').slice(0, 8) } : null;
      if (error) {
        iosSimValue = { xcode: false, package: pkg };
        return;
      }
      let found = null;
      try {
        for (const [runtime, list] of Object.entries(JSON.parse(stdout).devices ?? {})) {
          const match = list.find(item => item.name === IOS_SIM_NAME && item.isAvailable !== false);
          if (match) found = { state: match.state, os: runtime.split('.').pop().replace(/^iOS-/, 'iOS ').replace(/-/g, '.') };
        }
      } catch {}
      iosSimValue = { xcode: true, name: IOS_SIM_NAME, exists: Boolean(found), booted: found?.state === 'Booted', os: found?.os ?? null, package: pkg };
    }),
  );

const pollEmulator = () =>
  pollOnce('emulator', done =>
    execFile('adb', ['-s', EMULATOR_SERIAL, 'get-state'], { env: CHILD_ENV, timeout: 4000 }, (error, stdout) => {
      done();
      emulatorValue = {
        serial: EMULATOR_SERIAL,
        avd: 'MF_QA_Pixel',
        exists: fs.existsSync(EMULATOR_AVD),
        os: emulatorOs(),
        connected: !error && String(stdout).trim() === 'device',
        default: PLATFORM.key === 'android' && PLATFORM.serial === EMULATOR_SERIAL,
      };
    }),
  );

const pollIphone = () =>
  pollOnce('iphone', done => {
    fs.mkdirSync(PANEL_DIR, { recursive: true });
    const listFile = path.join(PANEL_DIR, 'devicectl-devices.json');
    const appsFile = path.join(PANEL_DIR, 'devicectl-apps.json');
    execFile('xcrun', ['devicectl', 'list', 'devices', '--json-output', listFile], { env: CHILD_ENV, timeout: 20000 }, error => {
      // devicectl lists simulators too ("reality": "simulated"): physical iPhones only.
      const phones = (readJsonFile(listFile)?.result?.devices ?? []).filter(
        item => item.hardwareProperties?.platform === 'iOS' && item.hardwareProperties?.reality !== 'simulated',
      );
      if (error && !phones.length) {
        done();
        iphoneValue = { xcode: false };
        return;
      }
      // The connected one first, else the one seen last.
      const connectedOf = item => item.connectionProperties?.tunnelState === 'connected';
      phones.sort((a, b) => connectedOf(b) - connectedOf(a) || String(b.connectionProperties?.lastConnectionDate ?? '').localeCompare(String(a.connectionProperties?.lastConnectionDate ?? '')));
      const phone = phones[0];
      if (!phone) {
        done();
        iphoneValue = { xcode: true, paired: false };
        return;
      }
      const base = {
        xcode: true,
        paired: phone.connectionProperties?.pairingState === 'paired',
        connected: connectedOf(phone),
        name: phone.deviceProperties?.name ?? null,
        model: phone.hardwareProperties?.marketingName ?? phone.hardwareProperties?.productType ?? null,
        os: phone.deviceProperties?.osVersionNumber ?? null,
        developerMode: phone.deviceProperties?.developerModeStatus ?? null,
        lastSeen: phone.connectionProperties?.lastConnectionDate ?? null,
      };
      if (!base.connected) {
        done();
        iphoneId = null;
        iphoneValue = base;
        return;
      }
      iphoneId = phone.identifier;
      execFile('xcrun', ['devicectl', 'device', 'info', 'apps', '--device', phone.identifier, '--bundle-id', IOS_BUNDLE_ID, '--json-output', appsFile], { env: CHILD_ENV, timeout: 30000 }, () => {
        done();
        const app = readJsonFile(appsFile)?.result?.apps?.[0] ?? null;
        iphoneValue = { ...base, app: app ? { version: app.version ?? app.bundleShortVersion ?? null, build: app.bundleVersion ?? null } : null, locked: iphoneValue.locked ?? null };
      });
    });
  });

// Whether the connected iPhone is locked (devicectl's lockState): the runner's
// agent starts only on an unlocked phone. Asked more often than the rest, so
// an open run form follows an unlock within seconds.
let iphoneId = null;
const pollIphoneLock = () => {
  if (!iphoneId || !iphoneValue.connected) return;
  pollOnce('iphone-lock', done => {
    const lockFile = path.join(PANEL_DIR, 'devicectl-lock.json');
    fs.rmSync(lockFile, { force: true });
    execFile('xcrun', ['devicectl', 'device', 'info', 'lockState', '--device', iphoneId, '--json-output', lockFile], { env: CHILD_ENV, timeout: 15000 }, error => {
      done();
      const result = error ? null : readJsonFile(lockFile)?.result;
      if (iphoneValue.connected) iphoneValue = { ...iphoneValue, locked: result ? result.passcodeRequired === true : null };
    });
  });
};

// The app on the emulator, read like the phone's (scripts/packages.sh device):
// the run form's "Cihazdaki paket" there. Only while the emulator is on, and
// not while a run works the device.
let emulatorApp = null;
const pollEmulatorApp = () => {
  if (PLATFORM.key !== 'android' || !emulatorValue.connected || isActive()) return;
  pollOnce('emulator-app', done =>
    execFile('/bin/bash', [path.join(ROOT, 'scripts', 'packages.sh'), 'device', EMULATOR_SERIAL], { cwd: ROOT, env: CHILD_ENV, timeout: 180000 }, (error, stdout) => {
      done();
      try {
        emulatorApp = JSON.parse(String(stdout).trim().split('\n').at(-1));
      } catch {
        emulatorApp = null;
      }
    }),
  );
};

// What the iPhone run (run-ios-tests.sh with IOS_DEVICE=iphone) needs, in the
// order to set it up: the phone connected, unlocked, with Developer Mode on,
// the MediFinder from TestFlight on it, maestro-runner, and in .env the team that
// signs the runner's agent on the phone (IOS_TEAM_ID) and the agent's own
// bundle id (IOS_AGENT_BUNDLE_ID); docs/proje-rehberi.md, "Fiziksel iPhone'da
// otomatik test". why: the first thing missing, for the run form and the 409.
const RUNNER_BIN = path.join(ROOT, 'build', 'tools', 'maestro-runner', 'bin', 'maestro-runner');
const iphoneMissing = phone => {
  if (phone.checking) return 'iPhone okunuyor; birkaç saniye sonra yeniden dene';
  if (!phone.xcode) return "Xcode yok: iPhone'a Xcode'la bağlanılır";
  if (!phone.paired) return "Bu Mac'le eşleşmiş iPhone yok: kabloyla bağla ve iPhone'da bu bilgisayara Güven de";
  if (!phone.connected) return 'iPhone bağlı değil: kabloyla bağla ve kilidini aç';
  if (phone.locked) return 'iPhone kilitli: kilidini aç ve açık tut (Ayarlar › Ekran ve Parlaklık › Otomatik Kilit › Asla)';
  if (phone.developerMode === 'disabled') return "iPhone'da Geliştirici Modu kapalı: Ayarlar › Gizlilik ve Güvenlik › Geliştirici Modu";
  if (!phone.app) return "iPhone'da MediFinder yok: TestFlight'tan kur";
  if (!fs.existsSync(RUNNER_BIN)) return 'maestro-runner kurulu değil (docs/how-to-run.md, "maestro-runner")';
  if (!envValue(ROOT, 'IOS_TEAM_ID') || !envValue(ROOT, 'IOS_AGENT_BUNDLE_ID')) {
    return ".env'de IOS_TEAM_ID ya da IOS_AGENT_BUNDLE_ID yok: Rehber'in \"Fiziksel iPhone'da otomatik test\" bölümü";
  }
  return null;
};
const iphoneReadiness = () => {
  const why = iphoneMissing(iphoneValue);
  return { ready: !why, why };
};

setTimeout(() => {
  pollIosSim();
  pollEmulator();
  pollIphone();
}, 0);
setInterval(pollEmulator, 8000).unref();
setInterval(pollEmulatorApp, 15000).unref();
setInterval(pollIosSim, 30000).unref();
setInterval(pollIphone, 30000).unref();
setInterval(pollIphoneLock, 8000).unref();
// Another Maestro holding an Android device (Maestro Studio, an MCP server):
// its session in ~/.maestro/sessions, "ANDROID_<serial>_<uuid>=<heartbeat in
// ms>", refreshed every few seconds; with one, every flow of a run fails within
// a second ("Device server died"). As android_check_maestro_free in
// scripts/lib/platform.sh; a run of ours (the device lock) writes one too.
const MAESTRO_SESSIONS = path.join(os.homedir(), '.maestro', 'sessions');
const heldByMaestro = serial =>
  Boolean(serial) &&
  !busyLocks().simulator &&
  (readText(MAESTRO_SESSIONS) ?? '').split('\n').some(line => {
    const beat = Number(line.trim().split('=')[1]);
    return line.startsWith(`ANDROID_${serial}_`) && Date.now() - beat < 30000;
  });

// The phone poller runs on Android only; on iOS the phone row still shows.
const devicesState = () => ({
  iosSim: iosSimValue,
  androidEmulator: { ...emulatorValue, app: emulatorValue.connected ? emulatorApp : null, maestroBusy: heldByMaestro(EMULATOR_SERIAL) },
  iphone: { ...iphoneValue, ...iphoneReadiness() },
  androidPhone: { ...phoneValue, maestroBusy: heldByMaestro(phoneValue.serial) },
});
// The phone app's backend decides what a "Telefonda" run may start: env "test"
// for apiv3, "prod" (prod-safe flows only) for the live one or an unknown one.
const phoneState = () => (PLATFORM.key === 'android' ? phoneValue : null);
const phoneEnv = () => (phoneValue.env === 'test' ? 'test' : 'prod');

// "use" and "remove" go through scripts/packages.sh, as in the Terminal (with
// the package's PLATFORM); its Turkish messages become the error the page shows.
const packageCommand = (command, env, id, platform = PLATFORM.key) => {
  if (!PACKAGE_ENVS.includes(env) || !PACKAGE_ID.test(id)) throw new HttpError(400, 'Geçersiz paket.');
  if (!findPackage(env, id, platform)) throw new HttpError(404, 'Paket kütüphanede yok.');
  try {
    execFileSync('/bin/bash', [path.join(ROOT, 'scripts', 'packages.sh'), command, env, id], {
      cwd: ROOT,
      env: { ...CHILD_ENV, PLATFORM: platform },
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

// A plan's flows (planFlowEntries): the ones Claude picked, those of its
// manual cases that were automated since, the known-bug flows that check its
// fixes, and the ones it sets aside because they cannot pass on its package.
// A flow whose version label its package lacks is set aside too.
const planFlows = (record, cases) => {
  const byFile = new Map(listFlows().map(flow => [flow.file, flow]));
  return planFlowEntries(record.plan, id => cases.get(id)?.automation)
    .filter(entry => byFile.has(entry.file))
    .map(entry => {
      const flow = { ...byFile.get(entry.file), ...entry };
      if (!flow.setAside && flow.since && !packageHas(record.status.target, flow.since)) flow.setAside = missingReason(flow.since);
      return flow;
    });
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

// A flow the plan sets aside never runs in it. On a live test package only
// prod-safe flows run; known bugs run only as fix checks.
const runnableOn = (flow, env) =>
  !flow.setAside &&
  (env === 'prod' ? flow.tags.includes('prod-safe') && accountReady(flow, 'prod') : accountReady(flow, 'test') && (flow.source === 'fix' || !flow.tags.includes('known-bug')));

const planView = record => {
  const results = planResults(record);
  const manual = latestManual(record.manual);
  const cases = new Map(allCases().map(item => [item.id, item]));
  const flows = record.plan ? planFlows(record, cases) : [];
  const counted = flows.filter(flow => !flow.setAside);
  // A case automated since the scan moves to the automated side (automatedCases).
  const setAside = new Set(flows.filter(flow => flow.setAside).map(flow => flow.file));
  const moved = automatedCases(record.plan, id => cases.get(id)?.automation, setAside);
  // A case whose version label the package lacks is listed apart and not counted.
  const absent = new Map(
    (record.plan?.manual ?? [])
      .map(item => cases.get(item.id))
      .filter(item => item?.since && !packageHas(record.status.target, item.since))
      .map(item => [item.id, missingReason(item.since)]),
  );
  const open = (record.plan?.manual ?? []).filter(item => !moved.has(item.id) && !absent.has(item.id));
  const count = result => open.filter(item => manual.get(item.id)?.result === result).length;
  return {
    ...record,
    flows: flows.map(flow => ({ ...flow, runnable: runnableOn(flow, record.status.target.env), result: results.get(flow.name) ?? null })),
    movedCases: [...moved],
    absentCases: [...absent].map(([id, reason]) => ({ id, reason })),
    summary: {
      automated: {
        total: counted.length,
        run: counted.filter(flow => results.has(flow.name)).length,
        pass: counted.filter(flow => results.get(flow.name)?.status === 'pass').length,
        setAside: flows.length - counted.length,
      },
      manual: { total: open.length, pass: count('pass'), fail: count('fail'), skip: count('skip') },
      lastRunAt: record.runs.at(-1)?.at ?? null,
    },
  };
};

const planRow = record => {
  const { flows, plan, report, runs, manual, movedCases, absentCases, ...row } = planView(record);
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

// ── Test accounts ────────────────────────────────────────────────────────
// Per backend and role, outside the repo (scripts/lib/accounts.mjs); the
// Hesaplar page adds, changes and removes them through the routes below. The
// page only ever gets what publicAccount leaves: no password. Read again every
// few seconds, so a change made outside the page shows too.
const ACCOUNTS_FILE = accountsFile(ROOT);
let accountsCache = { at: 0, list: [], error: null };
const loadAccounts = () => {
  if (Date.now() - accountsCache.at < 5000) return accountsCache;
  try {
    accountsCache = { at: Date.now(), list: readAccounts(ACCOUNTS_FILE).map(publicAccount), error: null };
  } catch (error) {
    accountsCache = { at: Date.now(), list: [], error: error instanceof AccountError ? error.message : 'Hesap dosyası okunamadı.' };
  }
  return accountsCache;
};
const savedAccounts = () => loadAccounts().list;
const accountsView = () => ({
  accounts: savedAccounts(),
  error: loadAccounts().error,
  file: ACCOUNTS_FILE.replace(os.homedir(), '~'),
});
// change(): one of the store's writes; its refusal becomes the page's message.
const changeAccounts = change => {
  try {
    change();
  } catch (error) {
    if (error instanceof AccountError) throw new HttpError(400, error.message);
    throw error;
  } finally {
    accountsCache.at = 0;
  }
  return accountsView();
};

// The run form's accounts, { role: id }, as run-ios-tests.sh takes them
// (ACCOUNTS=<role>=<id>,…): each a saved account of the run's backend and role.
const chosenAccounts = (value, env) => {
  if (!value || typeof value !== 'object') return null;
  const pairs = Object.entries(value).map(([role, id]) => {
    const account = savedAccounts().find(item => item.id === id);
    if (!ROLES.includes(role) || account?.role !== role || account.env !== env) {
      throw new HttpError(400, 'Seçilen hesap bu ortamda yok: Hesaplar sayfasına bak.');
    }
    return `${role}=${id}`;
  });
  return pairs.length ? pairs.join(',') : null;
};

// A signed-in flow names the role of each account it uses in an as-<role> tag
// (a message between two accounts has two); it can run on a backend only once
// that backend has an account of each (run-ios-tests.sh leaves it out).
const accountRoles = flow => flow.tags.filter(tag => tag.startsWith('as-')).map(tag => tag.slice(3));
const missingRoles = (flow, env) => {
  if (!flow.tags.includes('signed-in')) return [];
  const saved = new Set(savedAccounts().filter(account => account.env === env).map(account => account.role));
  const roles = accountRoles(flow);
  if (!roles.length) return saved.size ? [] : ['patient'];
  return roles.filter(role => !saved.has(role));
};
const accountReady = (flow, env) => missingRoles(flow, env).length === 0;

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
  // The package the run tested: run-ios-tests.sh copies its build-info.txt,
  // and writes where it ran (target.txt; runs before the run form have none).
  const info = readInfo(path.join(REPORTS_DIR, id));
  const where = readInfo(path.join(REPORTS_DIR, id), 'target.txt');
  return {
    id,
    when: `${year}-${month}-${day}T${hour}:${minute}:00`,
    target: where ? { kind: where.kind ?? null, source: where.source ?? null, model: where.model || null, os: where.os || null, platform: where.platform ?? null } : null,
    env,
    package: info ? { version: info.version || null, id: (info.commit_full || info.commit || '').slice(0, 8) || (info.store ? 'Google Play' : '') } : null,
    kind,
    label: named ?? flow?.name ?? kind.normalize('NFC'),
    single: !named,
    area: areaName(kind) ? kind : null,
    result,
    status: statusOf(kind, result),
    // The app's crashes and the device going away, apart from failed steps
    // (crashes.json, scripts/lib/crashes.mjs).
    crashes: readCrashes(path.join(REPORTS_DIR, id)).length,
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

// Whether a test's folder (below) records a failed step.
const failedIn = dir => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'commands.json'), 'utf8')).some(entry => entry.metadata?.status === 'FAILED');
  } catch {
    return false;
  }
};

// The folder Maestro wrote for one test of a run: artifacts/<time>/<test>/,
// or artifacts/<language>/<time>/<test>/ in the language tour. A test that ran
// more than once in the run (REPEAT, or again after Maestro lost its driver)
// has a folder per run: status "fail" or "pass" picks the latest that failed
// or passed, else the latest.
const findTestDir = (runDir, kind, name, status = null) => {
  const artifacts = path.join(runDir, 'artifacts');
  const dirs = walkFiles(artifacts)
    .filter(file => file.endsWith(`${path.sep}commands.json`))
    .map(file => path.dirname(file));
  if (kind === 'language-tour') return dirs.find(dir => path.relative(artifacts, dir).split(path.sep)[0] === name) ?? null;
  // artifacts/<time>/<test>/: the latest run first.
  const runs = dirs.filter(dir => path.basename(dir).normalize('NFC') === name).sort().reverse();
  const wanted = status === 'fail' || status === 'pass' ? runs.find(dir => failedIn(dir) === (status === 'fail')) : null;
  return wanted ?? runs[0] ?? null;
};

const SUBFLOW_NAMES = {
  'open-welcome': 'Karşılama ekranını aç',
  'launch-clean': 'Uygulamayı temiz aç',
  'enter-as-guest': 'Misafir olarak giriş',
  'allow-notifications': 'Bildirim izni',
  'open-deeplink': 'Bağlantıyı aç',
  'open-sign-in': 'Giriş ekranını aç',
  'search-count': 'Arama sonucunu say',
  'sign-in': 'Test hesabıyla giriş',
  'dismiss-keyboard': 'Klavyeyi kapat',
  'dismiss-autofill-save': '"Giriş bilgileri kaydedilsin mi?" penceresini kapat',
  'dismiss-location-settings': 'Konum ayarı penceresini kapat',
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
      // The iOS simulator's clean launch (subflows/launch-clean.yaml) clears
      // the app's data through the run's helper, where Android's clearState does.
      const script = path.basename(body.sourceDescription ?? 'betik');
      steps.push({ ...base, text: script === 'clear-app-data.js' ? 'Uygulamanın verilerini sil' : `Test verisini hazırla (${script})` });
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
  const testDir = findTestDir(runDir, kind, name, 'fail');
  const read = testDir && readSteps(testDir);
  if (!read) return null;
  const ran = read.steps.filter(step => !step.group && !step.text.startsWith('Ekran görüntüsü') && ['COMPLETED', 'FAILED'].includes(step.status));
  const failedAt = ran.findIndex(step => step.status === 'FAILED');
  return {
    steps: (failedAt >= 0 ? ran.slice(0, failedAt + 1) : ran).map(step => ({ text: step.text, failed: step.status === 'FAILED' })),
    flow: read.flow,
  };
};

// The device's system log Maestro keeps for each test: the simulator's, or
// Android's logcat (compress_device_logs gzips the large ones).
const DEVICE_LOGS = ['device-simulator.log.gz', 'device-simulator.log', 'device-logcat.txt.gz', 'device-logcat.txt'];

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
  const file = DEVICE_LOGS.map(name => path.join(testDir, 'logs', name)).find(candidate => fs.existsSync(candidate));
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
  if (/device-logcat/.test(file)) {
    const activity = logcatActivity(text, stepAt);
    activityCache.set(key, activity);
    return activity;
  }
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

// Android's logcat (Maestro keeps it per test as device-logcat.txt): the app's
// own crashes, freezes and low-memory kills (scripts/lib/crashes.mjs, which
// leaves out other apps and the test's clean starts). A release build logs no
// network calls, so there is no network list on Android (network: false tells
// the page so).
const logcatTime = line => {
  const m = line.match(/^(\d\d)-(\d\d) (\d\d:\d\d:\d\d)\.(\d{3})/);
  if (!m) return null;
  return Date.parse(`${new Date().getFullYear()}-${m[1]}-${m[2]}T${m[3]}.${m[4]}`);
};
const logcatActivity = (text, stepAt) => {
  const crashes = androidEvents(text, platformInfo(ROOT, 'android').appId).map(event => {
    const time = logcatTime(event.log[0]);
    return { time, step: stepAt(time), text: `${CRASH_LABELS[event.kind]}: ${event.title}`.slice(0, 300) };
  });
  return { total: 0, statuses: {}, failures: [], crashes: crashes.slice(0, 20), network: false };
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
  const test = parseTests(summary).find(item => item.name === name) ?? { name, status: 'none' };
  const testDir = findTestDir(runDir, run.kind, name, test.status);
  if (!testDir) throw new HttpError(404, 'Bu testin kayıtları bulunamadı.');
  const read = readSteps(testDir) ?? { steps: [], flow: null };
  const flow = flows.find(item => item.name.normalize('NFC') === name) ??
    flows.find(item => path.basename(item.file).replace(/\.ya?ml$/, '') === read.flow);
  const logs = ['maestro.log', 'device-xctest.log', ...DEVICE_LOGS]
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
    crashes: readCrashes(dir).map(crash => ({ ...crash, url: reportUrl(path.join(dir, crash.file)) })),
    // The flows run again after Maestro lost its driver, with their new results.
    reruns: reruns(readText(path.join(dir, 'maestro.log')) ?? ''),
    // The iOS simulator's own services that crashed during the run: a note, not the app.
    systemCrashes: readSystemCrashes(dir).map(note => ({ ...note, url: reportUrl(path.join(dir, note.file)) })),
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
const CASE_ID = /^TC-[A-Z]+-\d+$/;
// The cases of a case file (scripts/lib/cases.mjs reads their "Otomasyon:" and "Sürüm:" lines).
const manualCases = md => {
  const fallback = fileLabel(md);
  return caseSections(md).map(part => ({
    id: part.match(/^### (TC-[A-Z]+-\d+)/)?.[1] ?? null,
    title: part.match(/^### TC-[A-Z]+-\d+\s*·\s*(.*)$/m)?.[1]?.trim() ?? '',
    priority: part.match(/\*\*Öncelik:\*\*\s*(P\d)/)?.[1] ?? null,
    roles: caseRoles(part.match(/\*\*Rol:\*\*([^·\n]*)/)?.[1] ?? ''),
    automation: automationOf(part.match(/\*\*Otomasyon:\*\*(.*)/)?.[1] ?? ''),
    since: sectionLabel(part, fallback),
  }));
};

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
    const md = readText(path.join(CASES_DIR, area.cases)) ?? '';
    const section = caseSections(md).find(part => part.startsWith(`### ${id} `));
    if (!section) continue;
    const summary = manualCases(md).find(item => item.id === id);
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

// ── Claude Code ──────────────────────────────────────────────────────────
// "Claude ile otomatikleştir" runs /automate-case in Claude Code without the
// chat (scripts/automate.sh through scripts/claude.sh). Claude Code has its own
// sign-in there, apart from the desktop app's; the page says when it is missing.
// "auth status" prints its JSON and exits 1 when signed out.
const CLAUDE_STATUS = [path.join(ROOT, 'scripts', 'claude.sh'), 'auth', 'status'];
let claudeValue = { found: null, loggedIn: false };
const loggedIn = stdout => {
  try {
    return Boolean(JSON.parse(String(stdout)).loggedIn);
  } catch {
    return false;
  }
};
let claudeCheckedAt = 0;
const pollClaude = () => {
  claudeCheckedAt = Date.now();
  execFile('/bin/bash', CLAUDE_STATUS, { cwd: ROOT, env: CHILD_ENV, timeout: 20000 }, (error, stdout) => {
    claudeValue = { found: error?.code !== 127, loggedIn: loggedIn(stdout) };
  });
};
pollClaude();
// Every 30 s while signed out, so the button turns on soon after the tester
// signs in; every 5 minutes after that.
setInterval(() => {
  if (!claudeValue.loggedIn || Date.now() - claudeCheckedAt > 5 * 60 * 1000) pollClaude();
}, 30 * 1000).unref();

// Checked again right before a start: the tester may have just signed in.
const requireClaude = () => {
  let stdout = '';
  try {
    stdout = execFileSync('/bin/bash', CLAUDE_STATUS, { cwd: ROOT, env: CHILD_ENV, timeout: 20000, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (error) {
    if (error.status === 127) {
      claudeValue = { found: false, loggedIn: false };
      throw new HttpError(409, "Claude Code bulunamadı: Claude uygulamasında Code sekmesini bir kez aç ya da .env'e CLAUDE_BIN yaz.");
    }
    stdout = error.stdout ?? '';
  }
  claudeValue = { found: true, loggedIn: loggedIn(stdout) };
  if (!claudeValue.loggedIn) {
    throw new HttpError(409, "Claude Code'da oturum açık değil: Terminal'de bir kez scripts/claude.sh auth login çalıştır, tarayıcıda Claude hesabınla gir.");
  }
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

// The page's own files as they are on disk now: an open page that loaded older
// ones reloads itself (app.js), so a dashboard update needs no ⌘R.
const assetsVersion = () =>
  ['index.html', 'app.js', 'style.css']
    .map(file => {
      try {
        return fs.statSync(path.join(PUBLIC_DIR, file)).mtimeMs;
      } catch {
        return 0;
      }
    })
    .join('-');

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
      packageCommand(route.endsWith('use') ? 'use' : 'remove', String(body.env ?? ''), String(body.id ?? ''), platformKey(body.platform));
      return sendJson(res, 200, { packages: listPackages() });
    }
    if (route === '/api/accounts/save') return sendJson(res, 200, changeAccounts(() => saveAccount(ACCOUNTS_FILE, body ?? {})));
    if (route === '/api/accounts/remove') return sendJson(res, 200, changeAccounts(() => removeAccount(ACCOUNTS_FILE, String(body?.id ?? ''))));
    if (route === '/api/accounts/default') return sendJson(res, 200, changeAccounts(() => makeDefault(ACCOUNTS_FILE, String(body?.id ?? ''))));
    if (route === '/api/packages/from-phone') {
      copyFromPhone();
      return sendJson(res, 200, { store: storeValue });
    }
    if (route === '/api/store/refresh') {
      pollStore();
      return sendJson(res, 200, { store: storeValue });
    }
    if (route === '/api/store/play/download') {
      const versionCode = Number(body.versionCode);
      if (!Number.isInteger(versionCode) || versionCode <= 0) throw new HttpError(400, 'Geçersiz sürüm.');
      downloadPlayBuild(versionCode);
      return sendJson(res, 200, { store: storeValue });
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
      // The other platform's packages in use (the run form installs them there).
      otherBuilds: Object.fromEntries(
        Object.keys(LIBRARIES)
          .filter(key => key !== PLATFORM.key)
          .map(key => [key, { test: buildInfo('test', key), prod: buildInfo('prod', key) }]),
      ),
      device: deviceState(),
      phone: phoneState(),
      devices: devicesState(),
      plan: activePlan(),
      accounts: savedAccounts(),
      store: storeValue,
      // Claude automating written cases, from the chat or from here.
      automation: automationView(ROOT),
      claude: claudeValue,
      assets: assetsVersion(),
    });
  }
  if (route === '/api/packages') return sendJson(res, 200, { packages: listPackages() });
  if (route === '/api/accounts') return sendJson(res, 200, accountsView());
  // A document of the project for the Rehber page: a Markdown file under docs/ only.
  if (route === '/api/doc') {
    const wanted = String(url.searchParams.get('path') ?? '');
    const parts = wanted.split('/');
    if (!/^docs(\/[A-Za-z0-9._-]+)+\.md$/.test(wanted) || parts.some(part => part === '.' || part === '..')) throw new HttpError(400, 'Geçersiz belge.');
    const markdown = readText(path.join(ROOT, ...parts));
    if (markdown === null) throw new HttpError(404, 'Belge bulunamadı.');
    return sendJson(res, 200, { path: wanted, markdown });
  }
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
