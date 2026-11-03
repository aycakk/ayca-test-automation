// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { planFlowEntries, automatedCases, parseTests, testResults } from '../lib/plans.mjs';

const automation = {
  'TC-A-1': { status: 'Kısmen', flows: ['a/one.yaml', 'a/picked.yaml'] },
  'TC-A-2': { status: 'Otomatik', flows: ['a/two.yaml'] },
  'TC-A-3': { status: 'Yazılabilir', flows: [] },
  'TC-A-4': { status: 'Otomatik', flows: ['a/aside.yaml'] },
};
const plan = {
  automated: [{ flow: 'a/picked.yaml', why: 'seçildi' }],
  manual: [{ id: 'TC-A-1', why: 'bir' }, { id: 'TC-A-2', why: 'iki' }, { id: 'TC-A-3', why: 'üç' }, { id: 'TC-A-4', why: 'dört' }],
  fixes: [{ bug: 'BUG-001', check: 'düzeldi mi', flow: 'a/bug.yaml' }],
  setAside: [{ flow: 'a/aside.yaml', why: 'bu pakette yok' }, { flow: 'b/extra.yaml', why: 'ekranı yok' }],
};

test('planFlowEntries lists picked, case, fix and set-aside flows once, in that order', () => {
  const entries = planFlowEntries(plan, id => automation[id]);
  assert.deepEqual(
    entries.map(entry => [entry.file, entry.source]),
    [
      ['a/picked.yaml', 'claude'],
      ['a/one.yaml', 'case'],
      ['a/two.yaml', 'case'],
      ['a/aside.yaml', 'case'],
      ['a/bug.yaml', 'fix'],
      ['b/extra.yaml', 'claude'],
    ],
  );
  assert.equal(entries.find(entry => entry.file === 'a/aside.yaml').setAside, 'bu pakette yok');
  assert.equal(entries.find(entry => entry.file === 'a/aside.yaml').caseId, 'TC-A-4');
  assert.equal(entries.find(entry => entry.file === 'a/picked.yaml').setAside, undefined);
});

test('an automated case stays manual when one of its flows is set aside', () => {
  assert.deepEqual([...automatedCases(plan, id => automation[id])], ['TC-A-2']);
  assert.deepEqual([...automatedCases(plan, id => automation[id], new Set(['a/two.yaml', 'a/aside.yaml']))], []);
  assert.deepEqual([...automatedCases({ manual: [] }, id => automation[id])], []);
});

test('parseTests reads passed and failed tests from a run summary', () => {
  const md = [
    '## Geçen testler',
    '- Topluluk akışı misafire açılıyor (12s)',
    '## Kalan testler',
    '| Test | Süre | Neden |',
    '|---|---|---|',
    '| Hasta çıkış yapıyor | 40s | "Hızlı erişim" görünmedi |',
  ].join('\n');
  assert.deepEqual(
    parseTests(md).map(item => [item.name, item.status]),
    [
      ['Topluluk akışı misafire açılıyor', 'pass'],
      ['Hasta çıkış yapıyor', 'fail'],
    ],
  );
});

test('testResults gives one result per test; a repeated test failed if one repetition failed', () => {
  const md = [
    '## Kalan testler',
    '| Test | Süre | Neden |',
    '|---|---|---|',
    '| Misafir Mesajlar kısayolu | 21s | "Medifinder\'a Hoş Geldiniz" görünmedi |',
    '## Geçen testler',
    '- Misafir Mesajlar kısayolu (19s)',
    '- Misafir Mesajlar kısayolu (18s)',
    '- Arama kutusu aramayı açıyor (15s)',
  ].join('\n');
  assert.deepEqual(testResults(md), [
    { name: 'Misafir Mesajlar kısayolu', status: 'fail' },
    { name: 'Arama kutusu aramayı açıyor', status: 'pass' },
  ]);
});
