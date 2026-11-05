// Real crashes in a run, apart from failed steps: the app's own crashes (React
// Native shutting its screens down included), freezes (ANR) and low-memory
// kills in each flow's device log (on Android
// Maestro keeps artifacts/<time>/<flow>/logs/device-logcat.txt, which
// scripts/lib/artifacts.sh gzips), the test device going away during the run
// (device-events.txt, written by scripts/run-ios-tests.sh) and, on the iOS
// simulator, the app's crash reports (.ips) that macOS writes while the run
// goes. The test's own clean starts (Maestro's clearState, pm clear, the
// simulator's clear by scripts/lib/sim-clear.mjs, stopApp, a permission
// revoked) kill the app too and never count. The iOS simulator's own
// services crash too (on iOS 27.0 AppIntentsLiveEntityService and
// intelligencetasksd, every few seconds, in Apple's XPC code): those are kept
// apart, in system-crashes.json, as a note that they are not the app.
//
// Usage:
//   node scripts/lib/crashes.mjs collect <run-dir> <app-id> [<started-ms>] [<maestro-log>…]
//     writes <run-dir>/crashes.json and each event's full log to <run-dir>/crashes/,
//     and the simulator's own crashes to <run-dir>/system-crashes.json
//   node scripts/lib/crashes.mjs count <run-dir>      prints the number of events
//   node scripts/lib/crashes.mjs markdown <run-dir>   prints the summary's section
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { flowsInLog, rerunFolders } from './rerun.mjs';

export const KIND_LABELS = {
  crash: 'Uygulama çöktü',
  native: 'Uygulama çöktü (yerel kod)',
  react: 'Uygulama çöktü (React Native arayüzü kapandı)',
  anr: 'Uygulama yanıt vermedi (ANR)',
  lowmemory: 'Bellek yetmediği için kapatıldı',
  device: 'Cihaz koşu sırasında koptu',
  driver: 'Test sürücüsü koptu',
};

// "11-04 01:13:41.897 I/ActivityManager(  681): Killing …", logcat's "time" format.
const LINE = /^(\d\d-\d\d) (\d\d:\d\d:\d\d)\.\d+\s+([VDIWEF])\/(.+?)\(\s*(\d+)\): ?(.*)$/;
const parse = raw => {
  const m = raw.match(LINE);
  return m ? { raw, time: m[2], tag: m[4].trim(), pid: m[5], msg: m[6] } : { raw, msg: '' };
};

// One report's lines: the first, then those after it that keep(line) takes,
// until nothing has matched for 30 lines (other processes write in between).
const block = (lines, start, keep, max = 80) => {
  const out = [lines[start]];
  let quiet = 0;
  for (let i = start + 1; i < lines.length && out.length < max && quiet < 30; i++) {
    if (keep(lines[i])) {
      out.push(lines[i]);
      quiet = 0;
    } else {
      quiet++;
    }
  }
  return out.map(line => line.raw);
};

// The app's crashes, freezes and low-memory kills in one Android device log.
export const androidEvents = (text, appId) => {
  const lines = text.split('\n').map(parse);
  const events = [];
  // The app's processes: "Start proc <pid>:<app>/…", or lines that name the app.
  const appPids = new Set(lines.filter(line => line.tag && (line.msg.includes(`Start proc `) ? line.msg.includes(`:${appId}/`) : line.msg.includes(appId))).map(line => line.msg.match(/Start proc (\d+):/)?.[1] ?? line.pid));
  const reactDown = new Set();
  lines.forEach((line, i) => {
    if (!line.tag) return;
    if (line.tag === 'AndroidRuntime' && line.msg.startsWith('FATAL EXCEPTION')) {
      // A Java, Kotlin or React Native (JavascriptException) crash: "Process: <app>, PID: …".
      const log = block(lines, i, other => other.tag === 'AndroidRuntime' && other.pid === line.pid);
      if (!log.some(raw => raw.includes(`Process: ${appId},`))) return;
      const exception = log.map(parse).find(other => /^[\w$.]+(Exception|Error)\b/.test(other.msg));
      events.push({ kind: 'crash', time: line.time, title: (exception?.msg ?? line.msg).slice(0, 240), log });
    } else if (line.tag === 'libc' && line.msg.startsWith('Fatal signal') && line.msg.includes(`(${appId})`)) {
      // A native crash, then its tombstone from crash_dump/DEBUG.
      const log = block(lines, i, other => other.tag === 'DEBUG' || other.tag.startsWith('crash_dump'), 120);
      events.push({ kind: 'native', time: line.time, title: line.msg.replace(/,? (fault addr|in tid).*$/, ''), log });
    } else if (line.tag === 'ActivityManager' && line.msg.startsWith(`ANR in ${appId}`)) {
      const log = block(lines, i, other => other.tag === 'ActivityManager' && other.pid === line.pid, 40);
      const reason = log.map(parse).find(other => other.msg.startsWith('Reason:'));
      events.push({ kind: 'anr', time: line.time, title: (reason?.msg ?? line.msg).slice(0, 240), log });
    } else if (line.tag.endsWith('BridgelessReact') && line.msg.includes('handleHostException(message = ') && appPids.has(line.pid) && !reactDown.has(line.pid)) {
      // React Native's host met an exception it cannot recover from (e.g. a native
      // module throwing): it destroys the React instance, the app's screens are
      // gone and the process stays, so no FATAL EXCEPTION is written.
      // Other lines (Reanimated's stack traces) can come in between.
      const destroyed = lines.slice(i + 1, i + 3000).some(other => other.pid === line.pid && other.msg.includes('Starting React Native destruction'));
      if (!destroyed) return;
      reactDown.add(line.pid);
      const log = block(lines, i, other => other.pid === line.pid && /BridgelessReact|ReactHost|SurfaceMountingManager/.test(other.tag), 40);
      const message = line.msg.match(/handleHostException\(message = "(.*)"\)/)?.[1] ?? line.msg;
      events.push({ kind: 'react', time: line.time, title: message.slice(0, 240), log });
    } else if ((line.tag === 'lmkd' || line.tag === 'lowmemorykiller') && /kill/i.test(line.msg) && line.msg.includes(`'${appId}'`)) {
      events.push({ kind: 'lowmemory', time: line.time, title: line.msg.slice(0, 240), log: [line.raw] });
    }
  });
  return events;
};

// Maestro losing its driver on the device (iOS: "Device became unreachable",
// Android: "Device server died"), from Maestro's own log of the run
// (~/.maestro/tests/<time>/maestro.log): one event where it first happened,
// with the number of flows it failed; every flow after it fails within seconds.
// rerun: the run ran those flows again (scripts/lib/rerun.mjs).
export const driverEvents = (text, rerun = false) => {
  const lost = flowsInLog(text).filter(flow => flow.drop);
  if (!lost.length) return [];
  const { name, drop } = lost[0];
  const outcome = rerun ? `${lost.length} test bundan etkilendi, yeniden koşuldu` : `bu yüzden ${lost.length} test kaldı`;
  return [{ kind: 'driver', time: drop.time, flow: name, title: `${drop.message.slice(0, 200)}; ${outcome}`, log: [drop.raw], failed: lost.length }];
};

// When each flow began, from Maestro's own logs ("HH:MM:SS.mmm … Running flow
// <name>"), and the flow that was running at a time: the last one begun by then.
export const flowTimeline = texts =>
  texts
    .flatMap(text => [...text.matchAll(/^(\d\d:\d\d:\d\d)\.\d+ .*Running flow (.+)$/gm)].map(m => ({ time: m[1], flow: m[2].trim().normalize('NFC') })))
    .sort((a, b) => a.time.localeCompare(b.time));
export const flowAt = (timeline, time) => (time ? timeline.filter(entry => entry.time <= time).at(-1)?.flow ?? null : null);

// device-events.txt: "HH:MM:SS down" when the device stopped answering, "HH:MM:SS up" when it came back.
export const deviceEvents = (text, deviceName) => {
  const events = [];
  for (const raw of text.split('\n')) {
    const m = raw.match(/^(\d\d:\d\d:\d\d) (down|up)\b/);
    if (m?.[2] === 'down') events.push({ kind: 'device', time: m[1], title: `${deviceName} yanıt vermiyor ya da kapandı`, log: [raw] });
    if (m?.[2] === 'up' && events.length) {
      events.at(-1).log.push(raw);
      events.at(-1).title = `${deviceName} ${events.at(-1).time}'de koptu, ${m[1]}'de geri geldi`;
    }
  }
  return events;
};

// This Mac's crash reports (.ips): an app on the iOS simulator is a process of
// the Mac. macOS moves a report into Retired/ minutes after writing it, so a
// run looks in both; names sort by time.
const DIAGNOSTIC_REPORTS = path.join(os.homedir(), 'Library', 'Logs', 'DiagnosticReports');
const reportFiles = dir =>
  [dir, path.join(dir, 'Retired')].flatMap(folder => {
    try {
      return fs.readdirSync(folder).filter(name => name.endsWith('.ips')).map(name => path.join(folder, name));
    } catch {
      return [];
    }
  });

// The app's crash reports since the run began.
export const iosEvents = (appId, startedMs, dir = DIAGNOSTIC_REPORTS, endMs = Infinity) => {
  const events = [];
  for (const file of reportFiles(dir)) {
    if (fs.statSync(file).mtimeMs < startedMs) continue;
    const text = fs.readFileSync(file, 'utf8');
    const newline = text.indexOf('\n');
    let head;
    let body = {};
    try {
      head = JSON.parse(text.slice(0, newline));
      body = JSON.parse(text.slice(newline + 1));
    } catch {
      if (!head) continue;
    }
    // A simulated report (is_simulated: libxpc's fault on a misused API) leaves the
    // process running: not a crash; simulatorCrashes() notes it.
    if (head.bundleID !== appId || head.is_simulated || reportTime(head) < startedMs || reportTime(head) > endMs) continue;
    const exception = body.exception ? `${body.exception.type ?? ''}${body.exception.signal ? ` (${body.exception.signal})` : ''}` : head.name;
    const indicator = body.termination?.indicator ? `: ${body.termination.indicator}` : '';
    const time = String(head.timestamp ?? '').match(/\d\d:\d\d:\d\d/)?.[0] ?? '';
    events.push({ kind: 'crash', time, title: `${exception}${indicator}`.slice(0, 240), log: text.split('\n'), ips: true });
  }
  return events;
};

// An .ips report's own time ("2026-11-04 01:46:57.00 +0300") in ms; when the
// report has none, Infinity, and its file's time alone decides.
const reportTime = head => {
  const m = String(head.timestamp ?? '').match(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)(?:\.\d+)? ([+-]\d\d)(\d\d)$/);
  return m ? Date.parse(`${m[1]}T${m[2]}${m[3]}:${m[4]}`) : Infinity;
};

// The iOS simulator's own processes that crashed since the run began, one entry
// per process with its count and one report kept: macOS names the simulator in
// each report's coalition ("com.apple.CoreSimulator.SimDevice.<udid>").
export const simulatorCrashes = (udid, appId, startedMs, dir = DIAGNOSTIC_REPORTS, endMs = Infinity) => {
  const byProcess = new Map();
  for (const file of reportFiles(dir).sort((a, b) => path.basename(a).localeCompare(path.basename(b)))) {
    if (fs.statSync(file).mtimeMs < startedMs) continue;
    const text = fs.readFileSync(file, 'utf8');
    const newline = text.indexOf('\n');
    let head;
    let body;
    try {
      head = JSON.parse(text.slice(0, newline));
      body = JSON.parse(text.slice(newline + 1));
    } catch {
      continue;
    }
    // The app's own reports are crashes (iosEvents), unless simulated: a fault
    // report of Apple's code that leaves the app running.
    if ((head.bundleID === appId && !head.is_simulated) || body.coalitionName !== `com.apple.CoreSimulator.SimDevice.${udid}`) continue;
    // macOS touches older reports again, so the report's own time decides.
    if (reportTime(head) < startedMs || reportTime(head) > endMs) continue;
    const procName = head.app_name ?? head.name ?? body.procName ?? '?';
    const process = head.is_simulated ? `${procName} (uyarı raporu, kapanmadı)` : procName;
    const time = String(head.timestamp ?? '').match(/\d\d:\d\d:\d\d/)?.[0] ?? '';
    const entry = byProcess.get(process) ?? { process, count: 0, first: time, last: time, title: '', file: path.basename(file), text };
    entry.count += 1;
    entry.last = time || entry.last;
    entry.title = `${body.exception?.type ?? ''}${body.exception?.signal ? ` (${body.exception.signal})` : ''}${body.termination?.indicator ? `: ${body.termination.indicator}` : ''}`;
    byProcess.set(process, entry);
  }
  return [...byProcess.values()].sort((a, b) => b.count - a.count);
};

const walk = dir => {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap(entry => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));
};

const readInfo = file => {
  const info = {};
  try {
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const at = line.indexOf('=');
      if (at > 0) info[line.slice(0, at)] = line.slice(at + 1);
    }
  } catch {}
  return info;
};

const DEVICE_NAMES = { 'simulator:android': 'Emülatör', 'simulator:ios': 'iOS simülatörü', 'physical:android': 'Telefon', 'physical:ios': 'iPhone' };

// Finds the run's events and writes them: crashes.json for the summary and the
// dashboard, and one file per event in crashes/ with its full log.
// endMs: only to collect a past run again (CRASHES_UNTIL), so that later reports stay out.
export const collect = (runDir, appId, startedMs = 0, maestroLogs = [], endMs = Infinity) => {
  const target = readInfo(path.join(runDir, 'target.txt'));
  const build = readInfo(path.join(runDir, 'build-info.txt'));
  const deviceName = DEVICE_NAMES[`${target.kind}:${target.platform}`] ?? 'Cihaz';
  const events = [];
  const seen = new Set();
  for (const file of walk(path.join(runDir, 'artifacts')).filter(name => /[/\\]logs[/\\]device-logcat\.txt(\.gz)?$/.test(name))) {
    // artifacts/<time>/<flow>/logs/device-logcat.txt: the flow is the folder above logs/.
    const flow = path.basename(path.dirname(path.dirname(file))).normalize('NFC');
    let data = fs.readFileSync(file);
    if (file.endsWith('.gz')) data = zlib.gunzipSync(data);
    for (const event of androidEvents(data.toString('utf8'), appId)) {
      const key = `${event.kind} ${event.time} ${event.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      events.push({ ...event, flow });
    }
  }
  try {
    events.push(...deviceEvents(fs.readFileSync(path.join(runDir, 'device-events.txt'), 'utf8'), deviceName).map(event => ({ ...event, flow: null })));
  } catch {}
  const read = file => {
    try {
      return fs.readFileSync(file, 'utf8');
    } catch {
      return '';
    }
  };
  const logs = maestroLogs.map(read);
  // The Maestro runs whose lost flows the run ran again: its log names their folders.
  const reran = rerunFolders(read(path.join(runDir, 'maestro.log')));
  maestroLogs.forEach((file, i) => events.push(...driverEvents(logs[i], reran.has(path.basename(path.dirname(file))))));
  if (target.platform === 'ios' && target.kind === 'simulator' && startedMs) {
    events.push(...iosEvents(appId, startedMs, DIAGNOSTIC_REPORTS, endMs).map(event => ({ ...event, flow: null })));
  }
  // An event with a time but no flow (the device, the iOS simulator's reports):
  // the flow Maestro was running then.
  const timeline = flowTimeline(logs);
  for (const event of events) event.flow ??= flowAt(timeline, event.time);
  events.sort((a, b) => a.time.localeCompare(b.time));

  const crashDir = path.join(runDir, 'crashes');
  fs.rmSync(crashDir, { recursive: true, force: true });
  fs.rmSync(path.join(runDir, 'crashes.json'), { force: true });
  fs.rmSync(path.join(runDir, 'system-crashes.json'), { force: true });
  // The simulator's own crashes: one report kept per process, apart from the app's.
  const onSimulator = target.platform === 'ios' && target.kind === 'simulator' && target.serial && startedMs;
  const system = onSimulator ? simulatorCrashes(target.serial, appId, startedMs, DIAGNOSTIC_REPORTS, endMs) : [];
  if (system.length) {
    fs.mkdirSync(crashDir, { recursive: true });
    const notes = system.map(({ text, file, ...entry }) => {
      fs.writeFileSync(path.join(crashDir, `system-${file}`), text);
      return { ...entry, file: `crashes/system-${file}` };
    });
    fs.writeFileSync(path.join(runDir, 'system-crashes.json'), `${JSON.stringify(notes, null, 2)}\n`);
  }
  if (!events.length) return [];
  fs.mkdirSync(crashDir, { recursive: true });
  const records = events.map((event, i) => {
    const file = `crashes/${i + 1}-${event.kind}.${event.ips ? 'ips' : 'txt'}`;
    const head = [
      `Tür: ${KIND_LABELS[event.kind]}`,
      `Test: ${event.flow ?? 'koşu sırasında'}`,
      `Saat: ${event.time || '?'}`,
      `Koşu: ${path.basename(runDir)}`,
      `Paket: ${build.version ?? '?'}${build.commit ? ` (${build.commit})` : ''}`,
      `Cihaz: ${[deviceName, target.model, target.os].filter(Boolean).join(', ')}`,
      '',
    ];
    // An .ips stays as macOS wrote it, so Xcode and the console still open it.
    fs.writeFileSync(path.join(runDir, file), event.ips ? event.log.join('\n') : [...head, ...event.log].join('\n') + '\n');
    return {
      kind: event.kind,
      label: KIND_LABELS[event.kind],
      flow: event.flow,
      time: event.time,
      title: event.title,
      file,
      excerpt: event.log.slice(0, 14).map(line => line.slice(0, 300)),
    };
  });
  fs.writeFileSync(path.join(runDir, 'crashes.json'), `${JSON.stringify(records, null, 2)}\n`);
  return records;
};

// The run's events as collect() wrote them; none for a run before this or without any.
export const readCrashes = runDir => {
  try {
    const records = JSON.parse(fs.readFileSync(path.join(runDir, 'crashes.json'), 'utf8'));
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
};

// The simulator's own crashes as collect() wrote them (system-crashes.json).
export const readSystemCrashes = runDir => {
  try {
    const notes = JSON.parse(fs.readFileSync(path.join(runDir, 'system-crashes.json'), 'utf8'));
    return Array.isArray(notes) ? notes : [];
  } catch {
    return [];
  }
};

export const systemMarkdown = notes => {
  if (!notes.length) return '';
  return [
    '',
    '## Simülatörün kendi çökmeleri',
    '',
    "Uygulama çökmesi değil: iOS simülatörünün kendi servisleri koşu sırasında çöktü ve yeniden başladı, ya da iOS Apple'ın kendi kodunda bir yanlış kullanımı \"uyarı raporu\" olarak yazdı (o süreç kapanmadı). Testleri etkilemedikçe yok sayılabilir; her birinden bir rapor `crashes/` klasöründe.",
    '',
    '| Servis | Kaç kez | İlk–son | Hata |',
    '|---|---|---|---|',
    ...notes.map(note => `| ${note.process} | ${note.count} | ${note.first}–${note.last} | ${note.title} |`),
  ].join('\n');
};

export const crashesMarkdown = records => {
  if (!records.length) return '';
  const cell = text => String(text ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
  return [
    '',
    '## Çökmeler',
    '',
    "Test kalmalarından ayrı: uygulamanın kendi çökmeleri, donmaları ve cihazın kopması. Her birinin tam kaydı `crashes/` klasöründe.",
    '',
    '| Ne oldu | Test | Saat | Ayrıntı | Kayıt |',
    '|---|---|---|---|---|',
    ...records.map(record => `| ${record.label} | ${cell(record.flow ?? 'koşu sırasında')} | ${record.time || '?'} | ${cell(record.title)} | \`${record.file}\` |`),
  ].join('\n');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, runDir, appId, startedMs, ...maestroLogs] = process.argv.slice(2);
  if (command === 'collect' && runDir && appId) {
    const records = collect(runDir, appId, Number(startedMs) || 0, maestroLogs, Number(process.env.CRASHES_UNTIL) || Infinity);
    if (records.length) console.log(`Çökme: ${records.length} (ayrıntı: ${path.join(runDir, 'crashes.json')})`);
  } else if (command === 'count' && runDir) {
    console.log(readCrashes(runDir).length);
  } else if (command === 'markdown' && runDir) {
    const text = crashesMarkdown(readCrashes(runDir)) + systemMarkdown(readSystemCrashes(runDir));
    if (text) console.log(text);
  } else {
    console.error('Usage: node scripts/lib/crashes.mjs collect <run-dir> <app-id> [<started-ms>] [<maestro-log>…] | count <run-dir> | markdown <run-dir>');
    process.exit(1);
  }
}
