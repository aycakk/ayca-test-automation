// Flows lost to Maestro's driver, run once more. When Maestro's driver on the
// device stops answering (iOS: "Device became unreachable", Android: "Device
// server died"), the flow it was running fails, and so does every flow after
// it in that Maestro run, within seconds. scripts/run-ios-tests.sh then runs
// those flows once more in a new Maestro run, and writes before it, into the
// run's log:
//   Test sürücüsü koptu: <n> test yeniden koşuluyor (Maestro kaydı <folder>)
//   [Yeniden] <name>                         one line per flow
// Each [Yeniden] line takes the place of that flow's [Failed] line above it:
// the run's results (scripts/summarize-run.sh, the dashboard) count the new
// run's line instead, and the driver's crash record says the flows ran again
// (scripts/lib/crashes.mjs).
//
// Usage:
//   node scripts/lib/rerun.mjs lost <flows> <out> <maestro-log>…
//     <flows>: the files the Maestro run was given, one per line. Prints the
//     lines above for the flows its log (~/.maestro/tests/<folder>/maestro.log)
//     shows lost, nothing when none, and writes their files to <out>.
//   node scripts/lib/rerun.mjs results <run-log>
//     the run's [Passed] and [Failed] lines, without those a rerun replaced
//   node scripts/lib/rerun.mjs markdown <run-log>
//     the summary's section on the flows run again, nothing when none
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The flows of one Maestro log in the order they ran ("HH:MM:SS.mmm … Running
// flow <name>"), each with how it ended when Maestro lost its driver during
// it (drop: the time, the message and the log line), else drop null.
export const flowsInLog = text => {
  const flows = [];
  let time = '';
  for (const raw of text.split('\n')) {
    const stamp = raw.match(/^(\d\d:\d\d:\d\d)\.\d+ /);
    if (stamp) time = stamp[1];
    const running = raw.match(/Running flow (.+)$/);
    if (running) flows.push({ name: running[1].trim().normalize('NFC'), time, drop: null });
    const lost = raw.match(/(DeviceUnreachableException|DeviceServerDiedException): (.+)$/);
    const flow = flows.at(-1);
    if (lost && flow && !flow.drop) flow.drop = { time, message: lost[2].trim(), raw };
  }
  return flows;
};

// A flow's name as Maestro reports it: its "name:" above "---", else its file name.
export const flowName = (file, text = null) => {
  let body = text;
  try {
    body ??= fs.readFileSync(file, 'utf8');
  } catch {
    body = '';
  }
  const name = body.split(/^---\s*$/m)[0].match(/^name:\s*(.+?)\s*$/m)?.[1].replace(/^(['"])(.*)\1$/, '$2');
  return (name || path.basename(file).replace(/\.ya?ml$/, '')).normalize('NFC');
};

// The flows a Maestro run of the files lost, from its logs: those whose run
// ended with the driver gone, in the order they ran.
export const lostFlows = (files, texts) => {
  const byName = new Map(files.map(file => [flowName(file), file]));
  const lost = new Map();
  for (const text of texts) {
    for (const flow of flowsInLog(text)) {
      if (flow.drop && byName.has(flow.name)) lost.set(flow.name, byName.get(flow.name));
    }
  }
  return [...lost].map(([name, file]) => ({ name, file }));
};

const HEADER = /^Test sürücüsü koptu: \d+ test yeniden koşuluyor \(Maestro kaydı (.+)\)$/gm;
const RERUN = /^\[Yeniden\] (.+)$/;
const RESULT = /^\[(Passed|Failed)\] (.+?) \((\d+[hms](?: \d+[hms])*)\)(?: \(.*\))?$/;

// The lines the run's log gets before the new run; folders: those of the
// Maestro logs (~/.maestro/tests/<folder>) that show the flows lost.
export const rerunLines = (lost, folders) => [
  `Test sürücüsü koptu: ${lost.length} test yeniden koşuluyor (Maestro kaydı ${folders.join(', ')})`,
  ...lost.map(flow => `[Yeniden] ${flow.name}`),
];

// The folders of the Maestro logs whose lost flows the run ran again.
export const rerunFolders = text => new Set([...text.matchAll(HEADER)].flatMap(m => m[1].split(', ')));

// The log's result lines, rerun lines and the starts of repetitions (REPEAT).
const results = text =>
  text.split('\n').map(raw => {
    const line = raw.trimEnd();
    if (/^Tekrar \d+\/\d+$/.test(line)) return { line, round: true };
    const rerun = line.match(RERUN);
    if (rerun) return { line, rerun: rerun[1].trim().normalize('NFC') };
    const result = line.match(RESULT);
    return result ? { line, name: result[2].normalize('NFC'), failed: result[1] === 'Failed' } : null;
  });

// The new run's result of the flow a rerun line names: the first result of it
// below that line, before the next repetition starts.
const rerunResult = (entries, i) => {
  for (const other of entries.slice(i + 1)) {
    if (other?.round) return null;
    if (other?.name === entries[i].rerun) return other;
  }
  return null;
};

// The failure a rerun line takes the place of: the last [Failed] line of that
// flow above it, in the same repetition.
const lostResult = (entries, i, dropped) => {
  for (let j = i - 1; j >= 0; j--) {
    if (entries[j]?.round) return -1;
    if (entries[j]?.failed && entries[j].name === entries[i].rerun && !dropped.has(j)) return j;
  }
  return -1;
};

// The run's results: its [Passed] and [Failed] lines, without the failures
// that rerun lines replaced, once the new run reported those flows (else
// their failures stand).
export const finalResults = text => {
  const entries = results(text);
  const dropped = new Set();
  entries.forEach((entry, i) => {
    if (!entry?.rerun || !rerunResult(entries, i)) return;
    const at = lostResult(entries, i, dropped);
    if (at >= 0) dropped.add(at);
  });
  return entries.flatMap((entry, i) => (entry?.name && !dropped.has(i) ? [entry.line] : []));
};

// The flows run again, each with its result in the new run: pass, fail, or
// null when that run did not report it.
export const reruns = text => {
  const entries = results(text);
  return entries.flatMap((entry, i) => {
    if (!entry?.rerun) return [];
    const result = rerunResult(entries, i);
    return [{ name: entry.rerun, status: result ? (result.failed ? 'fail' : 'pass') : null }];
  });
};

export const rerunMarkdown = text => {
  const flows = reruns(text);
  if (!flows.length) return '';
  const count = status => flows.filter(flow => flow.status === status).length;
  const word = { pass: 'geçti', fail: '**kaldı**' };
  return [
    '',
    '## Yeniden koşulanlar',
    '',
    `Maestro'nun test sürücüsü cihazda koptu: o an koşan test ve ardından gelenler saniyeler içinde kaldı. Bu ${flows.length} test yeni bir Maestro oturumunda bir kez daha koşuldu (geçen ${count('pass')}, kalan ${count('fail')}); yukarıdaki sonuçları o koşudan. Kopmanın kaydı "Çökmeler"de.`,
    '',
    ...flows.map(flow => `- ${flow.name}: ${word[flow.status] ?? 'sonuç yok (yeniden koşu yarıda kaldı)'}`),
  ].join('\n');
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, ...args] = process.argv.slice(2);
  const read = file => {
    try {
      return fs.readFileSync(file, 'utf8');
    } catch {
      return '';
    }
  };
  if (command === 'lost' && args.length >= 2) {
    const [list, out, ...logs] = args;
    const texts = logs.map(read);
    const lost = lostFlows(read(list).split('\n').filter(Boolean), texts);
    const folders = logs.filter((file, i) => flowsInLog(texts[i]).some(flow => flow.drop)).map(file => path.basename(path.dirname(file)));
    fs.writeFileSync(out, lost.map(flow => `${flow.file}\n`).join(''));
    if (lost.length) console.log(rerunLines(lost, folders).join('\n'));
  } else if (command === 'results' && args[0]) {
    const lines = finalResults(read(args[0]));
    if (lines.length) console.log(lines.join('\n'));
  } else if (command === 'markdown' && args[0]) {
    const text = rerunMarkdown(read(args[0]));
    if (text) console.log(text);
  } else {
    console.error('Usage: node scripts/lib/rerun.mjs lost <flows> <out> <maestro-log>… | results <run-log> | markdown <run-log>');
    process.exit(1);
  }
}
