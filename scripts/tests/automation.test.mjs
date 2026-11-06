// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  MAX_ATTEMPTS,
  STALE_MS,
  attemptOf,
  automationView,
  endSession,
  finishItem,
  progressFile,
  readProgress,
  recordAttempt,
  startSession,
  step,
} from '../lib/automation.mjs';

const withRoot = run => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'automation-'));
  try {
    run(root);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
};

test('a session follows each case from the queue to its end', () => {
  withRoot(root => {
    startSession(root, ['TC-ANASAYFA-006', 'TC-ANASAYFA-010'], 'panel');
    // Claude's own start for the same cases keeps the dashboard's session.
    assert.equal(startSession(root, ['TC-ANASAYFA-006', 'TC-ANASAYFA-010']).by, 'panel');
    step(root, 'TC-ANASAYFA-006', '4/5 Üç kez koşturuluyor');
    let view = automationView(root);
    assert.equal(view.active, true);
    assert.equal(view.current.id, 'TC-ANASAYFA-006');
    assert.equal(view.current.step, '4/5 Üç kez koşturuluyor');
    finishItem(root, 'TC-ANASAYFA-006', 'automated', { flow: 'home/guest-messages-tile.yaml' });
    finishItem(root, 'TC-ANASAYFA-010', 'waiting', { note: 'Eczane kartı yok: bir eczane seçilsin mi?' });
    view = automationView(root);
    assert.deepEqual([view.done, view.total, view.automated, view.waiting, view.failed], [2, 2, 1, 1, 0]);
    assert.equal(view.current, null);
    endSession(root);
    view = automationView(root);
    assert.equal(view.active, false);
    assert.equal(view.stalled, false);
    assert.ok(view.endedAt);
  });
});

test('a step for a case outside the session adds it; a stalled session gives way to a new one', () => {
  withRoot(root => {
    startSession(root, ['TC-GIRIS-013']);
    step(root, 'TC-PROFIL-001', '1/5 Kurallar okunuyor');
    assert.deepEqual(readProgress(root).items.map(item => item.id), ['TC-GIRIS-013', 'TC-PROFIL-001']);
    // Nothing written for longer than STALE_MS: the chat was closed.
    const progress = readProgress(root);
    progress.updatedAt = new Date(Date.now() - STALE_MS - 1000).toISOString();
    fs.writeFileSync(progressFile(root), JSON.stringify(progress));
    assert.equal(automationView(root).stalled, true);
    step(root, 'TC-ANASAYFA-001', '2/5 Ekran keşfediliyor');
    const fresh = automationView(root);
    assert.deepEqual(fresh.items.map(item => item.id), ['TC-ANASAYFA-001']);
    assert.equal(fresh.by, 'chat');
  });
});

test('ids and states are checked', () => {
  withRoot(root => {
    assert.throws(() => startSession(root, []), /En az bir/);
    assert.throws(() => startSession(root, ['TC-ANASAYFA-1; rm -rf /']), /Geçersiz senaryo/);
    startSession(root, ['TC-ANASAYFA-001']);
    assert.throws(() => finishItem(root, 'TC-ANASAYFA-001', 'working'), /Bitiş durumu değil/);
    assert.equal(automationView(path.join(root, 'nowhere')), null);
  });
});

test('ending a session stops the case that was on a step', () => {
  withRoot(root => {
    startSession(root, ['TC-ANASAYFA-001', 'TC-ANASAYFA-002'], 'panel');
    step(root, 'TC-ANASAYFA-001', '4/5 Üç kez koşturuluyor');
    endSession(root);
    const view = automationView(root);
    assert.deepEqual(view.items.map(item => item.state), ['stopped', 'queued']);
    assert.equal(view.items[0].note, '4/5 Üç kez koşturuluyor adımında durdu');
    assert.deepEqual([view.done, view.failed], [1, 1]);
  });
});

// A run folder with the summary.md that scripts/summarize-run.sh writes.
const runWith = (root, name, result, reason) => {
  const dir = path.join(root, 'reports', name);
  fs.mkdirSync(dir, { recursive: true });
  const failed = reason ? `\n## Kalan testler\n\n| Test | Süre | Neden |\n|---|---|---|\n| Teklif özeti | 1m 47s | ${reason} |\n` : '';
  fs.writeFileSync(path.join(dir, 'summary.md'), `# Test özeti: ${name}\n\n| | |\n|---|---|\n| Sonuç | **${result}** |\n${failed}`);
  return dir;
};

test("a test run is a try of the case on a step, with the failed test's reason", () => {
  withRoot(root => {
    startSession(root, ['TC-TEKLIF-001', 'TC-TEKLIF-003'], 'panel');
    step(root, 'TC-TEKLIF-001', '3/5 Akış yazılıyor');
    const env = { MF_AUTOMATION_CASES: 'TC-TEKLIF-001 TC-TEKLIF-003' };
    const failed = recordAttempt(root, runWith(root, '2026-11-05_2322-test-x', '1/1 KALDI (0 geçti)', 'Ekranda beklenen öğe yok: "Türkiye\'nin tamamı"'), env);
    assert.deepEqual([failed.id, failed.tries, failed.passed, failed.reason], ['TC-TEKLIF-001', 1, false, 'Ekranda beklenen öğe yok: "Türkiye\'nin tamamı"']);
    recordAttempt(root, runWith(root, '2026-11-05_2325-test-x', '1/1 geçti, 1m 34s'), env);
    const item = readProgress(root).items[0];
    assert.deepEqual(item.attempts.map(attempt => [attempt.run, attempt.passed, attempt.reason]), [
      ['2026-11-05_2322-test-x', false, 'Ekranda beklenen öğe yok: "Türkiye\'nin tamamı"'],
      ['2026-11-05_2325-test-x', true, null],
    ]);
    // The step stays as Claude wrote it; the other case gets nothing.
    assert.deepEqual([item.state, item.step, item.tries], ['working', '3/5 Akış yazılıyor', 2]);
    assert.equal(readProgress(root).items[1].attempts, undefined);
  });
});

test('runs outside an automation are no tries', () => {
  withRoot(root => {
    const dir = runWith(root, '2026-11-05_2311-test-x', '1/1 geçti, 1m 1s');
    assert.equal(recordAttempt(root, dir, { MF_AUTOMATION_CASES: 'TC-TEKLIF-001' }), null);
    startSession(root, ['TC-TEKLIF-001'], 'chat');
    step(root, 'TC-TEKLIF-001', '4/5 Üç kez koşturuluyor');
    assert.equal(recordAttempt(root, dir, {}), null);
    assert.equal(recordAttempt(root, dir, { AUTOMATION_CASE: 'TC-ANASAYFA-001' }), null);
    assert.equal(recordAttempt(root, dir, { AUTOMATION_CASE: 'TC-TEKLIF-001' }).tries, 1);
    endSession(root);
    assert.equal(recordAttempt(root, dir, { AUTOMATION_CASE: 'TC-TEKLIF-001' }), null);
  });
});

test('only the newest tries are kept, their count in full', () => {
  withRoot(root => {
    startSession(root, ['TC-TEKLIF-001'], 'panel');
    step(root, 'TC-TEKLIF-001', '3/5 Akış yazılıyor');
    const dir = runWith(root, '2026-11-05_2311-test-x', '3/3 geçti, 4m 2s');
    for (let i = 0; i < MAX_ATTEMPTS + 2; i++) recordAttempt(root, dir, { AUTOMATION_CASE: 'TC-TEKLIF-001' });
    const item = readProgress(root).items[0];
    assert.deepEqual([item.attempts.length, item.tries], [MAX_ATTEMPTS, MAX_ATTEMPTS + 2]);
    assert.deepEqual(attemptOf('| Sonuç | **Hiçbir test çalışmadı** |'), { result: 'Hiçbir test çalışmadı', passed: false, reason: null });
  });
});
