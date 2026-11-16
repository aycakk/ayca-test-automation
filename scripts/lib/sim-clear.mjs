// The app's data cleared on the iOS simulator with the app left installed:
// what Maestro's clearState does on Android (pm clear), so that on both
// platforms a run installs the app once and each flow starts it as a new
// install. On the simulator Maestro's own clearState deletes and reinstalls
// the app instead. scripts/run-ios-tests.sh and scripts/language-tour.sh start
// this helper for the length of a simulator run (ios_sim_start_clear_helper in
// scripts/lib/platform.sh) and give the flows its address (SIM_CLEAR_URL);
// their clean launch (projects/medifinder/maestro/subflows/launch-clean.yaml, the tour's
// maestro/language/welcome.yaml) asks it to clear the app
// (projects/medifinder/maestro/scripts/clear-app-data.js) before launching it.
//
// A clear stops the app, empties its data container and its app group's
// container back to the folders a new install has (AsyncStorage, the SDKs'
// preferences, caches, cookies go), and resets its privacy answers; Maestro
// grants the permissions again at launch, as after a reinstall. The keychain
// stays, as it does across reinstalls. Removing the preference files is
// enough: on iOS 26.4 the app starts without any of their old values (checked
// 2026-11-05).
//
// Usage: node scripts/lib/sim-clear.mjs <udid> <bundle-id> <run-pid>
//   Listens on 127.0.0.1 and prints its address on the first line
//   (http://127.0.0.1:<port>/clear/<token>): a POST there clears the app and
//   answers 200, or 500 with the reason. A line per clear goes to stderr. It
//   ends with the run (<run-pid> gone).
import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// The container manager's own file, which a container keeps.
const METADATA = '.com.apple.mobile_container_manager.metadata.plist';
// The folders of a new install's containers (simctl install on iOS 26.4).
export const DATA_FOLDERS = ['Documents', 'Library/Caches', 'Library/Preferences', 'SystemData', 'tmp'];
export const GROUP_FOLDERS = ['Library/Caches', 'Library/Preferences'];

// Empties a container back to the folders of a new one.
export const emptyContainer = async (dir, folders) => {
  for (const entry of await fs.readdir(dir)) {
    if (entry !== METADATA) await fs.rm(path.join(dir, entry), { recursive: true, force: true });
  }
  for (const folder of folders) await fs.mkdir(path.join(dir, folder), { recursive: true });
};

const simctl = async (...args) => (await exec('xcrun', ['simctl', ...args])).stdout.trim();

// Whether a process runs from the app's bundle: the simulator's apps are
// processes of this Mac.
const running = async appPath => {
  try {
    await exec('pgrep', ['-f', `${appPath}/`]);
    return true;
  } catch {
    return false;
  }
};

// Clears the app on the simulator: stopped first (5 s at most), so that
// nothing writes its files while they go.
export const clearApp = async (udid, bundleId) => {
  const appPath = await simctl('get_app_container', udid, bundleId, 'app');
  await simctl('terminate', udid, bundleId).catch(() => {}); // not running
  for (let waited = 0; await running(appPath); waited += 100) {
    if (waited >= 5000) throw new Error(`${bundleId} did not stop`);
    await sleep(100);
  }
  await emptyContainer(await simctl('get_app_container', udid, bundleId, 'data'), DATA_FOLDERS);
  // A line per app group: "<group id>\t<path>".
  const groups = await simctl('get_app_container', udid, bundleId, 'groups');
  for (const line of groups.split('\n').filter(Boolean)) {
    await emptyContainer(line.split('\t')[1], GROUP_FOLDERS);
  }
  await simctl('privacy', udid, 'reset', 'all', bundleId);
};

// The server: a POST to /clear/<token> runs clear, one request at a time;
// anything else is 404.
export const clearServer = (clear, token) => {
  let queue = Promise.resolve();
  return http.createServer((request, response) => {
    const answer = (status, body) => {
      response.writeHead(status, { 'content-type': 'application/json' });
      response.end(JSON.stringify(body));
    };
    request.resume();
    if (request.method !== 'POST' || request.url !== `/clear/${token}`) return answer(404, { ok: false });
    const started = Date.now();
    queue = queue.then(clear).then(
      () => answer(200, { ok: true, ms: Date.now() - started }),
      error => answer(500, { ok: false, error: String(error?.message ?? error) }),
    );
  });
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [udid, bundleId, runPid] = process.argv.slice(2);
  if (!udid || !bundleId || !runPid) {
    console.error('Usage: node scripts/lib/sim-clear.mjs <udid> <bundle-id> <run-pid>');
    process.exit(2);
  }
  const time = () => new Date().toTimeString().slice(0, 8);
  const clear = async () => {
    const started = Date.now();
    try {
      await clearApp(udid, bundleId);
      console.error(`${time()} ${bundleId} cleared (${Date.now() - started} ms)`);
    } catch (error) {
      console.error(`${time()} ${bundleId} not cleared: ${error.message}`);
      throw error;
    }
  };
  const token = crypto.randomBytes(16).toString('hex');
  const server = clearServer(clear, token);
  server.listen(0, '127.0.0.1', () => {
    process.stdout.write(`http://127.0.0.1:${server.address().port}/clear/${token}\n`);
  });
  // Ends with the run, also when the run ends early.
  setInterval(() => {
    try {
      process.kill(Number(runPid), 0);
    } catch {
      process.exit(0);
    }
  }, 2000);
}
