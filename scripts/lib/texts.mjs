// The Turkish texts that the flows and the written cases look for, compared
// with the app's translations (src/i18n/tr.json, scripts/lib/app.mjs) at two
// commits: the package a test plan tests and the one the flows were written
// for (the package in use). A text the second has and the first lacks is a
// screen the tested package does not show. Used by
// `scripts/test-plan.mjs check-texts` and `scripts/app-code.mjs since`.
import fs from 'node:fs';
import path from 'node:path';
import { normalizeText } from './app.mjs';

// The fixed parts of a flow's selectors, its subflows included. A selector is
// a regex: what stays between its wildcards (and between the ", " that join
// the parts of an accessibility label) is what the screen must show.
const SELECTOR = /(?:tapOn|assertVisible|assertNotVisible|text|visible|notVisible|element):\s*"([^"]+)"/;
const RUN_FLOW = /runFlow:\s*(?:file:\s*)?["']?([^"'\s]+\.yaml)/;
const WILDCARDS = /\\\\?\(|\\\\?\)|\(\?:|\)\?|\.\*|\.\+|\[0-9\]\+|\\d\+|[()?^$|+*\\]/g;
export const selectorPieces = selector =>
  selector.includes('${')
    ? []
    : selector
        .replace(WILDCARDS, '\u0000')
        .split(/\u0000|, /)
        .map(piece => piece.trim())
        .filter(piece => piece.length >= 3 && !/^[0-9%]+$/.test(piece));

export const flowTexts = (file, seen = new Set()) => {
  const texts = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (/^\s*#/.test(line)) continue;
    const selector = line.match(SELECTOR)?.[1];
    if (selector) texts.push(...selectorPieces(selector));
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

export const hasText = (text, translations) => {
  const wanted = normalizeText(text);
  return wanted.length >= 3 && translations.some(value => value.includes(wanted));
};

// The texts the reference translations have and the target's lack.
export const missingTexts = (texts, target, reference) => texts.filter(text => hasText(text, reference) && !hasText(text, target));
