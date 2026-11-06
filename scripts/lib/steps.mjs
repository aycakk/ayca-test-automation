// A test's steps in Turkish from the folder Maestro writes for it, for the
// dashboard's test window (dashboard/server.mjs) and the run's report page
// (scripts/lib/report-html.mjs). Maestro keeps each test in
// artifacts/<time>/<test>/ (commands.json, takeScreenshot/, screenshots/),
// the language tour in artifacts/<language>/<time>/<test>/.
import fs from 'node:fs';
import path from 'node:path';

export const walkFiles = (dir, depth = 6) => {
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
export const describeCommand = command => {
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
export const failedIn = dir => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, 'commands.json'), 'utf8')).some(entry => entry.metadata?.status === 'FAILED');
  } catch {
    return false;
  }
};

// Every folder Maestro wrote for one test of a run, oldest first: a test that
// ran more than once in the run (REPEAT, or again after Maestro lost its
// driver) has a folder per run. Maestro writes the test names in decomposed
// Unicode (NFD) and the summary in NFC, so names are compared in NFC.
export const testDirs = (runDir, kind, name) => {
  const artifacts = path.join(runDir, 'artifacts');
  const dirs = walkFiles(artifacts)
    .filter(file => file.endsWith(`${path.sep}commands.json`))
    .map(file => path.dirname(file));
  if (kind === 'language-tour') return dirs.filter(dir => path.relative(artifacts, dir).split(path.sep)[0] === name).sort();
  return dirs.filter(dir => path.basename(dir).normalize('NFC') === name).sort();
};

// The folder of one test of a run: status "fail" or "pass" picks the latest
// that failed or passed, else the latest; the language tour has one per language.
export const findTestDir = (runDir, kind, name, status = null) => {
  const dirs = testDirs(runDir, kind, name);
  if (kind === 'language-tour') return dirs[0] ?? null;
  const runs = dirs.reverse();
  const wanted = status === 'fail' || status === 'pass' ? runs.find(dir => failedIn(dir) === (status === 'fail')) : null;
  return wanted ?? runs[0] ?? null;
};

export const SUBFLOW_NAMES = {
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
// it, and the failed step carries the moment of failure. imageUrl turns a
// screenshot's file into the address the page shows it at.
export const readSteps = (testDir, imageUrl) => {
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
      steps.push({ ...base, text: `Ekran görüntüsü: ${body.path}`, image: fs.existsSync(file) ? { url: imageUrl(file), caption: body.path } : null });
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
      if (shot) step.image = { url: imageUrl(path.join(testDir, 'screenshots', shot)), caption: 'Hata anı' };
    }
    steps.push(step);
  }
  return { steps, flow };
};
