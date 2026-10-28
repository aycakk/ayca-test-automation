// Read-only questions about the app's code (mf-mobile, APP_REPO) at a commit:
// its version, whether one commit contains another, its Turkish texts. Shared
// by the dashboard and the scripts; nothing here changes the app's repo.
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const appRepo = () => process.env.APP_REPO || path.join(os.homedir(), 'Desktop', 'Projects', 'mf-mobile');

export const git = (...args) =>
  execFileSync('git', ['-C', appRepo(), ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });

export const fullCommit = commit => git('rev-parse', '--verify', `${commit}^{commit}`).trim();

const PBXPROJ = 'ios/MediFinder.xcodeproj/project.pbxproj';

// "1.6.4 (11)": MARKETING_VERSION and MEDIFINDER_BUILD_NUMBER of the Xcode project.
export const versionAt = commit => {
  const project = git('show', `${commit}:${PBXPROJ}`);
  const marketing = project.match(/MARKETING_VERSION = ([^;]+);/)?.[1];
  const build = project.match(/MEDIFINDER_BUILD_NUMBER = ([^;]+);/)?.[1];
  return marketing ? `${marketing}${build ? ` (${build})` : ''}` : null;
};

export const commitDate = commit => git('log', '-1', '--format=%ad', '--date=short', commit).trim();

// Whether `older` is `newer` or one of its ancestors: the code of `newer` contains it.
const ancestry = new Map();
export const isAncestor = (older, newer) => {
  const key = `${older}:${newer}`;
  if (!ancestry.has(key)) {
    let result;
    try {
      git('merge-base', '--is-ancestor', older, newer);
      result = true;
    } catch (error) {
      // Exit status 1 means "not an ancestor"; anything else (unknown commit, no repo) is unknown.
      result = error.status === 1 ? false : null;
    }
    ancestry.set(key, result);
  }
  return ancestry.get(key);
};

// Without {{placeholders}} and quotes, spaces collapsed, lowercased the Turkish way.
export const normalizeText = text =>
  text
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/[“”"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('tr');

// The app's Turkish texts (src/i18n/tr.json) at a commit, as [key, value] pairs.
export const translationEntries = commit => {
  const entries = (node, prefix) =>
    Object.entries(node).flatMap(([key, value]) =>
      value && typeof value === 'object' ? entries(value, `${prefix}${key}.`) : [[`${prefix}${key}`, String(value)]],
    );
  return entries(JSON.parse(git('show', `${commit}:src/i18n/tr.json`)), '');
};

// Every translated string at a commit, normalized.
export const translations = commit => translationEntries(commit).map(([, value]) => normalizeText(value));

// The first commit (oldest first) up to `at` that added a path, or that
// added a text to src/i18n/tr.json; null when there is none.
export const firstCommitWithPath = (repoPath, at) =>
  git('log', '--reverse', '--diff-filter=A', '--format=%H', at, '--', repoPath).split('\n')[0] || null;
export const firstCommitWithText = (text, at) => git('log', '--reverse', `-S${text}`, '--format=%H', at, '--', 'src/i18n/tr.json').split('\n')[0] || null;
