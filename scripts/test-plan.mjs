#!/usr/bin/env node
// Test plan records from the Terminal (see scripts/lib/plans.mjs). Claude runs
// these while it scans a plan (/test-plan), so the dashboard shows each step,
// and when it automates a plan's case (/automate-case). Messages are Turkish:
// the tester reads them.
//
// Usage: node scripts/test-plan.mjs request <env>:<base> <env>:<target>
//        node scripts/test-plan.mjs start <plan-id>
//        node scripts/test-plan.mjs step <plan-id> "<n/5 what is happening>"
//        node scripts/test-plan.mjs validate <plan-id>
//        node scripts/test-plan.mjs ready <plan-id>
//        node scripts/test-plan.mjs fail <plan-id> "<why>"
//        node scripts/test-plan.mjs record-run <plan-id> <reports/run-folder> [--by claude]
//        node scripts/test-plan.mjs plans-with <TC-id>
//        node scripts/test-plan.mjs show <plan-id>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PLAN_ID,
  planDir,
  planId,
  packageInfo,
  readPlan,
  listPlans,
  setStatus,
  isActive,
  recordRun,
} from './lib/plans.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [command, ...args] = process.argv.slice(2);
const fail = message => {
  console.error(message);
  process.exit(1);
};
const usage = () => fail(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\/ Usage:[\s\S]*?\n(?!\/\/)/)[0].replace(/^\/\/ ?/gm, '').trim());
const planArg = () => {
  const id = args[0] ?? '';
  if (!PLAN_ID.test(id)) usage();
  if (!readPlan(ROOT, id)) fail(`${id} adında bir test planı yok (docs/test-plans/).`);
  return id;
};

// Everything plan.json may name: flow files and written case ids.
const flowFiles = (dir = path.join(ROOT, 'maestro', 'flows'), prefix = '') =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? flowFiles(path.join(dir, entry.name), `${prefix}${entry.name}/`) : entry.name.endsWith('.yaml') ? [`${prefix}${entry.name}`] : [],
  );
const caseIds = () =>
  new Set(
    fs
      .readdirSync(path.join(ROOT, 'docs', 'test-cases'))
      .filter(file => file.endsWith('.md'))
      .flatMap(file => [...fs.readFileSync(path.join(ROOT, 'docs', 'test-cases', file), 'utf8').matchAll(/^### (TC-[A-Z]+-\d+)/gm)].map(m => m[1])),
  );

// The shape the dashboard reads (docs/test-plans/README.md).
const problems = id => {
  const { plan, report } = readPlan(ROOT, id);
  const found = [];
  if (!plan) return ['plan.json yok'];
  if (!report) found.push('report.md yok');
  if (typeof plan.summary !== 'string' || !plan.summary.trim()) found.push('summary boş');
  if (!['Küçük', 'Orta', 'Büyük'].includes(plan.size)) found.push('size Küçük, Orta ya da Büyük olmalı');
  for (const key of ['areas', 'risks', 'automated', 'manual', 'fixes']) if (!Array.isArray(plan[key])) found.push(`${key} bir liste olmalı`);
  const flows = new Set(flowFiles());
  for (const item of plan.automated ?? []) {
    if (!flows.has(item.flow)) found.push(`automated: ${item.flow} maestro/flows altında yok`);
    if (!item.why) found.push(`automated: ${item.flow} için why boş`);
  }
  const cases = caseIds();
  const seen = new Set();
  for (const item of plan.manual ?? []) {
    if (!cases.has(item.id)) found.push(`manual: ${item.id} docs/test-cases içinde yok`);
    if (seen.has(item.id)) found.push(`manual: ${item.id} iki kez var`);
    seen.add(item.id);
    if (!['P0', 'P1', 'P2'].includes(item.priority)) found.push(`manual: ${item.id} önceliği P0, P1 ya da P2 olmalı`);
    if (!item.why) found.push(`manual: ${item.id} için why boş`);
  }
  return found;
};

switch (command) {
  case 'request': {
    const side = value => {
      const [env, id] = (value ?? '').split(':');
      const pkg = ['test', 'prod'].includes(env) && /^[0-9a-f]{8}$/.test(id ?? '') ? packageInfo(ROOT, env, id) : null;
      if (!pkg) fail(`${value} kütüphanede yok; biçim <test|prod>:<commit8>, paketler: scripts/packages.sh list`);
      return pkg;
    };
    const base = side(args[0]);
    const target = side(args[1]);
    const id = planId(base.id, target.id);
    if (readPlan(ROOT, id)) fail(`${id} zaten var: docs/test-plans/${id}/`);
    const active = listPlans(ROOT).find(item => isActive(item.status));
    if (active) fail(`Bir test planı sürüyor: ${active.status.id}`);
    setStatus(ROOT, id, { id, state: 'requested', base, target, requestedAt: new Date().toISOString(), by: 'claude' });
    console.log(`İstendi: ${id}`);
    break;
  }
  case 'start': {
    const id = planArg();
    setStatus(ROOT, id, { state: 'scanning', startedAt: new Date().toISOString(), step: 'Tarama başladı', error: null });
    console.log(`Taranıyor: ${id}`);
    break;
  }
  case 'step': {
    const id = planArg();
    if (!args[1]) usage();
    setStatus(ROOT, id, { step: args[1] });
    console.log(`${id}: ${args[1]}`);
    break;
  }
  case 'validate':
  case 'ready': {
    const id = planArg();
    const found = problems(id);
    if (found.length) fail(`${id} hazır değil:\n- ${found.join('\n- ')}`);
    if (command === 'ready') {
      const now = new Date().toISOString();
      setStatus(ROOT, id, { state: 'ready', finishedAt: now, scannedAt: now, step: null, error: null });
      console.log(`Hazır: ${id}`);
    } else {
      console.log(`${id} doğru biçimde.`);
    }
    break;
  }
  case 'fail': {
    const id = planArg();
    setStatus(ROOT, id, { state: 'failed', finishedAt: new Date().toISOString(), error: args[1] ?? 'Tarama yarıda kaldı', step: null });
    console.log(`Yarıda kaldı: ${id}`);
    break;
  }
  case 'record-run': {
    const id = planArg();
    const dir = path.resolve(ROOT, args[1] ?? '');
    if (!args[1] || !fs.existsSync(path.join(dir, 'summary.md'))) fail('Koşunun klasörünü ver: reports/<koşu>');
    const by = args.includes('--by') ? args[args.indexOf('--by') + 1] : 'claude';
    const run = recordRun(ROOT, id, dir, by);
    console.log(`${id}: ${run.id} kaydedildi (${run.results.filter(r => r.status === 'pass').length}/${run.results.length} geçti)`);
    break;
  }
  case 'plans-with': {
    const caseId = args[0] ?? '';
    if (!/^TC-[A-Z]+-\d+$/.test(caseId)) usage();
    for (const item of listPlans(ROOT)) {
      if (item.status.state === 'ready' && item.plan?.manual?.some(entry => entry.id === caseId)) {
        console.log(`${item.status.id}\t${item.status.target.env}:${item.status.target.id}\t${item.status.target.version ?? ''}`);
      }
    }
    break;
  }
  case 'show': {
    const id = planArg();
    const { status, plan, runs, manual } = readPlan(ROOT, id);
    console.log(`${id}: ${status.state}${status.step ? ` · ${status.step}` : ''}`);
    console.log(`  ${status.base.version} ${status.base.id} → ${status.target.version} ${status.target.id} (${status.target.env})`);
    if (plan) console.log(`  ${plan.automated.length} otomatik, ${plan.manual.length} manuel senaryo; ${runs.length} koşu, ${manual.length} manuel sonuç`);
    console.log(`  ${path.relative(ROOT, planDir(ROOT, id))}/`);
    break;
  }
  default:
    usage();
}
