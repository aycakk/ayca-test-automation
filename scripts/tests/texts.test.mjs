// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { selectorPieces, flowTexts, caseTexts, missingTexts } from '../lib/texts.mjs';

test('a selector gives the fixed texts between its wildcards', () => {
  assert.deepEqual(selectorPieces('Popüler gönderiler.*'), ['Popüler gönderiler']);
  assert.deepEqual(selectorPieces('.*, Soru, .*'), ['Soru']);
  assert.deepEqual(selectorPieces('([0-9]+ okunmamış sohbet, )?Mesajlar'), ['okunmamış sohbet', 'Mesajlar']);
  assert.deepEqual(selectorPieces('Çıkış yapmak istiyor musun\\?.*'), ['Çıkış yapmak istiyor musun']);
  assert.deepEqual(selectorPieces('.*${output.postTitle}.*'), []);
});

test('flowTexts follows subflows and skips comments', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flows-'));
  fs.mkdirSync(path.join(dir, 'subflows'));
  fs.writeFileSync(path.join(dir, 'subflows', 'guest.yaml'), 'appId: x\n---\n- tapOn: "Misafir olarak devam et"\n');
  fs.writeFileSync(
    path.join(dir, 'flow.yaml'),
    ['appId: x', '# since: 1.6.5 (15) 3d8d89e3', '---', '- runFlow: subflows/guest.yaml', '# - tapOn: "Yorumda"', '- tapOn: "Topluluk"', '- extendedWaitUntil:', '    visible: "Hızlı erişim"'].join('\n'),
  );
  assert.deepEqual(flowTexts(path.join(dir, 'flow.yaml')).sort(), ['Hızlı erişim', 'Misafir olarak devam et', 'Topluluk'].sort());
  fs.rmSync(dir, { recursive: true, force: true });
});

test('missingTexts lists what the reference has and the target lacks', () => {
  const reference = ['popüler gönderiler', 'sana özel', 'topluluk'];
  const target = ['sana özel', 'topluluk'];
  assert.deepEqual(missingTexts(['Popüler gönderiler', 'Sana özel', 'İzin Ver'], target, reference), ['Popüler gönderiler']);
  assert.deepEqual(caseTexts('Dokun: "Akışını seç" ve "Popüler"; "ab" kısa.'), ['Akışını seç', 'Popüler']);
});
