// The apps this panel tests. Each has a definition in
// projects/<id>/project.json: its app ids per platform, backends, roles,
// areas and where its flows, cases, bug reports, plans and reports live
// (paths relative to the project root). The shell scripts read the same file
// with plutil (scripts/lib/platform.sh).
//
// The project in use: PROJECT in the environment, else in .env, else
// medifinder. The definitions belong to the code, so they are read from this
// checkout whatever root a caller passes for its data.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { envValue } from './env.mjs';

const CODE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const PROJECTS_DIR = path.join(CODE_ROOT, 'projects');
export const DEFAULT_PROJECT = 'medifinder';

const ID = /^[a-z0-9-]+$/;
const PATH_KEYS = ['flows', 'subflows', 'cases', 'bugs', 'plans', 'reports'];

export class ProjectError extends Error {}

// What a definition must hold for the panel and the scripts to use it.
export const validateProject = (project, dir) => {
  const fail = why => {
    throw new ProjectError(`projects/${dir}/project.json: ${why}`);
  };
  if (project?.id !== dir) fail(`id "${project?.id}" klasör adıyla ("${dir}") aynı olmalı`);
  if (!project.name) fail('name yok');
  for (const key of PATH_KEYS) if (typeof project.paths?.[key] !== 'string') fail(`paths.${key} yok`);
  if (!project.platforms || !Object.keys(project.platforms).length) fail('platforms yok');
  for (const [key, platform] of Object.entries(project.platforms)) {
    if (!['ios', 'android'].includes(key)) fail(`platform ios ya da android olmalı, "${key}" değil`);
    if (!platform.appId) fail(`platforms.${key}.appId yok`);
  }
  if (!Array.isArray(project.roles) || project.roles.some(role => !ID.test(role.key ?? '') || !role.name || !role.match)) fail('roles: her rolün key, name ve match alanı olmalı');
  if (!Array.isArray(project.areas) || project.areas.some(area => !ID.test(area.key ?? '') || !area.name)) fail('areas: her alanın key ve name alanı olmalı');
  if (project.accountsFrom !== undefined && !ID.test(project.accountsFrom)) fail('accountsFrom bir proje kimliği olmalı');
  if (project.related !== undefined && (!Array.isArray(project.related) || project.related.some(id => !ID.test(id)))) fail('related proje kimliklerinin listesi olmalı');
  return project;
};

let cache = null;

// projects(): every definition, the default first, then by name.
export const projects = () => {
  if (cache) return cache;
  let dirs = [];
  try {
    dirs = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true }).filter(entry => entry.isDirectory() && ID.test(entry.name)).map(entry => entry.name);
  } catch {
    dirs = [];
  }
  const list = dirs
    .filter(dir => fs.existsSync(path.join(PROJECTS_DIR, dir, 'project.json')))
    .map(dir => {
      let data;
      try {
        data = JSON.parse(fs.readFileSync(path.join(PROJECTS_DIR, dir, 'project.json'), 'utf8'));
      } catch {
        throw new ProjectError(`projects/${dir}/project.json okunamadı ya da bozuk`);
      }
      return Object.freeze(validateProject(data, dir));
    })
    .sort((a, b) => (a.id === DEFAULT_PROJECT ? -1 : b.id === DEFAULT_PROJECT ? 1 : a.name.localeCompare(b.name, 'tr')));
  if (!list.some(project => project.id === DEFAULT_PROJECT)) throw new ProjectError(`projects/${DEFAULT_PROJECT}/project.json yok`);
  cache = list;
  return list;
};

export const projectById = id => {
  const project = projects().find(item => item.id === id);
  if (!project) throw new ProjectError(`Bilinmeyen proje: "${id}"`);
  return project;
};

// projectOf(root): the project in use (PROJECT in the environment or .env).
export const projectOf = root => projectById(process.env.PROJECT || envValue(root, 'PROJECT') || DEFAULT_PROJECT);

// projectDir(root, project, key): one of the project's folders (paths.<key>) under root.
// "state" (the automation queue and Claude's progress) defaults to build/projects/<id>.
export const projectDir = (root, project, key) =>
  path.join(root, ...(project.paths[key] ?? (key === 'state' ? `build/projects/${project.id}` : null) ?? fail(key)).split('/'));
const fail = key => {
  throw new ProjectError(`paths.${key} tanımlı değil`);
};

// The dashboard's suites and actions the project offers (all when it names none).
export const projectActions = (project, all) => (Array.isArray(project.actions) ? all.filter(key => project.actions.includes(key)) : all);

// The source repo of the app on this Mac: its env key (APP_REPO for
// MediFinder) from the environment or .env, else the definition's default.
export const repoOf = (root, project) => {
  const value = process.env[project.repo?.envKey] || envValue(root, project.repo?.envKey ?? '') || project.repo?.default || '';
  return value ? value.replace(/^~(?=\/|$)/, os.homedir()) : null;
};

// Roles: the ones a test account can have, their Turkish names, and how a
// written case's "**Rol:**" line names them (guest first; "everyone" means all).
export const roleKeys = project => project.roles.map(role => role.key);
export const roleNames = project => Object.fromEntries(project.roles.map(role => [role.key, role.name]));
export const caseRolePatterns = project => [
  ...(project.guest ? [['guest', new RegExp(project.guest.match)]] : []),
  ...project.roles.map(role => [role.key, new RegExp(role.match)]),
];

// The project whose test accounts a project uses (accountsFrom; e.g. the MF ↔ DC
// tests sign in with MediFinder's accounts), else its own.
export const accountsProject = project => (project.accountsFrom ? projectById(project.accountsFrom) : project);

// The other projects a project points to (related), those that exist.
export const relatedProjects = project => (project.related ?? []).flatMap(id => projects().filter(item => item.id === id));

// The project a case id belongs to: the longest casePrefix it starts with
// (TC-DC-… is Dr Calendar's, TC-SER-… 7W's, TC-ENT-… MF ↔ DC's, TC-… MediFinder's).
export const caseProjectOf = id =>
  projects()
    .filter(project => project.casePrefix && String(id).startsWith(project.casePrefix))
    .sort((a, b) => b.casePrefix.length - a.casePrefix.length)[0] ?? projectById(DEFAULT_PROJECT);

export const areaNames = project => Object.fromEntries(project.areas.map(area => [area.key, area.name]));

// CLI, for the skills and the Terminal:
//   node scripts/lib/projects.mjs list          the projects: id, name
//   node scripts/lib/projects.mjs case <TC-id>  the project a case belongs to
//   node scripts/lib/projects.mjs info [id]     a project's folders, repo and prefixes (default: the one in use)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, arg] = process.argv.slice(2);
  try {
    if (command === 'list') {
      for (const project of projects()) console.log(`${project.id}\t${project.name}`);
    } else if (command === 'case' && arg) {
      console.log(caseProjectOf(arg).id);
    } else if (command === 'info') {
      const project = arg ? projectById(arg) : projectOf(CODE_ROOT);
      const info = {
        id: project.id,
        name: project.name,
        paths: { ...Object.fromEntries(PATH_KEYS.map(key => [key, project.paths[key]])), state: path.relative(CODE_ROOT, projectDir(CODE_ROOT, project, 'state')) },
        repo: { env: project.repo?.envKey ?? null, path: repoOf(CODE_ROOT, project) },
        casePrefix: project.casePrefix ?? null,
        bugPrefix: project.bugPrefix ?? null,
        accounts: accountsProject(project).id,
        backends: project.backends ?? {},
        linear: project.linear ?? null,
        areas: project.areas.map(area => area.key),
      };
      console.log(JSON.stringify(info, null, 2));
    } else {
      console.error('Kullanım: node scripts/lib/projects.mjs list | case <TC-id> | info [proje]');
      process.exit(1);
    }
  } catch (error) {
    console.error(error instanceof ProjectError ? error.message : String(error));
    process.exit(1);
  }
}
