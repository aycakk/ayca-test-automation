// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { finalResults, flowName, flowsInLog, lostFlows, rerunFolders, rerunLines, rerunMarkdown, reruns } from '../lib/rerun.mjs';

const RERUN = fileURLToPath(new URL('../lib/rerun.mjs', import.meta.url));

// Maestro's own log of a run that lost its driver in its second flow (iOS).
const IOS_LOG = [
  '02:57:09.462 [ INFO] maestro.orchestra.workspace.WorkspaceExecutionPlanner.plan: Created execution plan',
  '02:57:14.834 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Misafirin ana sayfası',
  '02:58:06.716 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Kayıtta kullanıcı adı kabul edilmiyor',
  '02:58:16.656 [ERROR] maestro.cli.runner.TestSuiteInteractor.runFlow: Failed to complete flow',
  'maestro.DeviceUnreachableException: Device became unreachable during viewHierarchy',
  '\tat maestro.drivers.IOSDriver.runDeviceCall(IOSDriver.kt:658)',
  'Caused by: maestro.DeviceUnreachableException: Device became unreachable during viewHierarchy',
  '02:58:16.665 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Misafir olarak devam et',
  '02:58:19.787 [ERROR] maestro.cli.runner.TestSuiteInteractor.runFlow: Failed to complete flow',
  'maestro.DeviceUnreachableException: Device became unreachable during viewHierarchy',
].join('\n');

const tempDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'rerun-'));
const writeFlow = (dir, file, header) => {
  const target = path.join(dir, file);
  fs.writeFileSync(target, `${header}---\n- launchApp\n`);
  return target;
};

test("the flows of Maestro's log, and those it lost to its driver", () => {
  assert.deepEqual(
    flowsInLog(IOS_LOG).map(flow => [flow.name, flow.time, flow.drop?.time ?? null, flow.drop?.message ?? null]),
    [
      ['Misafirin ana sayfası', '02:57:14', null, null],
      ['Kayıtta kullanıcı adı kabul edilmiyor', '02:58:06', '02:58:16', 'Device became unreachable during viewHierarchy'],
      ['Misafir olarak devam et', '02:58:16', '02:58:19', 'Device became unreachable during viewHierarchy'],
    ],
  );
  // Android names it "Device server died".
  const android = [
    '14:19:00.100 [ INFO] maestro.cli.runner.TestSuiteInteractor.runFlow:  Running flow Profil',
    '14:19:03.200 [ERROR] maestro.cli.runner.TestSuiteInteractor.runFlow: Failed to complete flow',
    "maestro.android.DeviceServerDiedException: Device server died during 'deviceInfo' on emulator-5554: StatusRuntimeException: UNAVAILABLE",
  ].join('\n');
  assert.equal(flowsInLog(android)[0].drop.time, '14:19:03');
  // A failed assertion is not the driver going away.
  assert.equal(flowsInLog('10:00:00.000 [ INFO] Running flow A\n10:00:05.000 [ INFO] Assertion is false: "X" is visible').at(0).drop, null);
});

test("a flow's name is its name: line, else its file name", () => {
  assert.equal(flowName('a/b/x.yaml', 'appId: ${APP_ID}\nname: Kayıtta boş e-posta reddediliyor\ntags:\n  - regression\n---\n- launchApp\n'), 'Kayıtta boş e-posta reddediliyor');
  assert.equal(flowName('a/b/x.yaml', "appId: x\nname: 'Tırnaklı ad'\n---\n"), 'Tırnaklı ad');
  // A name: further down, in a step, is not the flow's.
  assert.equal(flowName('a/b/signin-screen.yaml', 'appId: x\n---\n- runFlow:\n    name: iç adım\n'), 'signin-screen');
  // Decomposed letters (as macOS may write them) compare as composed.
  assert.equal(flowName('x.yaml', 'name: Geçersiz\n---\n'), 'Geçersiz');
});

test('the lost flows are found among the files the Maestro run was given', () => {
  const dir = tempDir();
  const files = [
    writeFlow(dir, 'home.yaml', 'name: Misafirin ana sayfası\n'),
    writeFlow(dir, 'register.yaml', 'name: Kayıtta kullanıcı adı kabul edilmiyor\n'),
    writeFlow(dir, 'guest.yaml', 'name: Misafir olarak devam et\n'),
  ];
  assert.deepEqual(lostFlows(files, [IOS_LOG]), [
    { name: 'Kayıtta kullanıcı adı kabul edilmiyor', file: files[1] },
    { name: 'Misafir olarak devam et', file: files[2] },
  ]);
  // A lost flow that is not among the files cannot run again.
  assert.deepEqual(lostFlows([files[0], files[2]], [IOS_LOG]), [{ name: 'Misafir olarak devam et', file: files[2] }]);
  fs.rmSync(dir, { recursive: true });
});

// The run's log after a rerun of two flows; the second fails again.
const RUN_LOG = [
  'Waiting for flows to complete...',
  '[Passed] Misafirin ana sayfası (30s)',
  '[Failed] Kayıtta kullanıcı adı kabul edilmiyor (10s)',
  '[Failed] Misafir olarak devam et (3s)',
  '[Failed] Giriş ekranı (41s) (Assertion is false: "Giriş Yap" is visible)',
  '3/4 Flows Failed',
  ...rerunLines(
    [{ name: 'Kayıtta kullanıcı adı kabul edilmiyor' }, { name: 'Misafir olarak devam et' }],
    ['2026-11-04_025708'],
  ),
  'Waiting for flows to complete...',
  '[Passed] Kayıtta kullanıcı adı kabul edilmiyor (25s)',
  '[Failed] Misafir olarak devam et (44s) (Element not found: Text matching regex: Keşfet)',
  '1/2 Flow Failed',
].join('\n');

test('a rerun line takes the place of the failure it reran, the new result counts', () => {
  assert.deepEqual(finalResults(RUN_LOG), [
    '[Passed] Misafirin ana sayfası (30s)',
    '[Failed] Giriş ekranı (41s) (Assertion is false: "Giriş Yap" is visible)',
    '[Passed] Kayıtta kullanıcı adı kabul edilmiyor (25s)',
    '[Failed] Misafir olarak devam et (44s) (Element not found: Text matching regex: Keşfet)',
  ]);
  assert.deepEqual(reruns(RUN_LOG), [
    { name: 'Kayıtta kullanıcı adı kabul edilmiyor', status: 'pass' },
    { name: 'Misafir olarak devam et', status: 'fail' },
  ]);
  assert.deepEqual([...rerunFolders(RUN_LOG)], ['2026-11-04_025708']);
  // Without a rerun the log is its results.
  assert.deepEqual(finalResults('[Passed] A (1s)\n[Failed] B (2s)\n'), ['[Passed] A (1s)', '[Failed] B (2s)']);
});

test('a rerun that reported nothing leaves the failure, and repetitions stay apart', () => {
  // The new run stopped before the flow: its first failure stands.
  const stopped = ['[Failed] A (3s)', ...rerunLines([{ name: 'A' }], ['f']), 'Waiting for flows to complete...'].join('\n');
  assert.deepEqual(finalResults(stopped), ['[Failed] A (3s)']);
  assert.deepEqual(reruns(stopped), [{ name: 'A', status: null }]);
  // REPEAT=2: the rerun of the first repetition does not take the second's result.
  const repeated = [
    'Tekrar 1/2',
    '[Failed] A (3s)',
    ...rerunLines([{ name: 'A' }], ['f']),
    'Tekrar 2/2',
    '[Passed] A (20s)',
  ].join('\n');
  assert.deepEqual(finalResults(repeated), ['[Failed] A (3s)', '[Passed] A (20s)']);
  const both = ['Tekrar 1/2', '[Failed] A (3s)', '[Yeniden] A', '[Passed] A (21s)', 'Tekrar 2/2', '[Passed] A (20s)'].join('\n');
  assert.deepEqual(finalResults(both), ['[Passed] A (21s)', '[Passed] A (20s)']);
});

test("the summary's section lists the flows run again with their new results", () => {
  const text = rerunMarkdown(RUN_LOG);
  assert.match(text, /^## Yeniden koşulanlar$/m);
  assert.match(text, /Bu 2 test yeni bir Maestro oturumunda bir kez daha koşuldu \(geçen 1, kalan 1\)/);
  assert.match(text, /^- Kayıtta kullanıcı adı kabul edilmiyor: geçti$/m);
  assert.match(text, /^- Misafir olarak devam et: \*\*kaldı\*\*$/m);
  assert.equal(rerunMarkdown('[Passed] A (1s)'), '');
});

test('the lost command prints the log lines and writes the files to run again', () => {
  const dir = tempDir();
  const files = [writeFlow(dir, 'home.yaml', 'name: Misafirin ana sayfası\n'), writeFlow(dir, 'guest.yaml', 'name: Misafir olarak devam et\n')];
  const list = path.join(dir, 'flows.txt');
  const out = path.join(dir, 'lost.txt');
  const logDir = path.join(dir, '2026-11-04_025708');
  fs.mkdirSync(logDir);
  fs.writeFileSync(path.join(logDir, 'maestro.log'), IOS_LOG);
  fs.writeFileSync(list, files.join('\n') + '\n');
  const run = spawnSync(process.execPath, [RERUN, 'lost', list, out, path.join(logDir, 'maestro.log')], { encoding: 'utf8' });
  assert.equal(run.status, 0);
  assert.equal(run.stdout, 'Test sürücüsü koptu: 1 test yeniden koşuluyor (Maestro kaydı 2026-11-04_025708)\n[Yeniden] Misafir olarak devam et\n');
  assert.equal(fs.readFileSync(out, 'utf8'), `${files[1]}\n`);
  // Nothing lost: no lines, an empty list.
  fs.writeFileSync(path.join(logDir, 'maestro.log'), '10:00:00.000 [ INFO] Running flow Misafirin ana sayfası\n');
  const quiet = spawnSync(process.execPath, [RERUN, 'lost', list, out, path.join(logDir, 'maestro.log')], { encoding: 'utf8' });
  assert.equal(quiet.stdout, '');
  assert.equal(fs.readFileSync(out, 'utf8'), '');
  fs.rmSync(dir, { recursive: true });
});
