#!/usr/bin/env node
// The progress of /automate-case for the dashboard (scripts/lib/automation.mjs).
// Claude runs these while it automates written cases, so the tester follows
// each case on the dashboard instead of the chat. Messages are Turkish: the
// tester reads them.
//
// Usage: node scripts/automation.mjs start <TC-id>... [--by panel]
//        node scripts/automation.mjs step <TC-id> "<n/5 what is happening>"
//        node scripts/automation.mjs done <TC-id> <area/flow.yaml> ["<what stays manual>"]
//        node scripts/automation.mjs ask <TC-id> "<the question for the tester>"
//        node scripts/automation.mjs skip <TC-id> "<why it is not writable>"
//        node scripts/automation.mjs fail <TC-id> "<why no stable flow>"
//        node scripts/automation.mjs end
//        node scripts/automation.mjs show
//        node scripts/automation.mjs attempt <reports/run dir>
// "attempt" is the run scripts' (scripts/summarize-run.sh): it records a test
// run as a try of the case being automated (AUTOMATION_CASE or
// MF_AUTOMATION_CASES in the environment) and does nothing outside one.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { automationView, endSession, finishItem, recordAttempt, startSession, step } from './lib/automation.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [command, ...args] = process.argv.slice(2);

const usage = () => {
  console.error('Kullanım: node scripts/automation.mjs start|step|done|ask|skip|fail|end|show|attempt … (ayrıntı dosyanın başında)');
  process.exit(1);
};
const text = value => {
  if (!value?.trim()) usage();
  return value.trim();
};

try {
  switch (command) {
    case 'start': {
      const by = args.includes('--by') ? args[args.indexOf('--by') + 1] : 'chat';
      const ids = args.filter((arg, index) => arg !== '--by' && args[index - 1] !== '--by');
      const progress = startSession(ROOT, ids, by);
      console.log(`Otomasyon: ${progress.items.map(item => item.id).join(' ')}`);
      break;
    }
    case 'step':
      step(ROOT, args[0], text(args[1]));
      console.log(`${args[0]}: ${args[1]}`);
      break;
    case 'done': {
      const flow = text(args[1]);
      if (!/^[a-z0-9-]+\/[a-z0-9-]+\.yaml$/.test(flow)) throw new Error(`Test yolu <alan>/<dosya>.yaml olmalı: ${flow}`);
      finishItem(ROOT, args[0], 'automated', { flow, note: args[2]?.trim() || null });
      console.log(`${args[0]}: otomatik (${flow})`);
      break;
    }
    case 'ask':
      finishItem(ROOT, args[0], 'waiting', { note: text(args[1]) });
      console.log(`${args[0]}: cevabın bekleniyor`);
      break;
    case 'skip':
      finishItem(ROOT, args[0], 'skipped', { note: text(args[1]) });
      console.log(`${args[0]}: atlandı`);
      break;
    case 'fail':
      finishItem(ROOT, args[0], 'failed', { note: text(args[1]) });
      console.log(`${args[0]}: yazılamadı`);
      break;
    case 'end':
      endSession(ROOT);
      console.log('Otomasyon bitti');
      break;
    case 'show':
      console.log(JSON.stringify(automationView(ROOT), null, 2));
      break;
    case 'attempt': {
      const attempt = recordAttempt(ROOT, path.resolve(text(args[0])));
      if (attempt) console.log(`${attempt.id}: ${attempt.tries}. deneme ${attempt.passed ? 'geçti' : 'kaldı'}`);
      break;
    }
    default:
      usage();
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
