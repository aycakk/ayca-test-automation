// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  AccountError,
  exportLines,
  makeDefault,
  parseChoice,
  pickAccounts,
  readAccounts,
  removeAccount,
  saveAccount,
} from '../lib/accounts.mjs';

const MODULE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'accounts.mjs');

const withStore = run => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'accounts-'));
  try {
    run(path.join(dir, 'mf-qa', 'accounts.json'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
};

test('saveAccount keeps the password in a file only its owner reads, and never returns it', () => {
  withStore(file => {
    assert.deepEqual(readAccounts(file), []);
    const saved = saveAccount(file, { env: 'test', role: 'patient', email: ' hasta@example.com ', password: ' p@ss word ', label: 'Ana hasta' });
    assert.equal(saved.password, undefined);
    assert.equal(saved.email, 'hasta@example.com');
    assert.match(saved.id, /^[0-9a-f]{12}$/);
    assert.equal(fs.statSync(file).mode & 0o777, 0o600);
    assert.equal(fs.statSync(path.dirname(file)).mode & 0o777, 0o700);
    // A password is kept as typed.
    assert.equal(readAccounts(file)[0].password, ' p@ss word ');
  });
});

test('saveAccount refuses what a run could not use', () => {
  withStore(file => {
    const refused = (input, message) => assert.throws(() => saveAccount(file, input), error => error instanceof AccountError && message.test(error.message));
    refused({ env: 'staging', role: 'patient', email: 'a@example.com', password: 'x' }, /Ortam/);
    refused({ env: 'test', role: 'admin', email: 'a@example.com', password: 'x' }, /Rol/);
    refused({ env: 'test', role: 'patient', email: 'not-an-email', password: 'x' }, /e-posta/);
    refused({ env: 'test', role: 'patient', email: 'a@example.com', password: '' }, /Şifre/);
    refused({ env: 'test', role: 'patient', email: 'a@example.com', username: 'iki kelime', password: 'x' }, /Kullanıcı adı/);
    saveAccount(file, { env: 'test', role: 'patient', email: 'a@example.com', password: 'x' });
    refused({ env: 'test', role: 'patient', email: 'A@example.com', password: 'y' }, /zaten var/);
    // The same e-mail on the other backend or in another role is another account.
    saveAccount(file, { env: 'prod', role: 'patient', email: 'a@example.com', password: 'y' });
    saveAccount(file, { env: 'test', role: 'practitioner', email: 'a@example.com', password: 'z' });
    assert.equal(readAccounts(file).length, 3);
  });
});

test('an edit keeps the password unless a new one is typed, and keeps its backend and role', () => {
  withStore(file => {
    const { id } = saveAccount(file, { env: 'test', role: 'patient', email: 'a@example.com', password: 'eski' });
    saveAccount(file, { id, env: 'prod', role: 'practitioner', email: 'b@example.com', username: 'hasta_qa', password: '' });
    let [account] = readAccounts(file);
    assert.deepEqual([account.env, account.role, account.email, account.username, account.password], ['test', 'patient', 'b@example.com', 'hasta_qa', 'eski']);
    saveAccount(file, { id, email: 'b@example.com', password: 'yeni' });
    [account] = readAccounts(file);
    assert.equal(account.password, 'yeni');
    assert.throws(() => saveAccount(file, { id: 'ffffffffffff', email: 'c@example.com' }), /bulunamadı/);
  });
});

test('the first account of a backend and role is its default; a run may choose another', () => {
  withStore(file => {
    const first = saveAccount(file, { env: 'test', role: 'patient', email: 'bir@example.com', password: '1' });
    const second = saveAccount(file, { env: 'test', role: 'patient', email: 'iki@example.com', password: '2' });
    const live = saveAccount(file, { env: 'prod', role: 'patient', email: 'canli@example.com', password: '3' });
    const doctor = saveAccount(file, { env: 'test', role: 'practitioner', email: 'hekim@example.com', password: '4' });
    const accounts = () => readAccounts(file);
    assert.equal(pickAccounts(accounts(), 'test').patient.id, first.id);
    assert.equal(pickAccounts(accounts(), 'test', { patient: second.id }).patient.id, second.id);
    // A choice from the other backend falls back to the default.
    assert.equal(pickAccounts(accounts(), 'test', { patient: live.id }).patient.id, first.id);
    assert.deepEqual(Object.keys(pickAccounts(accounts(), 'prod')), ['patient']);
    assert.equal(pickAccounts(accounts(), 'test').practitioner.id, doctor.id);
    makeDefault(file, second.id);
    assert.equal(pickAccounts(accounts(), 'test').patient.id, second.id);
    removeAccount(file, second.id);
    assert.equal(pickAccounts(accounts(), 'test').patient.id, first.id);
    assert.throws(() => removeAccount(file, second.id), /bulunamadı/);
    assert.deepEqual(parseChoice(`patient=${first.id},practitioner=zz,owner=${first.id}`), { patient: first.id });
  });
});

test('exportLines survive the shell with any password, and the CLI exports a run\'s choice', () => {
  withStore(file => {
    const password = `a'b "c" $HOME \\ \`x\``;
    const first = saveAccount(file, { env: 'test', role: 'provider-admin', email: 'kurum@example.com', username: 'kurum_qa', password });
    const second = saveAccount(file, { env: 'test', role: 'provider-admin', email: 'kurum2@example.com', password: 'ikinci' });
    const lines = exportLines(pickAccounts(readAccounts(file), 'test'));
    const shell = script => execFileSync('/bin/bash', ['-c', script], { encoding: 'utf8' });
    assert.equal(shell(`${lines.join('\n')}\nprintf '%s|%s|%s' "$MAESTRO_PROVIDER_ADMIN_EMAIL" "$MAESTRO_PROVIDER_ADMIN_PASSWORD" "$MAESTRO_PROVIDER_ADMIN_USERNAME"`), `kurum@example.com|${password}|kurum_qa`);

    const cli = (args, env = {}) =>
      execFileSync(process.execPath, [MODULE, ...args], { env: { ...process.env, ACCOUNTS_FILE: file, ...env }, encoding: 'utf8' });
    assert.match(cli(['list', 'test']), /^patient: yok\npractitioner: yok\nprovider-admin: var\nprovider-member: yok\n$/);
    assert.equal(cli(['export', 'prod']), '');
    const chosen = cli(['export', 'test'], { ACCOUNTS: `provider-admin=${second.id}` });
    assert.match(chosen, /MAESTRO_PROVIDER_ADMIN_EMAIL='kurum2@example\.com'/);
    assert.doesNotMatch(chosen, /USERNAME/);
    assert.ok(first.id);
  });
});

// A second app with roles of its own; its accounts share the file with MediFinder's.
const OTHER = { id: 'diger', name: 'Diğer', roles: [{ key: 'expert', name: 'uzman', match: 'uzman' }, { key: 'customer', name: 'müşteri', match: 'müşteri' }] };

test("each project sees only its own accounts, and a write to one never drops another's", () => {
  withStore(file => {
    const patient = saveAccount(file, { env: 'test', role: 'patient', email: 'hasta@example.com', password: '1' });
    const expert = saveAccount(file, { env: 'test', role: 'expert', email: 'uzman@example.com', password: '2' }, OTHER);
    assert.deepEqual(readAccounts(file).map(item => item.id), [patient.id]);
    assert.deepEqual(readAccounts(file, OTHER).map(item => item.id), [expert.id]);
    assert.equal(readAccounts(file, OTHER)[0].project, 'diger');
    // An account written before projects has none: it is MediFinder's.
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    delete raw.accounts[0].project;
    fs.writeFileSync(file, JSON.stringify(raw));
    assert.deepEqual(readAccounts(file).map(item => item.id), [patient.id]);
    // Roles are the project's; the same e-mail in another project is another account.
    assert.throws(() => saveAccount(file, { env: 'test', role: 'patient', email: 'x@example.com', password: '3' }, OTHER), /Rol uzman ya da müşteri olmalı/);
    saveAccount(file, { env: 'test', role: 'expert', email: 'hasta@example.com', password: '4' }, OTHER);
    // One project's id is unknown to the other's changes.
    assert.throws(() => removeAccount(file, expert.id), /bulunamadı/);
    assert.throws(() => makeDefault(file, patient.id, OTHER), /bulunamadı/);
    removeAccount(file, patient.id);
    assert.equal(readAccounts(file).length, 0);
    assert.equal(readAccounts(file, OTHER).length, 2);
    assert.deepEqual(Object.keys(pickAccounts(readAccounts(file, OTHER), 'test', parseChoice(`expert=${expert.id},patient=${patient.id}`, OTHER), OTHER)), ['expert']);
  });
});
