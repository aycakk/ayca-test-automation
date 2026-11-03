// maestro-runner's results in Maestro's words: the iPhone runs
// (scripts/run-ios-tests.sh with IOS_DEVICE=iphone) go through maestro-runner,
// whose report.json scripts/summarize-run.sh and the dashboard do not read, so
// each flow becomes the line Maestro prints:
//   [Passed] <name> (12s)
//   [Failed] <name> (44s) (<why>)
// and a last line "2/2 Flows Passed in 56s" or "1/2 Flow Failed".
//
// Usage: node scripts/lib/runner.mjs lines <report-dir>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// 12345 ms as Maestro writes it: "12s", "1m 3s".
export const duration = ms => {
  const seconds = Math.round((Number(ms) || 0) / 1000);
  return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
};

// maestro-runner's "Element not visible: text=\"X\": element not found (cause …)"
// as Maestro's "Assertion is false: "X" is visible"; other errors as they are,
// on one line.
export const reason = error => {
  const text = String(error ?? 'bilinmeyen hata').replace(/\s+/g, ' ').trim();
  const missing = text.match(/^Element not visible: text="(.*?)": element not found/);
  if (missing) return `Assertion is false: "${missing[1]}" is visible`;
  return text.length > 300 ? `${text.slice(0, 297)}...` : text;
};

export const maestroLines = report => {
  const flows = report?.flows ?? [];
  const lines = flows.map(flow =>
    flow.status === 'passed'
      ? `[Passed] ${flow.name} (${duration(flow.duration)})`
      : `[Failed] ${flow.name} (${duration(flow.duration)}) (${reason(flow.error)})`,
  );
  const passed = flows.filter(flow => flow.status === 'passed').length;
  const total = flows.reduce((sum, flow) => sum + (Number(flow.duration) || 0), 0);
  if (flows.length) {
    lines.push(
      passed === flows.length
        ? `${passed}/${flows.length} ${flows.length > 1 ? 'Flows' : 'Flow'} Passed in ${duration(total)}`
        : `${flows.length - passed}/${flows.length} ${flows.length > 1 ? 'Flows' : 'Flow'} Failed`,
    );
  }
  return lines;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, dir] = process.argv.slice(2);
  if (command !== 'lines' || !dir) {
    console.error('Usage: node scripts/lib/runner.mjs lines <report-dir>');
    process.exit(1);
  }
  let report = null;
  try {
    report = JSON.parse(fs.readFileSync(path.join(dir, 'report.json'), 'utf8'));
  } catch {
    process.exit(2);
  }
  for (const line of maestroLines(report)) console.log(line);
}
