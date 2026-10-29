// Which device the tests run on, for the dashboard and the Node tools; the
// shell scripts read the same facts from scripts/lib/platform.sh.
//
// PLATFORM (ios or android), ANDROID_SERIAL and APP_REPO come from the
// environment, else from the gitignored .env at the project root. Only these
// keys are read; the test accounts in the same file stay with scripts/accounts.sh.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// envValue(root, key): the key's value in <root>/.env, without quotes.
export const envValue = (root, key) => {
  let text = '';
  try {
    text = fs.readFileSync(path.join(root, '.env'), 'utf8');
  } catch {
    return '';
  }
  const lines = text.split('\n').filter(line => line.startsWith(`${key}=`));
  return (lines.at(-1)?.slice(key.length + 1) ?? '').trim().replace(/^(['"])(.*)\1$/, '$2');
};

const PLATFORMS = {
  ios: {
    key: 'ios',
    name: 'iOS',
    appId: 'com.medifinder.dev',
    packagesDir: ['build', 'packages'],
    inUseDir: ['build', 'ios-sim'],
    packageFile: 'MediFinder.app',
    device: 'Simülatör',
    deviceName: 'Simülatör "MF QA iPhone 17" (iOS 26.3)',
  },
  android: {
    key: 'android',
    name: 'Android',
    appId: 'com.yeshan.medifinder',
    packagesDir: ['build', 'packages-android'],
    inUseDir: ['build', 'android'],
    packageFile: 'MediFinder.apk',
    device: 'Telefon',
    deviceName: 'Android telefon',
  },
};

// platformInfo(root, key): one platform (ios or android), with its folders
// resolved under root.
export const platformInfo = (root, key) => {
  const platform = PLATFORMS[key];
  if (!platform) throw new Error(`PLATFORM must be ios or android, not "${key}"`);
  return {
    ...platform,
    serial: key === 'android' ? process.env.ANDROID_SERIAL || envValue(root, 'ANDROID_SERIAL') : null,
    packagesDir: path.join(root, ...platform.packagesDir),
    inUseDir: path.join(root, ...platform.inUseDir),
  };
};

// platformOf(root): the platform in use (PLATFORM in .env), the one the
// nightly run, the test plans and runs without a target use.
export const platformOf = root => platformInfo(root, process.env.PLATFORM || envValue(root, 'PLATFORM') || 'ios');

// appRepoOf(root): the app under test (mf-mobile) on this Mac; the default is
// where the project's first Mac kept it.
export const appRepoOf = (root = PROJECT_ROOT) => {
  const value = process.env.APP_REPO || envValue(root, 'APP_REPO');
  if (value) return value.replace(/^~(?=\/|$)/, os.homedir());
  return path.join(os.homedir(), 'Desktop', 'Projects', 'mf-mobile');
};

// On Android the package in use can be the app already on the phone: its
// folder has only build-info.txt (scripts/packages.sh use-installed).
export const INSTALLED_ID = 'installed';
