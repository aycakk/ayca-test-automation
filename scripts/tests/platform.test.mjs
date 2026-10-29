// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { envValue, platformOf, appRepoOf } from '../lib/platform.mjs';

const withEnvFile = (text, run) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'platform-'));
  fs.writeFileSync(path.join(root, '.env'), text);
  const saved = { PLATFORM: process.env.PLATFORM, ANDROID_SERIAL: process.env.ANDROID_SERIAL, APP_REPO: process.env.APP_REPO };
  delete process.env.PLATFORM;
  delete process.env.ANDROID_SERIAL;
  delete process.env.APP_REPO;
  try {
    run(root);
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    fs.rmSync(root, { recursive: true });
  }
};

test('envValue reads the last line of a key, without quotes', () => {
  withEnvFile('PLATFORM=ios\nANDROID_SERIAL="ABC123"\nPLATFORM=android\nMAESTRO_PATIENT_PASSWORD=x=y\n', root => {
    assert.equal(envValue(root, 'PLATFORM'), 'android');
    assert.equal(envValue(root, 'ANDROID_SERIAL'), 'ABC123');
    assert.equal(envValue(root, 'MAESTRO_PATIENT_PASSWORD'), 'x=y');
    assert.equal(envValue(root, 'MISSING'), '');
  });
  assert.equal(envValue(path.join(os.tmpdir(), 'no-such-dir'), 'PLATFORM'), '');
});

test('platformOf resolves the folders and the app id of each platform', () => {
  withEnvFile('PLATFORM=android\nANDROID_SERIAL=R5GL\n', root => {
    const android = platformOf(root);
    assert.equal(android.appId, 'com.yeshan.medifinder');
    assert.equal(android.serial, 'R5GL');
    assert.equal(android.packagesDir, path.join(root, 'build', 'packages-android'));
    assert.equal(android.inUseDir, path.join(root, 'build', 'android'));
    process.env.PLATFORM = 'ios';
    const ios = platformOf(root);
    assert.equal(ios.appId, 'com.medifinder.dev');
    assert.equal(ios.serial, null);
    assert.equal(ios.inUseDir, path.join(root, 'build', 'ios-sim'));
    process.env.PLATFORM = 'windows';
    assert.throws(() => platformOf(root), /ios or android/);
  });
});

test('appRepoOf reads APP_REPO, expands ~ and falls back to the first Mac\'s path', () => {
  withEnvFile('APP_REPO=~/code/mf-mobile\n', root => {
    assert.equal(appRepoOf(root), path.join(os.homedir(), 'code', 'mf-mobile'));
  });
  withEnvFile('PLATFORM=ios\n', root => {
    assert.equal(appRepoOf(root), path.join(os.homedir(), 'Desktop', 'Projects', 'mf-mobile'));
  });
});
