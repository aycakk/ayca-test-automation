// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// scripts/lib/platform.sh sourced in a throwaway project whose curl, open and
// sleep are fakes: each writes its arguments to calls.log, curl exits with
// CURL_EXIT and open with OPEN_EXIT when it is handed a devices:// link.
const withFakes = run => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'device-'));
  const bin = path.join(root, 'bin');
  const calls = path.join(root, 'calls.log');
  try {
    fs.mkdirSync(path.join(root, 'scripts', 'lib'), { recursive: true });
    fs.copyFileSync(path.join(SCRIPTS, 'lib', 'platform.sh'), path.join(root, 'scripts', 'lib', 'platform.sh'));
    // platform.sh reads the app's definition next to it (projects/<id>/project.json).
    fs.cpSync(path.join(SCRIPTS, '..', 'projects'), path.join(root, 'projects'), { recursive: true });
    fs.mkdirSync(bin);
    const fake = (name, body) => fs.writeFileSync(path.join(bin, name), `#!/bin/bash\necho "${name} $*" >>"${calls}"\n${body}\n`, { mode: 0o755 });
    fake('curl', 'exit "${CURL_EXIT:-0}"');
    fake('open', '[[ "$1" != devices://* ]] || exit "${OPEN_EXIT:-0}"');
    fake('sleep', 'exit 0');
    const bash = (command, env = {}) => {
      fs.rmSync(calls, { force: true });
      const result = spawnSync('/bin/bash', ['-c', `source scripts/lib/platform.sh; ${command}`], {
        cwd: root,
        env: { PATH: `${bin}:/usr/bin:/bin`, HOME: root, ROOT: root, PLATFORM: 'ios', ...env },
        encoding: 'utf8',
      });
      const log = fs.existsSync(calls) ? fs.readFileSync(calls, 'utf8').trim().split('\n') : [];
      return { status: result.status, stderr: result.stderr, calls: log };
    };
    run(bash);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
};

test('check_backend asks the backend of the environment once when it answers', () => {
  withFakes(bash => {
    const test = bash('check_backend test');
    assert.equal(test.status, 0);
    assert.deepEqual(test.calls, ['curl -s -o /dev/null --max-time 10 https://apiv3.medifinder.com/']);
    assert.match(bash('check_backend prod').calls[0], /https:\/\/api\.medifinder\.com\/$/);
  });
});

test('check_backend tries twice, then stops the run and says why', () => {
  withFakes(bash => {
    // curl 6: the host cannot be resolved, as when the Mac is offline.
    const offline = bash('check_backend test', { CURL_EXIT: '6' });
    assert.equal(offline.status, 1);
    assert.deepEqual(offline.calls.map(call => call.split(' ')[0]), ['curl', 'sleep', 'curl']);
    assert.match(offline.stderr, /Bu Mac apiv3\.medifinder\.com sunucusuna ulaşamıyor: internet bağlantısı yok/);
  });
});

test('ios_sim_show opens the simulator in Device Hub, or in Simulator.app before Xcode 27', () => {
  withFakes(bash => {
    const udid = '10CC9A8E-D592-4E02-BB2B-92F4CCA8C3FC';
    const hub = bash(`ios_sim_show ${udid}`);
    assert.equal(hub.status, 0);
    assert.deepEqual(hub.calls, [`open devices://device/open?id=${udid}`]);
    // No app takes the devices:// link on an older Xcode.
    const older = bash(`ios_sim_show ${udid}`, { OPEN_EXIT: '1' });
    assert.equal(older.status, 0);
    assert.deepEqual(older.calls, [`open devices://device/open?id=${udid}`, `open -a Simulator --args -CurrentDeviceUDID ${udid}`]);
  });
});
