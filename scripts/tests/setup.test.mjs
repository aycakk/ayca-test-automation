// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// The setup scripts copied into a throwaway project on a "bare Mac": Homebrew,
// the Android SDK, Java 17, the emulators' folder and the dashboard app point
// at empty folders, and PATH has only the system's own tools.
const withBareMac = run => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'setup-'));
  const root = path.join(tmp, 'project');
  const home = path.join(tmp, 'home');
  try {
    for (const file of ['scripts/doctor.sh', 'scripts/setup.sh', 'scripts/lib/setup.sh', '.env.example']) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.copyFileSync(path.join(PROJECT, file), path.join(root, file));
    }
    fs.mkdirSync(home);
    const env = {
      PATH: '/usr/bin:/bin:/usr/sbin:/sbin',
      HOME: home,
      LANG: 'en_US.UTF-8',
      BREW_PREFIX: path.join(tmp, 'brew'),
      ANDROID_HOME: path.join(tmp, 'sdk'),
      JAVA17_HOME: path.join(tmp, 'jdk'),
      ANDROID_AVD_HOME: path.join(tmp, 'avd'),
      DASHBOARD_APP: path.join(tmp, 'Test Paneli.app'),
      OLD_DASHBOARD_APP: path.join(tmp, 'MF Test Paneli.app'),
    };
    const script = (name, args = [], input = '') =>
      spawnSync('/bin/bash', [path.join(root, 'scripts', name), ...args], { env, input, encoding: 'utf8', timeout: 60000 });
    run({ root, home, tmp, script });
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

test('doctor.sh lists what a bare Mac lacks and fails', () => {
  withBareMac(({ script }) => {
    const { status, stdout } = script('doctor.sh');
    assert.ok(status > 0, stdout);
    for (const missing of ['✗ Homebrew yok', '✗ Node.js 22 ya da yenisi yok', '✗ Java 17 yok', '✗ Maestro yok', '✗ Android SDK araçları yok', '✗ adb yok', '✗ Android SDK lisansları kabul edilmemiş', '✗ .env yok', '✗ Uygulamanın kodu (mf-mobile) bulunamadı']) {
      assert.ok(stdout.includes(missing), `${missing}\n${stdout}`);
    }
    // Optional parts are marked, not counted.
    assert.match(stdout, /– Emülatör MF_QA_Pixel henüz yok/);
    assert.match(stdout, /– Test Paneli uygulaması kurulu değil/);
    assert.match(stdout, /Sonuç: \d+ eksik var/);
  });
});

test('the SDK packages follow the app\'s android/build.gradle', () => {
  withBareMac(({ root, tmp, script }) => {
    const app = path.join(tmp, 'mf-mobile');
    fs.mkdirSync(path.join(app, '.git'), { recursive: true });
    fs.mkdirSync(path.join(app, 'android', 'app'), { recursive: true });
    fs.writeFileSync(path.join(app, 'android', 'app', 'build.gradle'), '');
    fs.writeFileSync(path.join(app, 'android', 'build.gradle'), 'buildscript {\n    ext {\n        buildToolsVersion = "37.0.0"\n        compileSdkVersion = 37\n        ndkVersion = "28.2.13676358"\n    }\n}\n');
    fs.writeFileSync(path.join(root, '.env'), `PLATFORM=android\nAPP_REPO=${app}\n`);
    // One package already in place is not asked for again.
    fs.mkdirSync(path.join(tmp, 'sdk', 'cmake', '3.22.1'), { recursive: true });
    const { stdout } = script('doctor.sh');
    assert.match(stdout, /✓ Uygulamanın kodu: .*mf-mobile/);
    assert.match(stdout, /Eksik SDK paketleri: platform-tools emulator platforms;android-37 build-tools;37\.0\.0 ndk;28\.2\.13676358 system-images;android-36;google_apis;arm64-v8a/);
    assert.doesNotMatch(stdout, /cmake;3\.22\.1/);
  });
});

test('setup.sh asks before an install and stops when refused, changing nothing', () => {
  withBareMac(({ root, home, script }) => {
    const { status, stdout } = script('setup.sh', [], 'h\n');
    assert.equal(status, 1, stdout);
    assert.match(stdout, /Homebrew kurulsun mu\? \[E\/h\]/);
    assert.match(stdout, /Homebrew olmadan devam edemem/);
    assert.equal(fs.existsSync(path.join(root, '.env')), false);
    assert.equal(fs.existsSync(path.join(home, '.zprofile')), false);
    // --check is the doctor: it reports and changes nothing either.
    const check = script('setup.sh', ['--check']);
    assert.ok(check.status > 0);
    assert.match(check.stdout, /Kurulum kontrolü/);
    assert.equal(fs.existsSync(path.join(root, '.env')), false);
  });
});
