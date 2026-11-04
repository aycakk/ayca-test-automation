// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { androidEvents, collect, crashesMarkdown, deviceEvents, driverEvents, flowAt, flowTimeline, iosEvents, readCrashes, simulatorCrashes, systemMarkdown } from '../lib/crashes.mjs';

const APP = 'com.yeshan.medifinder';
const LOG = [
  '--------- beginning of system',
  // The test's own clean start: never a crash.
  `11-04 01:13:41.897 I/ActivityManager(  681): Force stopping ${APP} appid=10406 user=0: clear data`,
  `11-04 01:13:41.900 I/ActivityManager(  681): Killing 22222:${APP}/u0a406 (adj 0): stop ${APP} due to clear data`,
  `11-04 01:14:02.100 I/ActivityManager(  681): Killing 22300:${APP}/u0a406 (adj 0): permissions revoked`,
  // Another app's crash: not ours.
  '11-04 01:14:10.000 E/AndroidRuntime( 3000): FATAL EXCEPTION: main',
  '11-04 01:14:10.001 E/AndroidRuntime( 3000): Process: com.google.android.gms, PID: 3000',
  '11-04 01:14:10.002 E/AndroidRuntime( 3000): java.lang.IllegalStateException: not ours',
  // Our crash, with another process writing in between.
  '11-04 01:15:20.500 E/AndroidRuntime(23254): FATAL EXCEPTION: mqt_v_js',
  `11-04 01:15:20.501 E/AndroidRuntime(23254): Process: ${APP}, PID: 23254`,
  '11-04 01:15:20.502 I/chatty  (  681): uid=1000 expire 3 lines',
  "11-04 01:15:20.503 E/AndroidRuntime(23254): com.facebook.react.common.JavascriptException: TypeError: Cannot read property 'id' of undefined",
  '11-04 01:15:20.504 E/AndroidRuntime(23254): \tat com.facebook.react.modules.core.ExceptionsManagerModule.reportException(ExceptionsManagerModule.kt:52)',
  // A native crash and its tombstone.
  `11-04 01:16:00.000 F/libc    (23763): Fatal signal 11 (SIGSEGV), code 1 (SEGV_MAPERR), fault addr 0x0 in tid 23800 (mqt_js), pid 23763 (${APP})`,
  '11-04 01:16:00.200 F/DEBUG   (23900): *** *** *** *** *** *** *** *** *** *** *** *** *** *** *** ***',
  `11-04 01:16:00.201 F/DEBUG   (23900): pid: 23763, tid: 23800, name: mqt_js  >>> ${APP} <<<`,
  // A freeze.
  `11-04 01:17:00.000 E/ActivityManager(  681): ANR in ${APP} (${APP}/.MainActivity)`,
  '11-04 01:17:00.001 E/ActivityManager(  681): PID: 24289',
  '11-04 01:17:00.002 E/ActivityManager(  681): Reason: Input dispatching timed out',
  // A low-memory kill.
  `11-04 01:18:00.000 I/lmkd    (  300): Kill '${APP}' (24742), uid 10406, oom_score_adj 0 to free 250000kB rss`,
].join('\n');

test('the app\'s crashes, freezes and kills are found, the test\'s clean starts are not', () => {
  const events = androidEvents(LOG, APP);
  assert.deepEqual(
    events.map(event => [event.kind, event.time]),
    [
      ['crash', '01:15:20'],
      ['native', '01:16:00'],
      ['anr', '01:17:00'],
      ['lowmemory', '01:18:00'],
    ],
  );
  assert.equal(events[0].title, "com.facebook.react.common.JavascriptException: TypeError: Cannot read property 'id' of undefined");
  assert.equal(events[0].log.length, 4);
  assert.equal(events[1].title, 'Fatal signal 11 (SIGSEGV), code 1 (SEGV_MAPERR)');
  assert.equal(events[1].log.length, 3);
  assert.equal(events[2].title, 'Reason: Input dispatching timed out');
});

test("React Native shutting the app's screens down is a crash, though the process stays", () => {
  const log = [
    `11-04 13:51:04.243 I/ActivityManager(  681): Start proc 9115:${APP}/u0a453 for next-top-activity {${APP}/${APP}.MainActivity}`,
    `11-04 13:51:40.552 W/unknown:BridgelessReact( 9115): ReactHost{0}.handleHostException(message = "Must call 'initWithContext' before 'login'")`,
    `11-04 13:51:40.554 W/unknown:BridgelessReact( 9115): ReactHost{0}.handleHostException(message = "Must call 'initWithContext' before use")`,
    // Reanimated's stack traces can come in between.
    ...Array.from({ length: 80 }, () => '11-04 13:51:40.555 W/Reanimated( 9115): \tat com.swmansion.reanimated.NativeProxy.synchronouslyUpdateUIProps(NativeProxy.kt:253)'),
    '11-04 13:51:40.557 W/unknown:BridgelessReact( 9115): ReactHost{0}.getOrCreateDestroyTask(): Starting React Native destruction',
    // Another app built with React Native: not ours.
    '11-04 13:52:00.000 W/unknown:BridgelessReact( 7000): ReactHost{0}.handleHostException(message = "other app")',
    '11-04 13:52:00.001 W/unknown:BridgelessReact( 7000): ReactHost{0}.getOrCreateDestroyTask(): Starting React Native destruction',
  ].join('\n');
  assert.deepEqual(
    androidEvents(log, APP).map(({ kind, time, title }) => [kind, time, title]),
    [['react', '13:51:40', "Must call 'initWithContext' before 'login'"]],
  );
  // An exception the host gets over (no destruction after it) is not one.
  assert.deepEqual(androidEvents(log.split('\n').filter(line => !line.includes('destruction')).join('\n'), APP), []);
});

test('the device going away and coming back is one event', () => {
  const events = deviceEvents('01:10:05 down\n01:11:40 up\n01:15:00 down\n', 'Emülatör');
  assert.deepEqual(
    events.map(event => [event.time, event.title]),
    [
      ['01:10:05', "Emülatör 01:10:05'de koptu, 01:11:40'de geri geldi"],
      ['01:15:00', 'Emülatör yanıt vermiyor ya da kapandı'],
    ],
  );
});

test('collect writes crashes.json and one log per event, the summary reads them', () => {
  const run = fs.mkdtempSync(path.join(os.tmpdir(), 'crashes-'));
  const logs = path.join(run, 'artifacts', '2026-11-04_010632', 'Misafir olarak devam et', 'logs');
  fs.mkdirSync(logs, { recursive: true });
  fs.writeFileSync(path.join(logs, 'device-logcat.txt.gz'), zlib.gzipSync(LOG));
  fs.writeFileSync(path.join(run, 'target.txt'), 'platform=android\nkind=simulator\nmodel=MF_QA_Pixel\nos=Android 16\n');
  fs.writeFileSync(path.join(run, 'build-info.txt'), 'version=1.6.6 (248)\ncommit=9ad24e77\n');
  fs.writeFileSync(path.join(run, 'device-events.txt'), '01:19:00 down\n');

  const records = collect(run, APP);
  assert.equal(records.length, 5);
  assert.deepEqual(records[0], { ...records[0], kind: 'crash', flow: 'Misafir olarak devam et', file: 'crashes/1-crash.txt' });
  assert.equal(records.at(-1).kind, 'device');
  assert.equal(records.at(-1).flow, null);
  const first = fs.readFileSync(path.join(run, 'crashes', '1-crash.txt'), 'utf8');
  assert.match(first, /^Tür: Uygulama çöktü\nTest: Misafir olarak devam et\nSaat: 01:15:20\n/);
  assert.match(first, /Cihaz: Emülatör, MF_QA_Pixel, Android 16/);
  assert.deepEqual(readCrashes(run), records);
  assert.match(crashesMarkdown(records), /\| Uygulama çöktü \| Misafir olarak devam et \| 01:15:20 \|/);

  // A run without events leaves nothing behind, also after an earlier collect.
  fs.rmSync(path.join(run, 'artifacts'), { recursive: true });
  fs.rmSync(path.join(run, 'device-events.txt'));
  assert.deepEqual(collect(run, APP), []);
  assert.equal(fs.existsSync(path.join(run, 'crashes')), false);
  assert.deepEqual(readCrashes(run), []);
  assert.equal(crashesMarkdown([]), '');
  fs.rmSync(run, { recursive: true });
});

test("the simulator's own crashes are counted per process, apart from the app's", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ips-'));
  const UDID = '10CC9A8E-D592-4E02-BB2B-92F4CCA8C3FC';
  const ips = (name, bundleID, coalition, time) =>
    fs.writeFileSync(
      path.join(dir, name),
      `${JSON.stringify({ app_name: name.split('-')[0], bundleID, timestamp: `2026-11-04 ${time}.00 +0300` })}\n${JSON.stringify({ coalitionName: coalition, exception: { type: 'EXC_BREAKPOINT', signal: 'SIGTRAP' } })}`,
    );
  ips('intelligencetasksd-1.ips', 'com.apple.intelligencetasksd', `com.apple.CoreSimulator.SimDevice.${UDID}`, '01:47:58');
  ips('intelligencetasksd-2.ips', 'com.apple.intelligencetasksd', `com.apple.CoreSimulator.SimDevice.${UDID}`, '01:48:08');
  ips('AppIntentsLiveEntityService-1.ips', null, `com.apple.CoreSimulator.SimDevice.${UDID}`, '01:47:49');
  ips('MediFinder-1.ips', 'com.medifinder.dev', `com.apple.CoreSimulator.SimDevice.${UDID}`, '01:49:00');
  ips('maild-1.ips', 'com.apple.mail', 'com.apple.mail', '01:50:00');
  const notes = simulatorCrashes(UDID, 'com.medifinder.dev', 0, dir);
  assert.deepEqual(
    notes.map(({ process, count, first, last }) => [process, count, first, last]),
    [
      ['intelligencetasksd', 2, '01:47:58', '01:48:08'],
      ['AppIntentsLiveEntityService', 1, '01:47:49', '01:47:49'],
    ],
  );
  assert.match(systemMarkdown(notes.map(({ text, ...note }) => note)), /\| intelligencetasksd \| 2 \| 01:47:58–01:48:08 \| EXC_BREAKPOINT \(SIGTRAP\) \|/);
  fs.rmSync(dir, { recursive: true });
});

test("Maestro losing its driver is one event where it first happened, with the flows it failed", () => {
  const log = [
    '02:57:14.834 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Misafirin ana sayfası',
    '02:58:06.716 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Kayıtta kullanıcı adı kabul edilmiyor',
    '02:58:16.656 [ERROR] maestro.cli.runner.TestSuiteInteractor.runFlow: Failed to complete flow',
    'maestro.DeviceUnreachableException: Device became unreachable during viewHierarchy',
    '02:58:16.665 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Misafir olarak devam et',
    '02:58:19.787 [ERROR] maestro.cli.runner.TestSuiteInteractor.runFlow: Failed to complete flow',
    'maestro.DeviceUnreachableException: Device became unreachable during viewHierarchy',
    // The same failure again in its cause: still one flow.
    'Caused by: maestro.DeviceUnreachableException: Device became unreachable during viewHierarchy',
  ].join('\n');
  assert.deepEqual(
    driverEvents(log).map(({ kind, time, flow, title }) => [kind, time, flow, title]),
    [['driver', '02:58:16', 'Kayıtta kullanıcı adı kabul edilmiyor', 'Device became unreachable during viewHierarchy; bu yüzden 2 test kaldı']],
  );
  // The run ran those flows again (scripts/lib/rerun.mjs).
  assert.equal(driverEvents(log, true)[0].title, 'Device became unreachable during viewHierarchy; 2 test bundan etkilendi, yeniden koşuldu');
  assert.deepEqual(driverEvents('02:57:14.834 [ INFO] Running flow A'), []);

  // collect: the run's log names the Maestro log whose lost flows ran again.
  const run = fs.mkdtempSync(path.join(os.tmpdir(), 'crashes-'));
  const own = path.join(run, 'maestro-tests', '2026-11-04_025708');
  const again = path.join(run, 'maestro-tests', '2026-11-04_025900');
  fs.mkdirSync(own, { recursive: true });
  fs.mkdirSync(again, { recursive: true });
  fs.writeFileSync(path.join(own, 'maestro.log'), log);
  fs.writeFileSync(path.join(again, 'maestro.log'), log.replaceAll('02:58', '02:59'));
  fs.writeFileSync(path.join(run, 'target.txt'), 'platform=ios\nkind=simulator\n');
  fs.writeFileSync(path.join(run, 'maestro.log'), '[Failed] Misafir olarak devam et (3s)\nTest sürücüsü koptu: 2 test yeniden koşuluyor (Maestro kaydı 2026-11-04_025708)\n[Yeniden] Misafir olarak devam et\n');
  const records = collect(run, APP, 0, [path.join(own, 'maestro.log'), path.join(again, 'maestro.log')]);
  // The rerun's own drop is not run again: those flows stay failed.
  assert.deepEqual(
    records.map(record => [record.time, record.title]),
    [
      ['02:58:16', 'Device became unreachable during viewHierarchy; 2 test bundan etkilendi, yeniden koşuldu'],
      ['02:59:16', 'Device became unreachable during viewHierarchy; bu yüzden 2 test kaldı'],
    ],
  );
  fs.rmSync(run, { recursive: true });
});

test('an event without a flow gets the flow Maestro was running then', () => {
  const timeline = flowTimeline([
    '03:03:23.141 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Sekme değişince e-posta kalıyor',
    '03:03:59.085 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Geçerli e-posta, boş şifre',
  ]);
  assert.equal(flowAt(timeline, '03:03:56'), 'Sekme değişince e-posta kalıyor');
  assert.equal(flowAt(timeline, '03:04:10'), 'Geçerli e-posta, boş şifre');
  assert.equal(flowAt(timeline, '03:00:00'), null);
  assert.equal(flowAt(timeline, ''), null);
});

test("a simulated report of the app (libxpc's fault) is a note, not a crash", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ips-'));
  const UDID = '73260079-1F8B-4462-A14F-57917BC64636';
  const write = (name, head) =>
    fs.writeFileSync(
      path.join(dir, name),
      `${JSON.stringify({ app_name: 'MediFinder', bundleID: 'com.medifinder.dev', timestamp: '2026-11-04 03:12:50.00 +0300', ...head })}\n${JSON.stringify({ coalitionName: `com.apple.CoreSimulator.SimDevice.${UDID}`, exception: { type: 'EXC_GUARD' }, termination: { indicator: 'XPC_EXIT_REASON_FAULT' } })}`,
    );
  write('MediFinder-fault.ips', { is_simulated: 1 });
  assert.deepEqual(iosEvents('com.medifinder.dev', 0, dir), []);
  assert.deepEqual(
    simulatorCrashes(UDID, 'com.medifinder.dev', 0, dir).map(({ process, count, title }) => [process, count, title]),
    [['MediFinder (uyarı raporu, kapanmadı)', 1, 'EXC_GUARD: XPC_EXIT_REASON_FAULT']],
  );
  // A real crash of the app stays a crash.
  write('MediFinder-crash.ips', { timestamp: '2026-11-04 03:13:00.00 +0300' });
  assert.deepEqual(iosEvents('com.medifinder.dev', 0, dir).map(event => [event.kind, event.time]), [['crash', '03:13:00']]);
  fs.rmSync(dir, { recursive: true });
});

test('reports macOS already moved into Retired/ are found too', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ips-'));
  fs.mkdirSync(path.join(dir, 'Retired'));
  fs.writeFileSync(
    path.join(dir, 'Retired', 'MediFinder-1.ips'),
    `${JSON.stringify({ app_name: 'MediFinder', bundleID: 'com.medifinder.dev', timestamp: '2026-11-04 03:13:00.00 +0300' })}\n{}`,
  );
  assert.deepEqual(iosEvents('com.medifinder.dev', 0, dir).map(event => event.time), ['03:13:00']);
  fs.rmSync(dir, { recursive: true });
});
