#!/usr/bin/env node
// Maps the changes in mf-mobile between two commits to the app's areas (the
// table in docs/areas.md), the shared code they touch and a suggested size of
// the change, with the test plan that goes with it. scripts/prepare-package.sh
// stores the result for the dashboard's "Paket" box; the release-report skill
// starts from the same mapping.
//
// Usage: node scripts/affected-areas.mjs <old-commit> <new-commit> [--json]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { appRepoOf } from './lib/platform.mjs';
import { projectOf } from './lib/projects.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The project in use (PROJECT): its source repo, its area table (areasDoc) and
// the folder its screen paths are relative to (codeRoot). MediFinder has both;
// a project without an area table cannot be mapped yet.
const PROJECT = projectOf(ROOT);
if (!PROJECT.areasDoc) {
  console.error(`${PROJECT.name} için alan-kod tablosu yok (project.json: areasDoc): değişiklikler alanlara çevrilemiyor, kod farkını doğrudan oku.`);
  process.exit(1);
}
const CODE_ROOT = PROJECT.codeRoot ?? '';
const APP_REPO = appRepoOf(ROOT, PROJECT);
const git = (...args) => execFileSync('git', ['-C', APP_REPO, ...args], { encoding: 'utf8', maxBuffer: 256 << 20 }).trim();

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const [oldRef, newRef] = args.filter(arg => arg !== '--json');
if (!oldRef || !newRef) {
  console.error('Usage: node scripts/affected-areas.mjs <old-commit> <new-commit> [--json]');
  process.exit(1);
}
const resolve = ref => {
  try {
    return git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
  } catch {
    console.error(`Unknown commit in ${APP_REPO}: ${ref}`);
    process.exit(1);
  }
};
const oldCommit = resolve(oldRef);
const newCommit = resolve(newRef);

// The area table: | name | `folder` | `cases.md` | code paths |. A code path is
// relative to src/app/screens/ unless it starts with src/.
const readAreas = () => {
  const md = fs.readFileSync(path.join(ROOT, ...PROJECT.areasDoc.split('/')), 'utf8');
  const areas = [];
  for (const line of md.split('\n')) {
    const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
    const key = cells[1]?.match(/^`([a-z0-9-]+)`$/)?.[1];
    if (cells.length < 4 || !key) continue;
    areas.push({
      key,
      name: cells[0],
      cases: cells[2].match(/`([^`]+\.md)`/)?.[1] ?? null,
      paths: [...cells[3].matchAll(/`([^`]+)`/g)].map(([, p]) => (p.startsWith('src/') ? p : `${CODE_ROOT}${p}`)),
    });
  }
  return areas;
};

// Changed code outside every area, from the most to the least specific.
const SHARED = [
  { key: 'navigation', name: 'Gezinme', match: p => p.startsWith('src/app/navigation/') },
  { key: 'components', name: 'Ortak bileşenler', match: p => /^src\/(components|app\/screens\/(common|modals))\//.test(p) },
  { key: 'data', name: 'API ve veri katmanı', match: p => /^src\/(services|store|app\/realtime)\//.test(p) },
  { key: 'assets', name: 'Görseller ve tema', match: p => /^src\/(assets|theme|styles)\//.test(p) },
  { key: 'code', name: 'Yardımcı kod', match: p => p.startsWith('src/') },
  {
    key: 'native',
    name: 'iOS, Android ve uygulama ayarları',
    match: p => /^(ios|android|patches)\//.test(p) || /^(app\.json|app\.config\.[jt]s|eas\.json|babel\.config\.js|metro\.config\.js|index\.[jt]s)$/.test(p),
  },
  { key: 'dependencies', name: 'Bağımlılıklar', match: p => /^(package\.json|yarn\.lock|\.yarnrc\.yml)$/.test(p) },
];
// Not part of what users run: the developers' own tests, notes and tooling.
const isNoise = p =>
  /(^|\/)__tests__\//.test(p) || /\.(test|spec)\.[jt]sx?$/.test(p) || /\.md$/.test(p) || /^(docs|scripts|\.github|\.husky|\.vscode)\//.test(p);

const PLANS = {
  none: 'Uygulama kodu değişmemiş: smoke yeter.',
  small: 'Etkilenen alanların otomatik testleri; elle o alanların P0 ve P1 senaryoları.',
  medium: 'Etkilenen alanlar, sonra Regresyon; elle bütün P0 senaryoları ve etkilenen alanların P1 senaryoları.',
  large: 'Hepsi (bütün otomatik testler); elle bütün P0 ve P1 senaryoları.',
};
const LEVEL_NAMES = { none: 'Değişiklik yok', small: 'Küçük', medium: 'Orta', large: 'Büyük' };

const areas = readAreas();
const areaOf = file => {
  let best = null;
  for (const area of areas) {
    for (const prefix of area.paths) {
      const hit = prefix.endsWith('/') ? file.startsWith(prefix) : file === prefix;
      if (hit && (!best || prefix.length > best.prefix.length)) best = { area, prefix };
    }
  }
  return best?.area ?? null;
};

const files = oldCommit === newCommit ? [] : git('diff', '--name-only', '-M', oldCommit, newCommit).split('\n').filter(Boolean);
const added =
  oldCommit === newCommit
    ? []
    : git('diff', '--name-only', '--diff-filter=A', oldCommit, newCommit, '--', CODE_ROOT.replace(/\/$/, '') || '.')
        .split('\n')
        .filter(file => /\.tsx$/.test(file) && !isNoise(file));

const byArea = new Map();
const byShared = new Map();
let other = 0;
const add = (map, key, file) => {
  const entry = map.get(key) ?? { files: 0, samples: [] };
  entry.files += 1;
  if (entry.samples.length < 5) entry.samples.push(file);
  map.set(key, entry);
};
for (const file of files) {
  if (isNoise(file)) {
    other += 1;
    continue;
  }
  const area = areaOf(file);
  if (area) {
    add(byArea, area.key, file);
    continue;
  }
  const shared = SHARED.find(group => group.match(file));
  if (shared) add(byShared, shared.key, file);
  else other += 1;
}

const touched = areas.filter(area => byArea.has(area.key)).map(area => ({ key: area.key, name: area.name, cases: area.cases, ...byArea.get(area.key) }));
touched.sort((a, b) => b.files - a.files);
const shared = SHARED.filter(group => byShared.has(group.key)).map(group => ({ key: group.key, name: group.name, ...byShared.get(group.key) }));
const has = key => byShared.has(key);

// The suggested size; the release report confirms or changes it.
let level = 'small';
let reasons = [];
if (!touched.length && !shared.length) {
  level = 'none';
  reasons = [files.length ? 'yalnızca testler, notlar ve araçlar değişti' : 'aynı commit'];
} else {
  const large = [];
  if (has('dependencies')) large.push('bağımlılıklar değişti');
  if (has('native')) large.push('iOS/Android ayarları değişti');
  if (has('navigation')) large.push('gezinme değişti');
  if (touched.length >= 5) large.push(`${touched.length} alan değişti`);
  const medium = [];
  if (has('components') || has('data') || has('code')) medium.push('ortak kod değişti');
  // Flows find elements by their Turkish text, so changed texts can break any of them.
  if (files.includes('src/i18n/tr.json')) medium.push('Türkçe metinler değişti');
  if (touched.length >= 3) medium.push(`${touched.length} alan değişti`);
  if (large.length) [level, reasons] = ['large', large];
  else if (medium.length) [level, reasons] = ['medium', medium];
  else reasons = [`${touched.length} alan değişti`];
}

// The version as TestFlight and the App Store show it, "1.6.5 (19)": the app
// target's MARKETING_VERSION (a helper target stays at 1.0) and the build number
// the app's own build script bumps, both in the Xcode project.
const versionAt = commit => {
  let pbxproj;
  try {
    pbxproj = git('show', `${commit}:ios/MediFinder.xcodeproj/project.pbxproj`);
  } catch {
    return null;
  }
  const versions = [...pbxproj.matchAll(/\bMARKETING_VERSION = ([^;]+);/g)].map(([, value]) => value.trim());
  const version = versions.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))[0];
  const build = pbxproj.match(/\bMEDIFINDER_BUILD_NUMBER = (\d+);/)?.[1];
  if (!version) return null;
  return build ? `${version} (${build})` : version;
};

const describe = commit => {
  const [date, subject] = git('log', '-1', '--date=format:%Y-%m-%d %H:%M', '--format=%ad%x09%s', commit).split('\t');
  return { commit: commit.slice(0, 8), full: commit, version: versionAt(commit), date, subject };
};
let ancestor = true;
try {
  git('merge-base', '--is-ancestor', oldCommit, newCommit);
} catch {
  ancestor = false;
}

const result = {
  previous: describe(oldCommit),
  commit: describe(newCommit),
  ancestor,
  commits: oldCommit === newCommit ? 0 : Number(git('rev-list', '--count', '--no-merges', `${oldCommit}..${newCommit}`)),
  files: files.length,
  areas: touched,
  shared,
  other,
  added: added.slice(0, 20),
  size: { level, name: LEVEL_NAMES[level], reasons, plan: PLANS[level] },
};

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const list = items => items.map(item => `${item.name} (${item.files} dosya)`).join(', ') || '—';
  const side = item => `${item.version ? `${item.version} ` : ''}${item.commit}`;
  console.log(`Değişiklik: ${side(result.previous)} → ${side(result.commit)} (${result.commits} commit, ${result.files} dosya)`);
  if (!ancestor) console.log('Dikkat: önceki commit yenisinin geçmişinde yok; liste yalnızca iki kodun farkı.');
  console.log(`Etkilenen alanlar: ${list(touched)}`);
  console.log(`Ortak kod: ${list(shared)}`);
  if (added.length) console.log(`Yeni ekran dosyaları: ${added.length}`);
  console.log(`Büyüklük: ${LEVEL_NAMES[level]} (${reasons.join(', ')})`);
  console.log(`Öneri: ${PLANS[level]}`);
}
