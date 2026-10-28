// Compares the Turkish texts that the flows and the written cases look for
// with the app's translations (src/i18n/tr.json in mf-mobile) at two commits:
// the package a test plan tests and the one the flows were written for (the
// package in use). A text the second has and the first lacks is a screen the
// tested package does not show. Used by `scripts/test-plan.mjs check-texts`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const appRepo = () => process.env.APP_REPO || path.join(os.homedir(), 'Desktop', 'Projects', 'mf-mobile');
const git = (...args) =>
  execFileSync('git', ['-C', appRepo(), ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

// Without {{placeholders}} and quotes, spaces collapsed, lowercased the Turkish way.
const normalize = text =>
  text
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/[“”"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('tr');

// Every translated string at a commit, normalized.
export const translations = commit => {
  const values = node => Object.values(node).flatMap(value => (value && typeof value === 'object' ? values(value) : [String(value)]));
  return values(JSON.parse(git('show', `${commit}:src/i18n/tr.json`))).map(normalize);
};

export const isAncestor = (older, newer) => {
  try {
    git('merge-base', '--is-ancestor', older, newer);
    return true;
  } catch {
    return false;
  }
};

// The fixed parts of a flow's selectors, its subflows included. A selector is
// a regex: what stays between its wildcards (and between the ", " that join
// the parts of an accessibility label) is what the screen must show.
const SELECTOR = /(?:tapOn|assertVisible|assertNotVisible|text|visible|notVisible|element):\s*"([^"]+)"/;
const RUN_FLOW = /runFlow:\s*(?:file:\s*)?["']?([^"'\s]+\.yaml)/;
const WILDCARDS = /\\\\?\(|\\\\?\)|\(\?:|\)\?|\.\*|\.\+|\[0-9\]\+|\\d\+|[()?^$|+*\\]/g;
export const flowTexts = (file, seen = new Set()) => {
  const texts = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (/^\s*#/.test(line)) continue;
    const selector = line.match(SELECTOR)?.[1];
    if (selector && !selector.includes('${')) {
      const pieces = selector.replace(WILDCARDS, '\u0000').split(/\u0000|, /);
      texts.push(...pieces.map(piece => piece.trim()).filter(piece => piece.length >= 3 && !/^[0-9%]+$/.test(piece)));
    }
    const sub = line.match(RUN_FLOW)?.[1];
    const subFile = sub && path.resolve(path.dirname(file), sub);
    if (subFile && !seen.has(subFile) && fs.existsSync(subFile)) {
      seen.add(subFile);
      texts.push(...flowTexts(subFile, seen));
    }
  }
  return [...new Set(texts)];
};

// The screen texts a written case quotes.
export const caseTexts = section => [...new Set([...section.matchAll(/"([^"\n]{3,80})"/g)].map(match => match[1]))];

// The texts the reference translations have and the target's lack.
export const missingTexts = (texts, target, reference) =>
  texts.filter(text => {
    const wanted = normalize(text);
    return wanted.length >= 3 && reference.some(value => value.includes(wanted)) && !target.some(value => value.includes(wanted));
  });
