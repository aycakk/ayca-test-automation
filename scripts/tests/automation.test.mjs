// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  STALE_MS,
  automationView,
  endSession,
  finishItem,
  progressFile,
  readProgress,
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
