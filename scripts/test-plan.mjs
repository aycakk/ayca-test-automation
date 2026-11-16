#!/usr/bin/env node
// Test plan records from the Terminal (see scripts/lib/plans.mjs). Claude runs
// these while it scans a plan (/test-plan), so the dashboard shows each step,
// and when it automates a plan's case (/automate-case). Messages are Turkish:
// the tester reads them.
//
// check-texts compares the texts the flows and the plan's cases look for with
// the tested package's translations (scripts/lib/texts.mjs); set-aside lists
// a flow that cannot pass on the plan's package, with the reason, so the
// dashboard shows it greyed and never runs it in that plan.
//
// Usage: node scripts/test-plan.mjs request <env>:<base> <env>:<target>
//        node scripts/test-plan.mjs start <plan-id>
//        node scripts/test-plan.mjs step <plan-id> "<n/5 what is happening>"
//        node scripts/test-plan.mjs check-texts <plan-id> [--ref <commit>]
//        node scripts/test-plan.mjs set-aside <plan-id> <area/flow.yaml> "<why>" | --undo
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
  inUsePackage,
  readJson,
  writeJson,
  readPlan,
  listPlans,
  setStatus,
  isActive,
  recordRun,
  planFlowEntries,
} from './lib/plans.mjs';
import { CASE_ID, readCases } from './lib/cases.mjs';
import { appRepo, translations, isAncestor } from './lib/app.mjs';
import { flowTexts, caseTexts, missingTexts } from './lib/texts.mjs';
import { flowLabel, packageHas } from './lib/since.mjs';
import { projectDir, projectOf } from './lib/projects.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The project in use's flows (PROJECT; MediFinder: projects/medifinder/maestro/flows).
const FLOWS_DIR = projectDir(ROOT, projectOf(ROOT), 'flows');
// For messages: the project's folders relative to the repo.
const FLOWS_REL = path.relative(ROOT, FLOWS_DIR);
const CASES_REL = path.relative(ROOT, projectDir(ROOT, projectOf(ROOT), 'cases'));
const PLANS_REL = path.relative(ROOT, projectDir(ROOT, projectOf(ROOT), 'plans'));
const [command, ...args] = process.argv.slice(2);
const fail = message => {
  console.error(message);
  process.exit(1);
};
const usage = () => fail(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\/ Usage:[\s\S]*?\n(?!\/\/)/)[0].replace(/^\/\/ ?/gm, '').trim());
const planArg = () => {
  const id = args[0] ?? '';
  if (!PLAN_ID.test(id)) usage();
  if (!readPlan(ROOT, id)) fail(`${id} adında bir test planı yok (${PLANS_REL}/).`);
  return id;
};

// Everything plan.json may name: flow files and written case ids.
const flowFiles = (dir = FLOWS_DIR, prefix = '') =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? flowFiles(path.join(dir, entry.name), `${prefix}${entry.name}/`) : entry.name.endsWith('.yaml') ? [`${prefix}${entry.name}`] : [],
  );
const caseIds = () => new Set(readCases(ROOT).map(item => item.id));

// The shape the dashboard reads (projects/medifinder/test-plans/README.md).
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
    if (!flows.has(item.flow)) found.push(`automated: ${item.flow} ${FLOWS_REL} altında yok`);
    if (!item.why) found.push(`automated: ${item.flow} için why boş`);
  }
  const cases = caseIds();
  const seen = new Set();
  for (const item of plan.manual ?? []) {
    if (!cases.has(item.id)) found.push(`manual: ${item.id} ${CASES_REL} içinde yok`);
    if (seen.has(item.id)) found.push(`manual: ${item.id} iki kez var`);
    seen.add(item.id);
    if (!['P0', 'P1', 'P2'].includes(item.priority)) found.push(`manual: ${item.id} önceliği P0, P1 ya da P2 olmalı`);
    if (!item.why) found.push(`manual: ${item.id} için why boş`);
  }
  // Optional: the flows that cannot pass on this package, with the reason.
  if (plan.setAside !== undefined && !Array.isArray(plan.setAside)) found.push('setAside bir liste olmalı');
  const picked = new Set((plan.automated ?? []).map(item => item.flow));
  for (const item of Array.isArray(plan.setAside) ? plan.setAside : []) {
    if (!flows.has(item.flow)) found.push(`setAside: ${item.flow} ${FLOWS_REL} altında yok`);
    if (!item.why) found.push(`setAside: ${item.flow} için why boş`);
    if (picked.has(item.flow)) found.push(`setAside: ${item.flow} automated listesinde de var`);
  }
  return found;
};

// A draft written in this plan's scan quotes the newer texts on purpose ("1.6.5'te …").
const draftOf = (section, target) => (section.match(/^- \*\*Durum:\*\* Taslak.*$/m)?.[0] ?? '').includes(target);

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
    if (readPlan(ROOT, id)) fail(`${id} zaten var: ${PLANS_REL}/${id}/`);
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
  case 'check-texts': {
    const id = planArg();
    const { status, plan } = readPlan(ROOT, id);
    const refArg = args.includes('--ref') ? args[args.indexOf('--ref') + 1] : null;
    const inUse = refArg ? null : inUsePackage(ROOT, status.target.env) ?? inUsePackage(ROOT, 'test');
    const ref = refArg ?? inUse?.full;
    const target = status.target.full ?? status.target.id;
    if (!ref) fail('Testlerin yazıldığı paket bulunamadı: kullanılan test paketi yok. --ref <commit> ver.');
    if (ref.startsWith(target) || target.startsWith(ref)) {
      console.log('Test edilen paket, testlerin yazıldığı paketle aynı: karşılaştıracak metin yok.');
      break;
    }
    let targetTexts;
    let refTexts;
    try {
      targetTexts = translations(target);
      refTexts = translations(ref);
    } catch {
      fail(`Çeviri dosyası okunamadı (${appRepo()}): iki commit de mf-mobile'ın yerel kopyasında olmalı.`);
    }
    const older = isAncestor(target, ref);
    console.log(`Test edilen paket ${status.target.version ?? ''} ${target.slice(0, 8)} · testlerin yazıldığı paket ${inUse?.version ?? ''} ${ref.slice(0, 8)}`);
    console.log(
      older
        ? 'Test edilen paket daha eski: aşağıdaki metinler onda yok, bu testler orada geçemez.'
        : 'Test edilen paket daha eski değil: aşağıdaki metinler onda değişmiş ya da kalkmış; test ya da senaryo güncellenmeli.',
    );
    const cases = readCases(ROOT);
    const byId = new Map(cases.map(item => [item.id, item]));
    const used = new Map((plan ? planFlowEntries(plan, caseId => byId.get(caseId)?.automation) : []).map(entry => [entry.file, entry]));
    const flowsDir = FLOWS_DIR;
    // A flow whose version label the package lacks is set aside by the plan page itself.
    const labelled = file => {
      const label = flowLabel(fs.readFileSync(path.join(flowsDir, file), 'utf8').split(/^---\s*$/m)[0]);
      return label && !packageHas(status.target, label) ? label : null;
    };
    const flagged = flowFiles()
      .map(file => ({ file, missing: missingTexts(flowTexts(path.join(flowsDir, file)), targetTexts, refTexts), label: labelled(file) }))
      .filter(item => item.missing.length);
    const quote = texts => texts.map(text => `"${text}"`).join(', ');
    console.log(`\nTestler (${flagged.length}):`);
    for (const { file, missing, label } of flagged) {
      const entry = used.get(file);
      const where = label
        ? `etiketli ${label.version}+, sayfa ayırır`
        : !entry
        ? 'planda yok'
        : entry.setAside
          ? 'ayrıldı'
          : entry.source === 'case'
            ? `planda, ${entry.caseId} üzerinden`
            : entry.source === 'fix'
              ? `planda, ${entry.bug} için`
              : 'planda';
      console.log(`  ${file} [${where}]: ${quote(missing)}`);
    }
    const scope = plan ? plan.manual.map(item => byId.get(item.id)).filter(Boolean) : cases;
    const flaggedCases = scope
      .filter(item => !draftOf(item.section, status.target.id))
      .map(item => ({ id: item.id, missing: missingTexts(caseTexts(item.section), targetTexts, refTexts) }))
      .filter(item => item.missing.length);
    console.log(`\nSenaryolar (${flaggedCases.length}, ${plan ? 'planın manuel listesinden' : 'bütün senaryolardan'}):`);
    for (const { id: caseId, missing } of flaggedCases) console.log(`  ${caseId}: ${quote(missing)}`);
    const open = flagged.filter(item => used.has(item.file) && !used.get(item.file).setAside && !item.label);
    if (older && open.length) {
      console.log(`\nPlanda olup ayrılmayanlar: ${open.map(item => item.file).join(', ')}`);
      console.log(`Ayır: node scripts/test-plan.mjs set-aside ${id} <alan/test.yaml> "<neden>"`);
    }
    break;
  }
  case 'set-aside': {
    const id = planArg();
    const flow = args[1] ?? '';
    const file = path.join(planDir(ROOT, id), 'plan.json');
    const plan = readJson(file);
    if (!plan) fail(`${id} henüz taranmadı: plan.json yok.`);
    if (!flowFiles().includes(flow)) fail(`${flow || '<alan/test.yaml>'} ${FLOWS_REL} altında yok.`);
    const rest = (plan.setAside ?? []).filter(item => item.flow !== flow);
    if (args[2] === '--undo') {
      plan.setAside = rest;
      console.log(`${id}: ${flow} yeniden planda koşar.`);
    } else {
      if (!args[2]) usage();
      // A set-aside flow does not run in the plan, so it leaves the automated list.
      plan.automated = (plan.automated ?? []).filter(item => item.flow !== flow);
      plan.setAside = [...rest, { flow, why: args[2] }];
      console.log(`${id}: ${flow} ayrıldı; panel onu gri gösterir ve çalıştırmaz.`);
    }
    writeJson(file, plan);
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
    if (!CASE_ID.test(caseId)) usage();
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
    if (plan) {
      const setAside = plan.setAside?.length ? `, ${plan.setAside.length} ayrılan test` : '';
      console.log(`  ${plan.automated.length} otomatik, ${plan.manual.length} manuel senaryo${setAside}; ${runs.length} koşu, ${manual.length} manuel sonuç`);
    }
    console.log(`  ${path.relative(ROOT, planDir(ROOT, id))}/`);
    break;
  }
  default:
    usage();
}
