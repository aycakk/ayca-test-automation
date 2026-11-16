// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { automationOf, caseSections, fileLabel, sectionLabel, readCases } from '../lib/cases.mjs';

test('automationOf reads status, blockers, flows and whether it can be queued', () => {
  const partial = automationOf(' Kısmen: `maestro/flows/community/community-tab.yaml` (1). Kalanı yazılabilir. ');
  assert.equal(partial.status, 'Kısmen');
  assert.equal(partial.writable, true);
  assert.deepEqual(partial.flows, ['community/community-tab.yaml']);

  const blocked = automationOf('Engelli. Engel: erişilebilirlik düzeltmesi (1, 4: alttan açılan pencere); onay gerekli (5–7: herkese görünen veri).');
  assert.equal(blocked.status, 'Engelli');
  assert.equal(blocked.writable, false);
  assert.deepEqual(
    blocked.blockers.map(item => item.kind),
    ['erişilebilirlik düzeltmesi', 'onay gerekli'],
  );
  assert.equal(blocked.blockers[0].note, '1, 4: alttan açılan pencere');

  assert.equal(automationOf('Yazılabilir: hasta hesabıyla; yalnız okur.').writable, true);
  assert.equal(automationOf('Kısmen: `maestro/flows/a/b.yaml` (1). Engel: gerçek cihaz.').writable, false);
});

const FILE = `# Örnek

Kimlik öneki: \`TC-ORNEK\`.

**Sürüm:** 1.6.3 (8) ve sonrası (\`67e597e2\`): bütün senaryolar.

### TC-ORNEK-001 · Birinci

- **Öncelik:** P0 · **Rol:** Hasta
- **Otomasyon:** Yazılabilir: hasta hesabıyla.

### TC-ORNEK-002 · İkinci

- **Sürüm:** 1.6.4 (11) ve sonrası (\`34971c65\`): sonra geldi.
- **Öncelik:** P1 · **Rol:** Misafir
- **Otomasyon:** Otomatik: \`maestro/flows/quote/quote-sheet.yaml\` (1–3).
`;

test('a case takes its own version label, else the one in its file header', () => {
  const sections = caseSections(FILE);
  assert.equal(sections.length, 2);
  const fallback = fileLabel(FILE);
  assert.deepEqual(fallback, { version: '1.6.3 (8)', commit: '67e597e2' });
  assert.deepEqual(sectionLabel(sections[0], fallback), fallback);
  assert.deepEqual(sectionLabel(sections[1], fallback), { version: '1.6.4 (11)', commit: '34971c65' });
  assert.equal(fileLabel('# Etiketsiz\n\n### TC-X-1 · a\n'), null);
});

test('readCases reads every case file except the README', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cases-'));
  // MediFinder's cases (projects/medifinder/project.json: paths.cases).
  const dir = path.join(root, 'projects', 'medifinder', 'test-cases');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'ornek.md'), FILE);
  fs.writeFileSync(path.join(dir, 'README.md'), '### TC-README-1 · yok sayılır\n');
  const cases = readCases(root);
  assert.deepEqual(cases.map(item => item.id), ['TC-ORNEK-001', 'TC-ORNEK-002']);
  assert.equal(cases[1].automation.status, 'Otomatik');
  assert.equal(cases[0].since.commit, '67e597e2');
  fs.rmSync(root, { recursive: true, force: true });
});
