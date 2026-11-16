// The run's report page, report.html, in Turkish for anyone who opens it from
// the run's folder or from the dashboard: the result, the device and the
// package, then each test with its screenshots and its steps in words (the
// dashboard's own words, scripts/lib/steps.mjs). Maestro's page, in English
// and listing every internal command without a screenshot, stays next to it
// as maestro-report*.html for the technical detail. Screenshots are linked
// from the run's folder, so the page goes together with its folder.
//
// Usage: node scripts/lib/report-html.mjs <run-dir>…   writes each <run-dir>/report.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCrashes } from './crashes.mjs';
import { parseTests, readStatus } from './plans.mjs';
import { reruns } from './rerun.mjs';
import { KIND_LABELS, RUN_ID, statusOf, summaryResult } from './runs.mjs';
import { areaNames, projectOf } from './projects.mjs';
import { failedIn, readSteps, testDirs } from './steps.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
// The language tour's tests are the app's languages (scripts/language-tour.sh).
const LANGUAGE_NAMES = {
  ar: 'Arapça', de: 'Almanca', en: 'İngilizce', es: 'İspanyolca', fr: 'Fransızca', hi: 'Hintçe', it: 'İtalyanca', ja: 'Japonca',
  ko: 'Korece', pl: 'Lehçe', pt: 'Portekizce', ro: 'Romence', ru: 'Rusça', sr: 'Sırpça', tr: 'Türkçe', zh: 'Çince',
};
// summary.md rows the page shows in its own way.
const OWN_ROWS = new Set(['Sonuç', 'Rapor', 'Test grubu', 'Ekran görüntüleri']);
const STEP_ICONS = { COMPLETED: ['ok', '✓'], FAILED: ['fail', '✗'], WARNED: ['warn', '!'] };

const escape = text =>
  String(text ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const readText = file => {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return null;
  }
};

// key=value lines: target.txt, where the run ran.
const readInfo = file =>
  Object.fromEntries((readText(file) ?? '').split('\n').flatMap(line => {
    const m = line.match(/^([a-z_]+)=(.*)$/);
    return m ? [[m[1], m[2]]] : [];
  }));

// A file of the run as an address relative to report.html.
const relativeUrl = (runDir, file) => path.relative(runDir, file).split(path.sep).map(encodeURIComponent).join('/');

// "1m 3s" (summary.md) → "1 dk 3 sn".
const turkishDuration = text => String(text ?? '').replace(/(\d+)h\b/g, '$1 sa').replace(/(\d+)m\b/g, '$1 dk').replace(/(\d+)s\b/g, '$1 sn');

const formatMs = ms => {
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return ms < 10000 ? `${(ms / 1000).toFixed(1).replace('.', ',')} sn` : `${seconds} sn`;
  return `${Math.floor(seconds / 60)} dk ${seconds % 60} sn`;
};

// The rows of summary.md's first table ("| Ortam | test (…) |") as text.
const summaryRows = md => {
  const rows = [];
  for (const line of (md ?? '').split('\n')) {
    const m = line.match(/^\| ([^|]+?) \| (.+) \|$/);
    if (m && !/^-+$/.test(m[1])) rows.push([m[1].trim(), m[2].replace(/\*\*|`/g, '')]);
    else if (rows.length && !line.startsWith('|')) break;
  }
  return rows;
};

const deviceText = (target, kind) => {
  if (target.model) {
    if (target.kind === 'physical') return `${target.model}${target.os ? `, ${target.os}` : ''} (fiziksel cihaz)`;
    return `${target.platform === 'android' ? 'Android emülatörü' : 'iOS simülatörü'} "${target.model}"${target.os ? `, ${target.os}` : ''}`;
  }
  // The language tour runs on the iOS test simulator and writes no target.txt.
  return kind === 'language-tour' ? `iOS simülatörü "${projectOf(ROOT).platforms.ios?.simulator ?? ''}"` : null;
};

const runTitle = (kind, tests) => {
  if (KIND_LABELS[kind]) return KIND_LABELS[kind];
  const areas = kind.split(',');
  const areaName = areaNames(projectOf(ROOT));
  if (areas.every(key => areaName[key])) return areas.length === 1 ? areaName[kind] : `Alanlar: ${areas.map(key => areaName[key]).join(', ')}`;
  const plan = kind.match(/^plan-([0-9a-f]{8}-[0-9a-f]{8})$/)?.[1];
  const status = plan ? readStatus(ROOT, plan) : null;
  if (status) return `Test planı: ${status.base.version ?? status.base.id} → ${status.target.version ?? status.target.id}`;
  // A run of one flow is named after its file; its test has the readable name.
  const names = [...new Set(tests.map(test => test.name))];
  return names.length === 1 ? names[0] : kind.normalize('NFC');
};

// One entry per test in the summary's order (failures first), each with every
// folder Maestro wrote for it: a repeated test (REPEAT) or one run again after
// a lost driver has several. A test failed when any of its repetitions failed.
const testsOf = (runDir, kind, md) => {
  const tests = [];
  const byName = new Map();
  for (const test of parseTests(md ?? '')) {
    let entry = byName.get(test.name);
    if (!entry) {
      entry = { name: test.name, status: test.status, reason: test.reason ?? null, durations: [] };
      byName.set(test.name, entry);
      tests.push(entry);
    }
    if (test.status === 'fail' && entry.status !== 'fail') Object.assign(entry, { status: 'fail', reason: test.reason ?? null });
    if (test.duration) entry.durations.push(turkishDuration(test.duration));
  }
  for (const entry of tests) entry.dirs = testDirs(runDir, kind, entry.name);
  return tests;
};

const testLabel = (kind, name) => (kind === 'language-tour' && LANGUAGE_NAMES[name] ? `${LANGUAGE_NAMES[name]} (${name})` : name);

const pill = (kind, status) => {
  if (kind === 'known-bug') return status === 'fail' ? '<span class="pill warn">Hata hâlâ var</span>' : '<span class="pill info">Düzelmiş görünüyor</span>';
  return status === 'fail' ? '<span class="pill fail">Kaldı</span>' : '<span class="pill pass">Geçti</span>';
};

const figure = (image, failure = false) =>
  `<figure class="shot${failure ? ' failure' : ''}"><a href="${escape(image.url)}" target="_blank" rel="noopener">` +
  `<img src="${escape(image.url)}" alt="${escape(image.caption)}" loading="lazy"></a><figcaption>${escape(image.caption)}</figcaption></figure>`;

const stepItem = step => {
  if (step.group) return `<li class="group" style="--depth:${step.depth}">${escape(step.text)}</li>`;
  const [state, icon] = STEP_ICONS[step.status] ?? ['muted', '•'];
  const note = step.status === 'WARNED' || (step.optional && step.status === 'FAILED') ? ' <span class="muted">(isteğe bağlı)</span>' : '';
  const time = step.ms >= 1000 ? `<span class="ms">${formatMs(step.ms)}</span>` : '';
  const image = step.status === 'FAILED' && step.image ? `<div class="shots">${figure(step.image, true)}</div>` : '';
  return `<li class="step ${state}" style="--depth:${step.depth}"><span class="icon">${icon}</span><span class="text">${escape(step.text)}${note}</span>${time}${image}</li>`;
};

// One run of a test: its screenshots in order, then its steps (open when it
// is the test's first failed run).
const attemptHtml = (runDir, dir, title, open) => {
  const read = readSteps(dir, file => relativeUrl(runDir, file));
  const failed = failedIn(dir);
  if (!read) return `<section class="attempt">${title ? `<h4>${title}</h4>` : ''}<p class="muted">Bu koşunun adım kaydı yok.</p></section>`;
  const images = read.steps.filter(step => step.image).map(step => figure(step.image, step.status === 'FAILED'));
  const count = read.steps.filter(step => !step.group).length;
  // Durations come from the summary (the test's header); the steps' own times
  // leave Maestro's setup out and would disagree with it.
  const heading = title ? `<h4>${title} <span class="pill ${failed ? 'fail' : 'pass'} small">${failed ? 'Kaldı' : 'Geçti'}</span></h4>` : '';
  return `<section class="attempt">${heading}` +
    (images.length ? `<div class="shots">${images.join('')}</div>` : '<p class="muted">Bu testte ekran görüntüsü alınmadı.</p>') +
    `<details${open ? ' open' : ''}><summary>Adımlar (${count})</summary><ol class="steps">${read.steps.map(stepItem).join('')}</ol></details></section>`;
};

const testHtml = (runDir, kind, test, index, repeated, iphone) => {
  const reasonTitle = test.status === 'fail' ? 'Neden' : 'Not';
  const firstFailed = test.dirs.find(failedIn);
  const attempts = test.dirs.length
    ? test.dirs.map((dir, i) => attemptHtml(runDir, dir, test.dirs.length > 1 ? `${i + 1}. ${repeated ? 'tekrar' : 'koşu'}` : '', dir === firstFailed)).join('')
    : `<p class="muted">${iphone ? "Adımlar ve ekran görüntüleri iPhone'un kendi raporunda (aşağıdaki bağlantılar)." : 'Bu testin kayıtları bulunamadı.'}</p>`;
  return `<article class="test ${test.status}" id="test-${index}">` +
    `<header>${pill(kind, test.status)}<h3>${escape(testLabel(kind, test.name))}</h3><span class="muted">${escape(test.durations.join(' · '))}</span></header>` +
    (test.reason ? `<p class="reason ${test.status}"><b>${reasonTitle}:</b> ${escape(test.reason)}</p>` : '') +
    `${attempts}</article>`;
};

// Maestro's own pages and logs: maestro-report.html, -NN for each repetition
// or each flow on a phone, -yeniden for the flows run again; on the iPhone
// maestro-runner's page per repetition.
const technicalLinks = (runDir, repeated) => {
  let names = [];
  try {
    names = fs.readdirSync(runDir);
  } catch {}
  const pages = names
    .map(name => ({ name, m: name.match(/^maestro-report(?:-(\d+))?(-yeniden)?\.html$/) }))
    .filter(page => page.m)
    .sort((a, b) => Number(a.m[1] ?? 0) - Number(b.m[1] ?? 0) || Number(Boolean(a.m[2])) - Number(Boolean(b.m[2])))
    .map(({ name, m }) => {
      const which = m[1] ? `, ${Number(m[1])}. ${repeated ? 'tekrar' : 'koşu'}` : '';
      return [name, `Maestro'nun teknik raporu${which}${m[2] ? ': test sürücüsü koptuktan sonra yeniden koşulanlar' : ''}`];
    });
  for (const name of names.filter(name => /^iphone-\d+$/.test(name)).sort()) {
    if (fs.existsSync(path.join(runDir, name, 'report.html'))) pages.push([`${name}/report.html`, `iPhone raporu, ${Number(name.slice(7))}. tekrar`]);
  }
  for (const [file, label] of [['maestro.log', "Koşunun kaydı (maestro.log)"], ['summary.md', 'Özet (summary.md)']]) {
    if (names.includes(file)) pages.push([file, label]);
  }
  return pages;
};

const STYLE = `
:root { color-scheme: light dark; --bg: #f4f5f7; --card: #fff; --text: #1d2330; --muted: #69707d; --line: #e2e5ea;
  --pass: #1f8a4c; --pass-bg: #e6f4ec; --fail: #c4302b; --fail-bg: #fbe9e8; --warn: #a86300; --warn-bg: #fdf1dc;
  --info: #2f5fb3; --info-bg: #e7eefb; --none: #69707d; --none-bg: #eceef1; }
@media (prefers-color-scheme: dark) {
  :root { --bg: #15181d; --card: #1e2229; --text: #e6e8eb; --muted: #9aa1ac; --line: #303641;
    --pass: #4cc584; --pass-bg: #173326; --fail: #ff7a72; --fail-bg: #3a1e1d; --warn: #f0b04a; --warn-bg: #3a2c12;
    --info: #7fa7f0; --info-bg: #1c2a44; --none: #9aa1ac; --none-bg: #262b33; }
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
main { max-width: 1120px; margin: 0 auto; padding: 24px 16px 48px; }
a { color: var(--info); }
.muted { color: var(--muted); font-weight: normal; }
.top .brand { color: var(--muted); font-size: 13px; font-weight: 600; }
.top h1 { margin: 4px 0 2px; font-size: 26px; }
.verdict { margin: 18px 0; padding: 16px 20px; border-radius: 12px; font-size: 22px; font-weight: 650; }
.verdict.pass { background: var(--pass-bg); color: var(--pass); } .verdict.fail { background: var(--fail-bg); color: var(--fail); }
.verdict.warn { background: var(--warn-bg); color: var(--warn); } .verdict.info { background: var(--info-bg); color: var(--info); }
.verdict.none { background: var(--none-bg); color: var(--none); }
.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px; margin: 0 0 22px; }
.facts div { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; }
.facts dt { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
.facts dd { margin: 2px 0 0; }
h2 { font-size: 18px; margin: 28px 0 10px; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; }
table { width: 100%; border-collapse: collapse; }
th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
th { color: var(--muted); font-size: 12px; text-transform: uppercase; letter-spacing: .04em; font-weight: 600; }
tr:last-child td { border-bottom: 0; }
.pill { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 13px; font-weight: 600; white-space: nowrap; }
.pill.small { font-size: 12px; padding: 1px 8px; }
.pill.pass { background: var(--pass-bg); color: var(--pass); } .pill.fail { background: var(--fail-bg); color: var(--fail); }
.pill.warn { background: var(--warn-bg); color: var(--warn); } .pill.info { background: var(--info-bg); color: var(--info); }
.test { background: var(--card); border: 1px solid var(--line); border-left: 5px solid var(--pass); border-radius: 12px; padding: 16px 18px; margin: 14px 0; }
.test.fail { border-left-color: var(--fail); }
.test > header { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.test h3 { margin: 0; font-size: 17px; flex: 1 1 320px; }
.reason { margin: 10px 0 0; padding: 8px 12px; border-radius: 8px; background: var(--none-bg); }
.reason.fail { background: var(--fail-bg); }
.attempt { margin-top: 14px; }
.attempt h4 { margin: 0 0 8px; font-size: 14px; }
.shots { display: flex; flex-wrap: wrap; gap: 12px; margin: 8px 0; }
.shot { margin: 0; width: 160px; }
.shot img { display: block; width: 100%; height: auto; aspect-ratio: 9 / 19.5; object-fit: contain; border-radius: 10px; border: 1px solid var(--line); background: var(--bg); }
.shot.failure img { border: 2px solid var(--fail); }
.shot figcaption { font-size: 12px; color: var(--muted); margin-top: 4px; overflow-wrap: anywhere; }
.shot.failure figcaption { color: var(--fail); font-weight: 600; }
details { margin-top: 8px; }
summary { cursor: pointer; color: var(--muted); font-weight: 600; }
.steps { list-style: none; margin: 8px 0 0; padding: 0; }
.steps li { padding: 3px 0 3px calc(var(--depth, 0) * 18px); }
.steps .group { font-weight: 650; margin-top: 6px; }
.step { display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline; }
.step .icon { width: 1.2em; text-align: center; font-weight: 700; }
.step .text { flex: 1 1 260px; overflow-wrap: anywhere; }
.step .ms { color: var(--muted); font-size: 12px; }
.step .shots { flex-basis: 100%; margin-left: 1.8em; }
.step.ok .icon { color: var(--pass); } .step.fail { color: var(--fail); font-weight: 600; } .step.warn .icon { color: var(--warn); }
.step.muted .icon { color: var(--muted); }
.links li { margin: 4px 0; }
footer { margin-top: 32px; color: var(--muted); font-size: 13px; }
@media (max-width: 600px) { .shot { width: calc(50% - 6px); } .top h1 { font-size: 22px; } th.dur, td.dur { display: none; } }
`;

export const buildReport = runDir => {
  const id = path.basename(path.resolve(runDir));
  const [, year, month, day, hour, minute, rest] = id.match(RUN_ID) ?? [null, '', '1', '', '', '', id];
  const envMatch = rest.match(/^(test|prod)-(.+)$/);
  const kind = envMatch ? envMatch[2] : rest;
  const md = readText(path.join(runDir, 'summary.md'));
  const rows = summaryRows(md);
  const repeated = rows.some(([key]) => key === 'Tekrar');
  const iphone = fs.existsSync(path.join(runDir, 'iphone-01'));
  const tests = testsOf(runDir, kind, md);
  const result = summaryResult(md ?? '');
  const title = runTitle(kind, tests);
  const when = year ? `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}, ${hour}:${minute}` : '';
  const device = deviceText(readInfo(path.join(runDir, 'target.txt')), kind);
  const facts = [...(device ? [['Cihaz', device]] : []), ...rows.filter(([key]) => !OWN_ROWS.has(key))];
  const crashes = readCrashes(runDir);
  const again = reruns(readText(path.join(runDir, 'maestro.log')) ?? '');
  const links = technicalLinks(runDir, repeated);

  // No empty columns: the language tour's summary has no durations, and a run
  // where every test passed has no reasons.
  const timed = tests.some(test => test.durations.length);
  const noted = tests.some(test => test.reason);
  const testRows = tests
    .map((test, i) => `<tr><td>${pill(kind, test.status)}</td><td><a href="#test-${i + 1}">${escape(testLabel(kind, test.name))}</a></td>` +
      `${timed ? `<td class="muted dur">${escape(test.durations.join(' · '))}</td>` : ''}${noted ? `<td>${escape(test.reason ?? '')}</td>` : ''}</tr>`)
    .join('');
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(`${title} · ${when}`)}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<header class="top"><div class="brand">MediFinder · Test raporu</div><h1>${escape(title)}</h1><div class="muted">${escape(when)}</div></header>
<div class="verdict ${statusOf(kind, result)}">${escape(result ? turkishDuration(result) : 'Özet yok: koşu sonuna ulaşmadı')}</div>
${facts.length ? `<dl class="facts">${facts.map(([key, value]) => `<div><dt>${escape(key)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>` : ''}
${tests.length ? `<h2>Testler</h2><div class="card"><table><thead><tr><th>Sonuç</th><th>Test</th>${timed ? '<th class="dur">Süre</th>' : ''}${noted ? '<th>Neden / not</th>' : ''}</tr></thead><tbody>${testRows}</tbody></table></div>` : ''}
${crashes.length ? `<h2>Çökmeler</h2><p class="muted">Test kalmalarından ayrı: uygulamanın çökmeleri, donmaları ve cihazın kopması.</p><div class="card"><table><thead><tr><th>Ne oldu</th><th>Test</th><th>Saat</th><th>Ayrıntı</th></tr></thead><tbody>${crashes.map(crash => `<tr><td>${escape(crash.label)}</td><td>${escape(crash.flow ?? 'koşu sırasında')}</td><td>${escape(crash.time ?? '')}</td><td>${escape(crash.title ?? '')}${crash.file ? ` · <a href="${escape(relativeUrl(runDir, path.join(runDir, crash.file)))}">kayıt</a>` : ''}</td></tr>`).join('')}</tbody></table></div>` : ''}
${again.length ? `<h2>Yeniden koşulan testler</h2><p class="muted">Maestro'nun test sürücüsü cihazda koptu; bu testler yeni bir oturumda bir kez daha koşuldu ve sonuçları o koşudan alındı.</p><ul>${again.map(entry => `<li>${escape(entry.name)}: ${entry.status === 'pass' ? 'geçti' : entry.status === 'fail' ? 'kaldı' : 'sonuç gelmedi'}</li>`).join('')}</ul>` : ''}
${tests.map((test, i) => testHtml(runDir, kind, test, i + 1, repeated, iphone)).join('\n')}
${links.length ? `<h2>Teknik ayrıntı</h2><ul class="links">${links.map(([url, label]) => `<li><a href="${escape(url)}">${escape(label)}</a></li>`).join('')}</ul>` : ''}
<footer>Koşunun klasöründeki kayıtlardan oluşturuldu. Ekran görüntüsüne dokununca tam boyu açılır.</footer>
</main>
</body>
</html>
`;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dirs = process.argv.slice(2);
  if (!dirs.length) {
    console.error('Usage: node scripts/lib/report-html.mjs <run-dir>…');
    process.exit(1);
  }
  for (const dir of dirs) fs.writeFileSync(path.join(dir, 'report.html'), buildReport(dir));
}
