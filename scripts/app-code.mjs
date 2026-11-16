#!/usr/bin/env node
// Read-only questions about the app's code (mf-mobile) at a commit, for
// Claude's scans and for the version labels of cases and flows
// (scripts/lib/app.mjs, scripts/lib/since.mjs). Messages are Turkish.
//
// `since` finds where something first came into the app, up to --at (default:
// the test package in use, which the flows are written for): an app path, a
// text of src/i18n/tr.json, a flow (the newest of its texts the oldest library
// package lacks; --from sets that baseline) or a written case (its quoted
// texts). `labels` checks every flow's label that way and lists the labelled cases.
//
// Usage: node scripts/app-code.mjs version <commit>
//        node scripts/app-code.mjs contains <package-commit> <commit>
//        node scripts/app-code.mjs texts <commit> <words>
//        node scripts/app-code.mjs text-diff <base> <target>
//        node scripts/app-code.mjs since <app/path | "text" | area/flow.yaml | TC-id> [--from <commit>] [--at <commit>]
//        node scripts/app-code.mjs labels [--from <commit>] [--at <commit>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  git,
  fullCommit,
  versionAt,
  commitDate,
  isAncestor,
  normalizeText,
  translationEntries,
  translations,
  firstCommitWithPath,
  firstCommitWithText,
} from './lib/app.mjs';
import { flowLabel } from './lib/since.mjs';
import { flowTexts, caseTexts, hasText } from './lib/texts.mjs';
import { CASE_ID, readCases } from './lib/cases.mjs';
import { inUsePackage, libraryPackages } from './lib/plans.mjs';
import { projectDir, projectOf } from './lib/projects.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The project in use's flows (PROJECT; MediFinder: projects/medifinder/maestro/flows).
const FLOWS_DIR = projectDir(ROOT, projectOf(ROOT), 'flows');
const [command, ...rest] = process.argv.slice(2);
const fail = message => {
  console.error(message);
  process.exit(1);
};
const usage = () => fail(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').match(/\/\/ Usage:[\s\S]*?\n(?!\/\/)/)[0].replace(/^\/\/ ?/gm, '').trim());
const option = name => (rest.includes(name) ? rest[rest.indexOf(name) + 1] : null);
const args = rest.filter((arg, i) => !arg.startsWith('--') && !rest[i - 1]?.startsWith('--'));
const commitArg = value => {
  try {
    return fullCommit(value);
  } catch {
    return fail(`${value} mf-mobile'da bir commit değil (yerel kopya: güncel mi?).`);
  }
};
const short = commit => commit.slice(0, 8);
const describe = commit => `${versionAt(commit) ?? '?'} · ${short(commit)} · ${commitDate(commit)}`;

// The newest flows are written for the test package in use; the oldest package of
// the library is the oldest code anyone tests here.
const reference = () => commitArg(option('--at') ?? inUsePackage(ROOT, 'test')?.full ?? fail('Kullanılan test paketi yok: --at <commit> ver.'));
const baseline = () => commitArg(option('--from') ?? libraryPackages(ROOT)[0]?.full ?? fail('Paket kütüphanesi boş: --from <commit> ver.'));

// Of several commits, the one that contains all the others; else the latest by date.
const newest = commits => {
  const unique = [...new Set(commits)];
  return (
    unique.find(candidate => unique.every(other => other === candidate || isAncestor(other, candidate))) ??
    unique.sort((a, b) => Number(git('log', '-1', '--format=%ct', a)) - Number(git('log', '-1', '--format=%ct', b))).at(-1)
  );
};

// The texts of a flow or a case that the baseline lacks, each with the commit that brought it.
const newerTexts = (texts, from, at) => {
  const [old, now] = [translations(from), translations(at)];
  return texts
    .filter(text => hasText(text, now) && !hasText(text, old))
    .map(text => ({ text, commit: firstCommitWithText(text, at) }));
};

const flowFile = arg => {
  const file = fs.existsSync(arg) ? path.resolve(arg) : path.join(FLOWS_DIR, arg);
  if (!fs.existsSync(file)) fail(`${arg} bulunamadı (${path.relative(ROOT, FLOWS_DIR)} altına göre yaz).`);
  return file;
};
const header = file => fs.readFileSync(file, 'utf8').split(/^---\s*$/m)[0];

const flowSince = (file, from, at) => {
  const texts = newerTexts(flowTexts(file), from, at);
  const commits = texts.map(item => item.commit).filter(Boolean);
  return { texts, commit: commits.length ? newest(commits) : null };
};

const labelLine = commit => `# since: ${versionAt(commit)} ${short(commit)}`;

switch (command) {
  case 'version': {
    if (!args[0]) usage();
    console.log(versionAt(commitArg(args[0])) ?? 'Sürüm bulunamadı');
    break;
  }
  case 'contains': {
    if (args.length < 2) usage();
    const [pkg, commit] = [commitArg(args[0]), commitArg(args[1])];
    const answer = isAncestor(commit, pkg);
    console.log(answer === null ? 'bilinmiyor' : answer ? `evet: ${short(pkg)} ${short(commit)}'i içeriyor` : `hayır: ${short(pkg)} ${short(commit)}'i içermiyor`);
    break;
  }
  case 'texts': {
    if (args.length < 2) usage();
    const commit = commitArg(args[0]);
    const words = normalizeText(args.slice(1).join(' '));
    const found = translationEntries(commit).filter(([key, value]) => key.toLowerCase().includes(words) || normalizeText(value).includes(words));
    for (const [key, value] of found.slice(0, 80)) console.log(`${key} = ${JSON.stringify(value)}`);
    console.log(`${found.length} eşleşme${found.length > 80 ? ' (ilk 80)' : ''} · ${describe(commit)}`);
    break;
  }
  case 'text-diff': {
    if (args.length < 2) usage();
    const [base, target] = [commitArg(args[0]), commitArg(args[1])];
    const before = new Map(translationEntries(base));
    const after = new Map(translationEntries(target));
    const cut = value => JSON.stringify(value.length > 90 ? `${value.slice(0, 90)}…` : value);
    const added = [...after].filter(([key]) => !before.has(key));
    const changed = [...after].filter(([key, value]) => before.has(key) && before.get(key) !== value);
    const removed = [...before].filter(([key]) => !after.has(key));
    console.log(`${describe(base)} → ${describe(target)}`);
    console.log(`Eklenen ${added.length}, değişen ${changed.length}, silinen ${removed.length}`);
    for (const [key, value] of changed) console.log(`~ ${key}: ${cut(before.get(key))} → ${cut(value)}`);
    for (const [key, value] of removed) console.log(`- ${key}: ${cut(value)}`);
    for (const [key, value] of added) console.log(`+ ${key}: ${cut(value)}`);
    break;
  }
  case 'since': {
    const what = args[0];
    if (!what) usage();
    const at = reference();
    if (CASE_ID.test(what)) {
      const item = readCases(ROOT).find(entry => entry.id === what) ?? fail(`${what} ${path.relative(ROOT, projectDir(ROOT, projectOf(ROOT), 'cases'))} içinde yok.`);
      const quoted = caseTexts(item.section);
      const texts = newerTexts(quoted, baseline(), at);
      console.log(`${what}: ${quoted.length} tırnaklı metnin ${texts.length}'i en eski paketten sonra geldi.`);
      for (const { text, commit } of texts) console.log(`  "${text}" · ${commit ? describe(commit) : 'commit bulunamadı'}`);
      const commits = texts.map(entry => entry.commit).filter(Boolean);
      if (commits.length) {
        const commit = newest(commits);
        console.log(`En yenisi: ${describe(commit)}`);
        console.log(`Etiket (özellik ya da davranış bu sürümde geldiyse): - **Sürüm:** ${versionAt(commit)} ve sonrası (\`${short(commit)}\`)`);
      }
      if (item.since) console.log(`Şimdiki etiket: ${item.since.version} (${item.since.commit})`);
    } else if (what.endsWith('.yaml')) {
      const file = flowFile(what);
      const { texts, commit } = flowSince(file, baseline(), at);
      for (const { text, commit: added } of texts) console.log(`  "${text}" · ${added ? describe(added) : 'commit bulunamadı'}`);
      console.log(commit ? `Etiket: ${labelLine(commit)}` : 'Metinlerinin hepsi en eski pakette var: metinden etiket gerekmiyor (ekran değişikliği için kodu oku).');
      const current = flowLabel(header(file));
      if (current) console.log(`Şimdiki etiket: ${current.version} ${current.commit}`);
    } else {
      let isPath = false;
      try {
        git('cat-file', '-e', `${at}:${what.replace(/\/$/, '')}`);
        isPath = true;
      } catch {}
      const commit = isPath ? firstCommitWithPath(what.replace(/\/$/, ''), at) : firstCommitWithText(what, at);
      console.log(commit ? `${isPath ? 'Yol' : 'Metin'} ilk: ${describe(commit)}` : `${what}: ${short(at)} içinde bulunamadı.`);
    }
    break;
  }
  case 'labels': {
    const [from, at] = [baseline(), reference()];
    console.log(`Temel ${describe(from)} · testlerin paketi ${describe(at)}`);
    const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => (entry.isDirectory() ? walk(path.join(dir, entry.name)) : entry.name.endsWith('.yaml') ? [path.join(dir, entry.name)] : []));
    let problems = 0;
    for (const file of walk(FLOWS_DIR).sort()) {
      const rel = path.relative(FLOWS_DIR, file);
      const current = flowLabel(header(file));
      const { commit } = flowSince(file, from, at);
      // A label may be newer than the texts say (a screen changed without new texts), never older.
      const stale = commit && (!current || isAncestor(current.commit, commit) === true && !commit.startsWith(current.commit));
      if (stale) {
        problems += 1;
        console.log(`ETİKET GEREKİYOR ${rel}: ${labelLine(commit)}${current ? ` (şimdi ${current.version} ${current.commit})` : ''}`);
      } else if (current) {
        console.log(`etiketli         ${rel}: ${current.version} ${current.commit}`);
      }
    }
    const labelled = readCases(ROOT).filter(item => item.since);
    console.log(`\nEtiketli senaryo: ${labelled.length}`);
    for (const item of labelled) console.log(`  ${item.id}: ${item.since.version} (${item.since.commit})`);
    if (problems) process.exitCode = 1;
    break;
  }
  default:
    usage();
}
