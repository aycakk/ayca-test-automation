// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildReport } from '../lib/report-html.mjs';
import { findTestDir, readSteps, testDirs } from '../lib/steps.mjs';

const REPORT = fileURLToPath(new URL('../lib/report-html.mjs', import.meta.url));
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');

// A test's folder as Maestro writes it: commands.json, plus the screenshots
// the flow took (takeScreenshot/) and the moment of failure (screenshots/).
const writeTest = (dir, commands, files = []) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'commands.json'), JSON.stringify(commands));
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), PNG);
  }
};

const entry = (command, metadata) => ({ command, metadata: { status: 'COMPLETED', depth: 0, duration: 100, timestamp: 1000, ...metadata } });

const SIGN_IN = 'Giriş ekranı açılıyor';
const GUEST = 'Misafir olarak devam et <hızlı>';

const makeRun = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'report-html-'));
  const run = path.join(root, '2026-11-05_1200-test-all');
  fs.mkdirSync(run);
  fs.writeFileSync(path.join(run, 'summary.md'), [
    '# Test özeti: 2026-11-05_1200-test-all',
    '',
    '| | |',
    '|---|---|',
    '| Sonuç | **1/2 KALDI (1 geçti)** |',
    '| Ortam | test (apiv3.medifinder.com) |',
    '| Test grubu | all |',
    '| Paket | 1.6.6 (40) commit `9ad24e77` (2026-11-03 14:08), Xcode 27.1 |',
    '| Rapor | `report.html` |',
    '',
    '## Kalan testler',
    '',
    '| Test | Süre | Neden |',
    '|---|---|---|',
    `| ${SIGN_IN} | 1m 3s | Ekranda beklenen öğe yok: "Giriş / Kayıt|Ana Sayfa" <script> |`,
    '',
    '## Geçen testler',
    '',
    `- ${GUEST} (15s)`,
  ].join('\n'));
  fs.writeFileSync(path.join(run, 'target.txt'), 'platform=ios\nkind=simulator\nmodel=MF QA iPhone 17\nos=iOS 26.4\nsource=library\n');
  fs.writeFileSync(path.join(run, 'maestro-report.html'), '<html></html>');
  fs.writeFileSync(path.join(run, 'maestro.log'), '');
  // Maestro writes test folders in decomposed Unicode (NFD).
  writeTest(path.join(run, 'artifacts', '2026-11-05_120001', SIGN_IN.normalize('NFD')), [
    entry({ defineVariablesCommand: { env: { MAESTRO_FILENAME: 'signin-screen' } } }, { duration: 0 }),
    entry({ runFlowCommand: { sourceDescription: '../../subflows/launch-clean.yaml' } }, {}),
    entry({ runScriptCommand: { sourceDescription: '../scripts/clear-app-data.js' } }, { depth: 1, timestamp: 1100 }),
    entry({ inputTextCommand: { text: '${MAESTRO_PATIENT_PASSWORD}' } }, {
      depth: 1, timestamp: 1200, evaluatedCommand: { inputTextCommand: { text: 'gizli-sifre-123' } },
    }),
    entry({ assertConditionCommand: { condition: { visible: { textRegex: 'Giriş / Kayıt' } } } }, { status: 'SKIPPED' }),
    entry({ takeScreenshotCommand: { path: 'giris-ekrani' } }, { timestamp: 1300 }),
    entry({ assertConditionCommand: { condition: { visible: { textRegex: 'Ana Sayfa|Hayır' } } } }, {
      status: 'FAILED', sequenceNumber: 6, duration: 5000, timestamp: 1400,
    }),
  ], ['takeScreenshot/giris-ekrani.png', 'screenshots/step-7-assertCondition.png']);
  writeTest(path.join(run, 'artifacts', '2026-11-05_120001', GUEST), [
    entry({ tapOnElement: { selector: { textRegex: 'Misafir olarak devam et.*' } } }, {}),
  ]);
  return { root, run };
};

test('the report shows the result, the device, each test with its steps and screenshots, in Turkish', () => {
  const { root, run } = makeRun();
  try {
    const html = buildReport(run);
    assert.match(html, /<html lang="tr">/);
    assert.match(html, /<h1>Tüm testler<\/h1>/);
    assert.match(html, /5 Kasım 2026, 12:00/);
    assert.match(html, /<div class="verdict fail">1\/2 KALDI \(1 geçti\)<\/div>/);
    assert.match(html, /iOS simülatörü &quot;MF QA iPhone 17&quot;, iOS 26\.4/);
    assert.match(html, /1\.6\.6 \(40\) commit 9ad24e77/);
    // The failed test comes first, with its reason (escaped, the regex's "|" kept).
    assert.ok(html.indexOf(SIGN_IN) < html.indexOf('Misafir olarak devam et &lt;hızlı&gt;'));
    assert.match(html, /&quot;Giriş \/ Kayıt\|Ana Sayfa&quot; &lt;script&gt;/);
    assert.match(html, /1 dk 3 sn/);
    // Steps in words; the account's password is named, never shown.
    assert.match(html, /Uygulamayı temiz aç/);
    assert.match(html, /Uygulamanın verilerini sil/);
    assert.match(html, /Test hesabının şifresi yazılıyor/);
    assert.doesNotMatch(html, /gizli-sifre-123/);
    assert.match(html, /<details open><summary>Adımlar \(4\)<\/summary>/);
    // Screenshots linked from the run's folder, the moment of failure marked.
    const folder = `artifacts/2026-11-05_120001/${encodeURIComponent(SIGN_IN.normalize('NFD'))}`;
    assert.ok(html.includes(`src="${folder}/takeScreenshot/giris-ekrani.png"`));
    assert.ok(html.includes(`<figure class="shot failure"><a href="${folder}/screenshots/step-7-assertCondition.png"`));
    assert.match(html, /<figcaption>Hata anı<\/figcaption>/);
    assert.match(html, /Bu testte ekran görüntüsü alınmadı\./);
    // Maestro's own page for the technical detail.
    assert.match(html, /<a href="maestro-report\.html">Maestro&#39;nun teknik raporu<\/a>/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('the command line writes report.html into each run folder', () => {
  const { root, run } = makeRun();
  try {
    const result = spawnSync(process.execPath, [REPORT, run], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.match(fs.readFileSync(path.join(run, 'report.html'), 'utf8'), /<h1>Tüm testler<\/h1>/);
    assert.equal(spawnSync(process.execPath, [REPORT], { encoding: 'utf8' }).status, 1);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('a repeated test has a run per repetition, and its first failed one opens', () => {
  const { root, run } = makeRun();
  try {
    const summary = fs.readFileSync(path.join(run, 'summary.md'), 'utf8').replace('| Rapor |', '| Tekrar | 2 kez arka arkaya |\n| Rapor |');
    fs.writeFileSync(path.join(run, 'summary.md'), `${summary}\n- ${SIGN_IN} (50s)\n`);
    writeTest(path.join(run, 'artifacts', '2026-11-05_120500', SIGN_IN.normalize('NFD')), [
      entry({ tapOnElement: { selector: { textRegex: 'Giriş Yap' } } }, {}),
    ]);
    fs.writeFileSync(path.join(run, 'maestro-report-01.html'), '');
    fs.writeFileSync(path.join(run, 'maestro-report-01-yeniden.html'), '');
    assert.equal(testDirs(run, 'all', SIGN_IN).length, 2);
    assert.match(findTestDir(run, 'all', SIGN_IN, 'pass'), /120500/);
    assert.match(findTestDir(run, 'all', SIGN_IN, 'fail'), /120001/);
    const html = buildReport(run);
    assert.match(html, /<h4>1\. tekrar <span class="pill fail small">Kaldı<\/span>/);
    assert.match(html, /<h4>2\. tekrar <span class="pill pass small">Geçti<\/span>/);
    assert.equal((html.match(/<details open>/g) ?? []).length, 1);
    assert.ok(html.indexOf('maestro-report-01.html') < html.indexOf('maestro-report-01-yeniden.html'));
    assert.match(html, /Maestro&#39;nun teknik raporu, 1\. tekrar: test sürücüsü koptuktan sonra yeniden koşulanlar/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('the language tour names each language and shows its screenshots', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'report-html-'));
  const run = path.join(root, '2026-11-05_1648-test-language-tour');
  try {
    fs.mkdirSync(run);
    fs.writeFileSync(path.join(run, 'summary.md'), [
      '# Dil turu: 2026-11-05_1648-test-language-tour',
      '',
      '| | |',
      '|---|---|',
      '| Sonuç | **2/2 dil geçti** |',
      '| Ortam | test |',
      '',
      '| Dil | Sonuç | Not |',
      '|---|---|---|',
      '| ar | geçti | sağdan sola düzeni ekran görüntüsünde kontrol edin |',
      '| de | geçti |  |',
    ].join('\n'));
    for (const lang of ['ar', 'de']) {
      writeTest(path.join(run, 'artifacts', lang, '2026-11-05_164846', 'Karşılama ve ana sayfa seçilen dilde açılıyor'), [
        entry({ takeScreenshotCommand: { path: `karsilama-${lang}` } }, {}),
      ], [`takeScreenshot/karsilama-${lang}.png`]);
    }
    const html = buildReport(run);
    assert.match(html, /<h1>Dil kontrolü<\/h1>/);
    assert.match(html, /<div class="verdict pass">2\/2 dil geçti<\/div>/);
    assert.match(html, /iOS simülatörü &quot;MF QA iPhone 17&quot;/);
    assert.match(html, /Arapça \(ar\)/);
    assert.match(html, /<b>Not:<\/b> sağdan sola düzeni/);
    assert.match(html, /karsilama-de\.png/);
    // The tour has no durations: no empty column for them.
    assert.doesNotMatch(html, /<th class="dur">/);
    assert.equal(readSteps(path.join(run, 'artifacts', 'ar', '2026-11-05_164846', 'Karşılama ve ana sayfa seçilen dilde açılıyor'), file => file).steps.length, 1);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
