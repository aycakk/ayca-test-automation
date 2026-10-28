// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';

// No app repo here: packageHas has to fall back on the versions.
process.env.APP_REPO = '/nonexistent/mf-mobile';
const { caseLabel, flowLabel, compareVersions, packageHas, missingReason } = await import('../lib/since.mjs');

test('labels are read from cases and flow headers', () => {
  assert.deepEqual(caseLabel('- **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`): teklif formu.'), { version: '1.6.4 (11)', commit: '34971c65' });
  assert.deepEqual(flowLabel('appId: x\nname: y\n# since: 1.6.5 (15) 3d8d89e3\n'), { version: '1.6.5 (15)', commit: '3d8d89e3' });
  assert.equal(flowLabel('# a comment about since: nothing\n'), null);
  assert.equal(caseLabel('- **Öncelik:** P0'), null);
});

test('versions compare by number, build included', () => {
  assert.ok(compareVersions('1.6.3 (8)', '1.6.3 (5)') > 0);
  assert.ok(compareVersions('1.6.10 (1)', '1.6.9 (30)') > 0);
  assert.equal(compareVersions('1.6.5 (15)', '1.6.5 (15)'), 0);
  assert.ok(compareVersions('1.6.4', '1.6.4 (1)') < 0);
});

test('without the app repo a package has a label when its version is not older', () => {
  const label = { version: '1.6.4 (11)', commit: '34971c65' };
  assert.equal(packageHas({ full: 'deadbeef', version: '1.6.3 (5)' }, label), false);
  assert.equal(packageHas({ full: 'deadbeef', version: '1.6.4 (11)' }, label), true);
  assert.equal(packageHas({ full: 'deadbeef', version: '1.6.5 (19)' }, null), true);
  assert.match(missingReason(label), /^1\.6\.4 \(11\) sürümünde geldi \(`34971c65`\); bu pakette yok\.$/);
});
