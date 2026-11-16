// The test accounts the signed-in flows use, per project (scripts/lib/projects.mjs;
// an account without one is MediFinder's), backend (test, prod) and role, in one JSON file outside the repo that only its owner can
// read: ~/.config/mf-qa/accounts.json (ACCOUNTS_FILE in the environment or in
// .env moves it). The dashboard's Hesaplar page writes it through the server;
// scripts/accounts.sh reads it for the runs. A password leaves this module only
// as a run's environment (exportLines): what the dashboard gets has none.
//
// CLI, for scripts/accounts.sh:
//   node scripts/lib/accounts.mjs list <env>     the roles with an account, no values
//   node scripts/lib/accounts.mjs export <env>   export lines for each role's account
// ACCOUNTS=<role>=<id>,… picks the accounts of a run (the run form's choice);
// a role without one takes its default, the first account of that role. The
// CLI uses the project in use (PROJECT); every other function takes a project
// and defaults to MediFinder.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { envValue } from './env.mjs';
import { DEFAULT_PROJECT, accountsProject, projectById, projectOf, roleKeys, roleNames } from './projects.mjs';

export const ACCOUNT_ENVS = ['test', 'prod'];
const mediFinder = () => projectById(DEFAULT_PROJECT);
// MediFinder's roles, for callers that predate projects.
export const ACCOUNT_ROLES = roleKeys(mediFinder());
const ID = /^[0-9a-f]{12}$/;

const projectIdOf = account => account.project ?? DEFAULT_PROJECT;
// Whether a saved account belongs to a project and has one of its roles.
const fits = (account, project) => projectIdOf(account) === project.id && roleKeys(project).includes(account.role);

export class AccountError extends Error {}

export const accountsFile = root => {
  const value = process.env.ACCOUNTS_FILE || envValue(root, 'ACCOUNTS_FILE');
  if (value) return path.resolve(root, value.replace(/^~(?=\/|$)/, os.homedir()));
  return path.join(os.homedir(), '.config', 'mf-qa', 'accounts.json');
};

const wellFormed = account =>
  ID.test(account?.id ?? '') &&
  ACCOUNT_ENVS.includes(account.env) &&
  typeof account.role === 'string' &&
  typeof account.email === 'string' &&
  typeof account.password === 'string';

// Every well-formed account of every project, in the file's order: what a
// write starts from, so a change to one project's accounts never drops another's.
const readStore = file => {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw new AccountError(`Hesap dosyası okunamadı: ${file}`);
  }
  try {
    const data = JSON.parse(text);
    return Array.isArray(data?.accounts) ? data.accounts.filter(wellFormed) : [];
  } catch {
    throw new AccountError(`Hesap dosyası bozuk: ${file}`);
  }
};

// readAccounts(file, project): the project's accounts, in the file's order
// (per backend and role, the first is the default); none when there is no file yet.
export const readAccounts = (file, project = mediFinder()) => readStore(file).filter(account => fits(account, project));

// "hasta, hekim ya da kurum üyesi"
const either = names => (names.length > 1 ? `${names.slice(0, -1).join(', ')} ya da ${names.at(-1)}` : names.join(''));

// Written whole into a new file and moved over the old one, so a run reading
// it meanwhile never sees half of it; the folder and the file are the owner's alone.
const writeAccounts = (file, accounts) => {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify({ version: 1, accounts }, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(temporary, file);
  fs.chmodSync(file, 0o600);
};

// What the dashboard may know of an account: everything but the password.
export const publicAccount = ({ password, ...account }) => account;

// Local time, as the packages' build-info.txt writes it ("2026-10-31 14:05").
const now = () => {
  const date = new Date();
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
const text = (value, max) => String(value ?? '').trim().slice(0, max);

// saveAccount(file, input, project): adds an account to the project, or with
// input.id changes its e-mail, username, note or password (its backend and
// role stay); an empty password keeps the saved one. Returns the account
// without its password.
export const saveAccount = (file, input, project = mediFinder()) => {
  const accounts = readStore(file);
  const id = input.id ? String(input.id) : null;
  const old = id ? accounts.find(account => account.id === id && fits(account, project)) : null;
  if (id && !old) throw new AccountError('Hesap bulunamadı.');
  const env = old?.env ?? String(input.env ?? '');
  const role = old?.role ?? String(input.role ?? '');
  if (!ACCOUNT_ENVS.includes(env)) throw new AccountError('Ortam test ya da canlı olmalı.');
  if (!roleKeys(project).includes(role)) throw new AccountError(`Rol ${either(Object.values(roleNames(project)))} olmalı.`);
  const email = text(input.email, 200);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AccountError('Geçerli bir e-posta yaz.');
  const username = text(input.username, 150);
  if (/\s/.test(username)) throw new AccountError('Kullanıcı adında boşluk olmaz.');
  // A password is kept as typed: spaces may belong to it.
  const password = typeof input.password === 'string' ? input.password : '';
  if (!old && !password) throw new AccountError('Şifreyi yaz.');
  if (password.length > 200) throw new AccountError('Şifre çok uzun.');
  if (accounts.some(account => account.id !== id && fits(account, project) && account.env === env && account.role === role && account.email.toLowerCase() === email.toLowerCase())) {
    throw new AccountError('Bu ortamda bu rol için aynı e-postayla bir hesap zaten var.');
  }
  const at = now();
  const account = {
    id: old?.id ?? crypto.randomBytes(6).toString('hex'),
    project: project.id,
    env,
    role,
    email,
    username,
    label: text(input.label, 60),
    password: password || old.password,
    passwordAt: password ? at : old.passwordAt,
    createdAt: old?.createdAt ?? at,
    updatedAt: at,
  };
  writeAccounts(file, old ? accounts.map(item => (item.id === id ? account : item)) : [...accounts, account]);
  return publicAccount(account);
};

export const removeAccount = (file, id, project = mediFinder()) => {
  const accounts = readStore(file);
  if (!accounts.some(account => account.id === id && fits(account, project))) throw new AccountError('Hesap bulunamadı.');
  writeAccounts(file, accounts.filter(account => account.id !== id));
};

// makeDefault(file, id, project): the account goes first among its backend
// and role's, so runs without a choice (the nightly run, test plans, the
// Terminal) use it.
export const makeDefault = (file, id, project = mediFinder()) => {
  const accounts = readStore(file);
  const account = accounts.find(item => item.id === id && fits(item, project));
  if (!account) throw new AccountError('Hesap bulunamadı.');
  writeAccounts(file, [account, ...accounts.filter(item => item.id !== id)]);
};

// The choice of a run, "patient=<id>,practitioner=<id>", as an object.
export const parseChoice = (value, project = mediFinder()) =>
  Object.fromEntries(
    String(value ?? '')
      .split(',')
      .map(pair => pair.split('='))
      .filter(([role, id]) => roleKeys(project).includes(role) && ID.test(id ?? '')),
  );

// pickAccounts(accounts, env, choice, project): each role's account for a run
// on env: the chosen one when it is that backend's and role's, else the default.
export const pickAccounts = (accounts, env, choice = {}, project = mediFinder()) =>
  Object.fromEntries(
    roleKeys(project).flatMap(role => {
      const own = accounts.filter(account => account.env === env && account.role === role);
      const account = own.find(item => item.id === choice[role]) ?? own[0];
      return account ? [[role, account]] : [];
    }),
  );

const shellQuote = value => `'${String(value).replace(/'/g, `'\\''`)}'`;
const variable = (role, key) => `MAESTRO_${role.toUpperCase().replace(/-/g, '_')}_${key}`;

// exportLines(picked): the lines a run evals; Maestro reads MAESTRO_* by itself.
export const exportLines = picked =>
  Object.entries(picked).flatMap(([role, account]) => [
    `export ${variable(role, 'EMAIL')}=${shellQuote(account.email)}`,
    `export ${variable(role, 'PASSWORD')}=${shellQuote(account.password)}`,
    ...(account.username ? [`export ${variable(role, 'USERNAME')}=${shellQuote(account.username)}`] : []),
  ]);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, env] = process.argv.slice(2);
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
  try {
    if (!['list', 'export'].includes(command) || !ACCOUNT_ENVS.includes(env)) {
      console.error('Kullanım: node scripts/lib/accounts.mjs list|export test|prod');
      process.exit(1);
    }
    // The project in use's accounts (accountsFrom: another project's).
    const project = accountsProject(projectOf(root));
    const picked = pickAccounts(readAccounts(accountsFile(root), project), env, parseChoice(process.env.ACCOUNTS, project), project);
    if (command === 'list') {
      for (const role of roleKeys(project)) console.log(`${role}: ${picked[role] ? 'var' : 'yok'}`);
    } else {
      for (const line of exportLines(picked)) console.log(line);
    }
  } catch (error) {
    console.error(error instanceof AccountError ? error.message : String(error));
    process.exit(1);
  }
}
