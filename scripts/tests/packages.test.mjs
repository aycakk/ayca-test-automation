// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// scripts/packages.sh and its libraries copied into a throwaway project with an
// Android library of fake test packages, <id>: [commit_date, built_at], and
// <inUse> as the package in use.
const withLibrary = (packages, inUse, run) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'packages-'));
  const library = path.join(root, 'build', 'packages-android', 'test');
  const link = path.join(root, 'build', 'android', 'test');
  try {
    fs.mkdirSync(path.join(root, 'scripts', 'lib'), { recursive: true });
    for (const file of ['packages.sh', 'lib/packages.sh', 'lib/platform.sh']) fs.copyFileSync(path.join(SCRIPTS, file), path.join(root, 'scripts', file));
    // platform.sh reads the app's definition next to it (projects/<id>/project.json).
    fs.cpSync(path.join(SCRIPTS, '..', 'projects'), path.join(root, 'projects'), { recursive: true });
    for (const [id, [commitDate, builtAt]] of Object.entries(packages)) {
      fs.mkdirSync(path.join(library, id), { recursive: true });
      fs.writeFileSync(path.join(library, id, 'build-info.txt'), `version=1.6.5 (${id})\ncommit_date=${commitDate}\nbuilt_at=${builtAt}\n`);
      fs.writeFileSync(path.join(library, id, 'MediFinder.apk'), '');
    }
    fs.mkdirSync(path.dirname(link), { recursive: true });
    fs.symlinkSync(`../packages-android/test/${inUse}`, link);
    const packagesSh = (...args) =>
      execFileSync('/bin/bash', [path.join(root, 'scripts', 'packages.sh'), ...args], {
        env: { ...process.env, PLATFORM: 'android', APP_REPO: root },
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    const inUseNow = () => (fs.lstatSync(link, { throwIfNoEntry: false }) ? path.basename(fs.readlinkSync(link)) : null);
    run({ root, library, packagesSh, inUseNow });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
};

test('packages.sh remove deletes a package not in use and leaves the one in use', () => {
  withLibrary({ aaaaaaaa: ['2026-10-29 10:04', '2026-10-29 14:18'], bbbbbbbb: ['2026-10-28 09:38', '2026-10-28 21:28'] }, 'aaaaaaaa', ({ root, library, packagesSh, inUseNow }) => {
    // Not while a run holds the device: it may be installing that package.
    fs.mkdirSync(path.join(root, 'build', '.simulator.lock'));
    assert.throws(() => packagesSh('remove', 'test', 'bbbbbbbb'), error => /Bir test çalışıyor/.test(error.stderr));
    fs.rmdirSync(path.join(root, 'build', '.simulator.lock'));

    assert.match(packagesSh('remove', 'test', 'bbbb'), /Silindi: test bbbbbbbb/);
    assert.equal(fs.existsSync(path.join(library, 'bbbbbbbb')), false);
    assert.equal(inUseNow(), 'aaaaaaaa');
  });
});

test('packages.sh remove puts the newest package left into use in place of the one in use', () => {
  withLibrary(
    {
      aaaaaaaa: ['2026-10-29 10:04', '2026-10-29 14:18'],
      bbbbbbbb: ['2026-10-28 09:38', '2026-10-28 21:28'],
      // Built later, from older code: the code's date decides.
      cccccccc: ['2026-10-27 12:00', '2026-10-30 08:00'],
      // A Google Play build has no commit: after the built ones.
      'play-245': ['', '2026-10-30 09:00'],
    },
    'aaaaaaaa',
    ({ library, packagesSh, inUseNow }) => {
      // The app on the phone (scripts/packages.sh use-installed) is not a package to take over.
      fs.mkdirSync(path.join(library, 'installed'));
      fs.writeFileSync(path.join(library, 'installed', 'build-info.txt'), 'version=1.6.5 (245)\ncommit_date=2026-10-31 10:00\n');

      assert.match(packagesSh('remove', 'test', 'aaaaaaaa'), /Silindi: test aaaaaaaa\nKullanıma alındı: 1\.6\.5 \(bbbbbbbb\) bbbbbbbb/);
      assert.equal(inUseNow(), 'bbbbbbbb');
      packagesSh('remove', 'test', 'bbbbbbbb');
      assert.equal(inUseNow(), 'cccccccc');
      packagesSh('remove', 'test', 'cccccccc');
      assert.equal(inUseNow(), 'play-245');
      assert.match(packagesSh('remove', 'test', 'play-245'), /Kullanımda test paketi kalmadı/);
      assert.equal(inUseNow(), null);
      assert.deepEqual(fs.readdirSync(library), ['installed']);
    },
  );
});
