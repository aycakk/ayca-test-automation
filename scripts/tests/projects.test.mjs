// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  DEFAULT_PROJECT,
  ProjectError,
  areaNames,
  caseRolePatterns,
  projectById,
  projectDir,
  projectOf,
  projects,
  repoOf,
  roleKeys,
  roleNames,
  validateProject,
} from '../lib/projects.mjs';
import { CASE_ID, caseIdOf } from '../lib/cases.mjs';

const withEnv = (vars, envFile, run) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'projects-'));
  if (envFile !== null) fs.writeFileSync(path.join(root, '.env'), envFile);
  const saved = Object.fromEntries(Object.keys(vars).map(key => [key, process.env[key]]));
  for (const [key, value] of Object.entries(vars)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    run(root);
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    fs.rmSync(root, { recursive: true });
  }
};

test('every definition in projects/ is valid, MediFinder first', () => {
  const list = projects();
  assert.equal(list[0].id, DEFAULT_PROJECT);
  for (const project of list) assert.equal(validateProject(project, project.id), project);
});

test("MediFinder's definition keeps the values the panel had before projects", () => {
  const mf = projectById('medifinder');
  assert.equal(mf.platforms.android.appId, 'com.yeshan.medifinder');
  assert.equal(mf.platforms.ios.appId, 'com.medifinder.dev');
  assert.deepEqual(mf.backends, { test: 'apiv3.medifinder.com', prod: 'api.medifinder.com' });
  assert.deepEqual(roleKeys(mf), ['patient', 'practitioner', 'provider-admin', 'provider-member']);
  assert.equal(roleNames(mf)['provider-admin'], 'kurum yöneticisi');
  assert.equal(mf.areas.length, 15);
  assert.equal(areaNames(mf).quote, 'Teklif ve Talebim');
  assert.equal(projectDir('/r', mf, 'flows'), path.join('/r', 'projects', 'medifinder', 'maestro', 'flows'));
  assert.equal(projectDir('/r', mf, 'reports'), path.join('/r', 'reports'));
});

test('the project in use comes from PROJECT, else .env, else MediFinder; an unknown one is refused', () => {
  withEnv({ PROJECT: undefined }, null, root => assert.equal(projectOf(root).id, 'medifinder'));
  withEnv({ PROJECT: undefined }, 'PROJECT="medifinder"\n', root => assert.equal(projectOf(root).id, 'medifinder'));
  withEnv({ PROJECT: 'yok-boyle' }, null, root => assert.throws(() => projectOf(root), ProjectError));
  withEnv({ PROJECT: undefined }, 'PROJECT=yok-boyle\n', root => assert.throws(() => projectOf(root), /Bilinmeyen proje/));
});

test("a written case's role line maps to roles, guest first", () => {
  const patterns = caseRolePatterns(projectById('medifinder'));
  assert.deepEqual(patterns.map(([role]) => role), ['guest', 'patient', 'practitioner', 'provider-admin', 'provider-member']);
  const roles = text => patterns.filter(([, re]) => re.test(text)).map(([role]) => role);
  assert.deepEqual(roles('oturumsuz → hasta'), ['guest', 'patient']);
  assert.deepEqual(roles('kurum hesabı; hekim (alan)'), ['practitioner', 'provider-admin']);
});

test('the source repo: its variable from the environment or .env, else the default, ~ expanded', () => {
  const mf = projectById('medifinder');
  withEnv({ APP_REPO: undefined }, null, root => assert.equal(repoOf(root, mf), path.join(os.homedir(), 'Desktop', 'Projects', 'mf-mobile')));
  withEnv({ APP_REPO: undefined }, 'APP_REPO=~/kod/mf\n', root => assert.equal(repoOf(root, mf), path.join(os.homedir(), 'kod', 'mf')));
  withEnv({ APP_REPO: '/x/mf' }, 'APP_REPO=~/kod/mf\n', root => assert.equal(repoOf(root, mf), '/x/mf'));
});

test('validateProject names what a definition lacks', () => {
  const good = JSON.parse(JSON.stringify(projectById('medifinder')));
  assert.throws(() => validateProject({ ...good, id: 'baska' }, 'medifinder'), /klasör adıyla/);
  assert.throws(() => validateProject({ ...good, paths: { ...good.paths, cases: undefined } }, 'medifinder'), /paths\.cases/);
  assert.throws(() => validateProject({ ...good, platforms: { web: { appId: 'x' } } }, 'medifinder'), /ios ya da android/);
  assert.throws(() => validateProject({ ...good, platforms: { android: {} } }, 'medifinder'), /appId/);
  assert.throws(() => validateProject({ ...good, roles: [{ key: 'patient', name: 'hasta' }] }, 'medifinder'), /roles/);
  assert.throws(() => validateProject({ ...good, areas: [{ key: 'Büyük', name: 'x' }] }, 'medifinder'), /areas/);
});

test('case ids may carry a project prefix (TC-DC-AYAR-001) besides TC-<AREA>-<n>', () => {
  for (const id of ['TC-GIRIS-001', 'TC-DC-AYAR-001', 'TC-DC-GERICAGIRMA-12', 'TC-SER-1051-01']) assert.ok(CASE_ID.test(id), id);
  for (const id of ['TC-X', 'tc-giris-1', 'TC-A-1-2-3', 'TC--1', 'TC-GIRIS-001 ', 'TC-SER-1051-']) assert.ok(!CASE_ID.test(id), id);
  assert.equal(caseIdOf('### TC-DC-AYAR-001 · Ayarlar › Hesap'), 'TC-DC-AYAR-001');
  assert.equal(caseIdOf('### TC-HOME-004 · Ana sayfa'), 'TC-HOME-004');
  assert.equal(caseIdOf('### Başlık'), null);
});

test('a project offers the suites it names, all when it names none; state lives in its own folder', async () => {
  const { projectActions } = await import('../lib/projects.mjs');
  const mf = projectById('medifinder');
  const all = ['smoke', 'regression', 'nightly', 'yeni'];
  assert.deepEqual(projectActions(mf, all), ['smoke', 'regression', 'nightly']);
  assert.deepEqual(projectActions({ ...mf, actions: undefined }, all), all);
  assert.equal(projectDir('/r', mf, 'state'), path.join('/r', 'build'));
  const bare = { ...mf, id: 'deneme', paths: { ...mf.paths, state: undefined } };
  assert.equal(projectDir('/r', bare, 'state'), path.join('/r', 'build', 'projects', 'deneme'));
  assert.throws(() => projectDir('/r', { ...mf, paths: {} }, 'flows'), /paths\.flows/);
});

test('the libraries follow the project in use: plans, cases and the store apps', async () => {
  const { plansDir } = await import('../lib/plans.mjs');
  const { storeConfig } = await import('../lib/store.mjs');
  withEnv({ PROJECT: undefined }, null, root => {
    assert.equal(plansDir(root), path.join(root, 'projects', 'medifinder', 'test-plans'));
    const config = storeConfig(root);
    assert.equal(config.play.packageName, 'com.yeshan.medifinder');
    assert.equal(config.testflight.bundleId, 'com.medifinder.dev');
    const androidOnly = { ...projectById('medifinder'), platforms: { android: { appId: 'com.example.app' } } };
    assert.equal(storeConfig(root, androidOnly).testflight.bundleId, null);
  });
});

test("Dr Calendar's definition: its cases parse, its roles read, its files hold no e-mail address", async () => {
  const { readCases } = await import('../lib/cases.mjs');
  const dc = projectById('doctorcalendar');
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
  withEnv({ PROJECT: 'doctorcalendar' }, null, () => {
    const cases = readCases(root);
    assert.ok(cases.length >= 210, `${cases.length} case`);
    assert.ok(cases.every(item => /^TC-DC-[A-Z]+-\d+$/.test(item.id ?? '')), 'every case has a TC-DC-… id');
    assert.equal(new Set(cases.map(item => item.id)).size, cases.length, 'ids are unique');
  });
  const roles = text => caseRolePatterns(dc).filter(([, re]) => re.test(text)).map(([role]) => role);
  assert.deepEqual(roles('hekim (sahip)'), ['owner']);
  assert.deepEqual(roles('klinik yöneticisi, hekim (üye)'), ['member', 'clinic-admin']);
  assert.deepEqual(roles('misafir/oturumsuz'), ['guest']);
  for (const area of dc.areas) assert.ok(fs.existsSync(path.join(projectDir(root, dc, 'cases'), area.cases)), area.cases);
  const files = fs.readdirSync(path.join(root, 'projects', 'doctorcalendar'), { recursive: true }).filter(file => /\.(md|ya?ml|json)$/.test(file));
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, 'projects', 'doctorcalendar', file), 'utf8');
    assert.doesNotMatch(text, /[A-Za-z0-9._%+-]+@(lokalde\.com|gmail\.com)/, file);
  }
});

test("7W's definition: its cases parse with their Linear numbers, its backend is the live one, no e-mail address", async () => {
  const { readCases } = await import('../lib/cases.mjs');
  const sw = projectById('sevenwright');
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
  assert.deepEqual(sw.backends, { prod: 'apiv3.sevenwright.com' }, '7W has one backend, the live one');
  assert.deepEqual(sw.actions, ['prod'], 'only the live check, which runs prod-safe flows');
  withEnv({ PROJECT: 'sevenwright' }, null, () => {
    const cases = readCases(root);
    assert.equal(cases.length, 23);
    assert.ok(cases.every(item => /^TC-SER-\d+-\d+$/.test(item.id ?? '')), 'every case has a TC-SER-<task>-<n> id');
    // A case that writes on the live backend waits for the tester.
    assert.ok(cases.filter(item => item.automation.status === 'Engelli').every(item => item.automation.blockers.some(b => b.kind === 'onay gerekli')));
  });
  const roles = text => caseRolePatterns(sw).filter(([, re]) => re.test(text)).map(([role]) => role);
  assert.deepEqual(roles('uzman; müşteri'), ['customer', 'expert']);
  const files = fs.readdirSync(path.join(root, 'projects', 'sevenwright'), { recursive: true }).filter(file => /\.(md|ya?ml|json)$/.test(file));
  for (const file of files) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, 'projects', 'sevenwright', file), 'utf8'), /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/, file);
  }
});

test('MF ↔ DC: its cases parse, it uses MediFinder\'s accounts, the projects point to each other, its flow finds DC\'s subflow', async () => {
  const { readCases } = await import('../lib/cases.mjs');
  const { accountsProject, relatedProjects } = await import('../lib/projects.mjs');
  const ent = projectById('integration');
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
  withEnv({ PROJECT: 'integration' }, null, () => {
    const cases = readCases(root);
    assert.equal(cases.length, 18);
    assert.deepEqual(cases.map(item => item.id).sort(), Array.from({ length: 18 }, (_, n) => `TC-ENT-DC-${String(n).padStart(2, '0')}`));
  });
  assert.equal(accountsProject(ent).id, 'medifinder');
  assert.equal(accountsProject(projectById('doctorcalendar')).id, 'doctorcalendar');
  assert.deepEqual(roleKeys(ent), roleKeys(projectById('medifinder')), 'the shared accounts need the same roles');
  assert.deepEqual(relatedProjects(ent).map(item => item.id), ['medifinder', 'doctorcalendar']);
  for (const id of ['medifinder', 'doctorcalendar']) assert.deepEqual(relatedProjects(projectById(id)).map(item => item.id), ['integration']);
  const flow = path.join(root, 'projects', 'integration', 'maestro', 'flows', 'setup', 'takvimim-opens-dc.yaml');
  const ref = fs.readFileSync(flow, 'utf8').match(/runFlow: (\S+)/)[1];
  assert.ok(fs.existsSync(path.resolve(path.dirname(flow), ref)), ref);
  assert.throws(() => validateProject({ ...ent, accountsFrom: 'Bad Id' }, 'integration'), /accountsFrom/);
});
