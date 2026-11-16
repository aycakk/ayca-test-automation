// Which device the tests run on, for the dashboard and the Node tools; the
// shell scripts read the same facts from scripts/lib/platform.sh.
//
// PLATFORM (ios or android), ANDROID_SERIAL and APP_REPO come from the
// environment, else from the gitignored .env at the project root. Only these
// keys are read (the test accounts live elsewhere: scripts/accounts.sh). The
// app's ids, files and folders per platform come from the project's
// definition (projects/<id>/project.json, scripts/lib/projects.mjs).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { envValue } from './env.mjs';
import { projectOf, repoOf } from './projects.mjs';

export { envValue };

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const PLATFORM_NAMES = { ios: 'iOS', android: 'Android' };

// platformInfo(root, key, project): one platform (ios or android) of a
// project (default: the one in use, scripts/lib/projects.mjs), with its
// folders resolved under root.
export const platformInfo = (root, key, project = projectOf(root)) => {
  if (!PLATFORM_NAMES[key]) throw new Error(`PLATFORM must be ios or android, not "${key}"`);
  const platform = project.platforms[key];
  if (!platform) throw new Error(`${project.name} ${PLATFORM_NAMES[key]} için tanımlı değil (projects/${project.id}/project.json).`);
  const { packagesDir, inUseDir, avd, simulator, processName, appLocale, ...rest } = platform;
  return {
    key,
    name: PLATFORM_NAMES[key],
    ...rest,
    // A run's own device first, then the project's emulator, then .env.
    serial: key === 'android' ? process.env.ANDROID_SERIAL || platform.serial || envValue(root, 'ANDROID_SERIAL') : null,
    packagesDir: path.join(root, ...packagesDir.split('/')),
    inUseDir: path.join(root, ...inUseDir.split('/')),
  };
};

// platformOf(root): the platform in use (PLATFORM in .env), the one the
// nightly run, the test plans and runs without a target use.
export const platformOf = (root, project = projectOf(root)) => platformInfo(root, process.env.PLATFORM || envValue(root, 'PLATFORM') || 'ios', project);

// appRepoOf(root): the app under test on this Mac (for MediFinder mf-mobile,
// APP_REPO); the default is the project definition's.
export const appRepoOf = (root = PROJECT_ROOT, project = projectOf(root)) => repoOf(root, project);


// On Android the package in use can be the app already on the phone: its
// folder has only build-info.txt (scripts/packages.sh use-installed).
export const INSTALLED_ID = 'installed';
