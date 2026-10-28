// Version labels: the first app version whose behaviour a written case or a
// flow describes, with the app commit that brought it. Cases and flows follow
// the newest app, so a package older than the label lacks what they test.
//   written case: - **Sürüm:** 1.6.4 (11) ve sonrası (`34971c65`)
//                 (in a case file's header it covers every case of the file)
//   flow:         # since: 1.6.4 (11) 34971c65   (a comment in the flow's header)
// A package has a labelled item when its commit contains the label's commit;
// the version alone is not enough, because one build number spans several
// commits. Without the app's repo, the versions are compared instead.
import { isAncestor } from './app.mjs';

const VERSION = '(\\d+\\.\\d+\\.\\d+(?: \\(\\d+\\))?)';
const CASE_LABEL = new RegExp(`\\*\\*Sürüm:\\*\\*\\s*${VERSION}[^\`\\n]*\`([0-9a-f]{7,40})\``);
const FLOW_LABEL = new RegExp(`^#\\s*since:\\s*${VERSION}\\s+([0-9a-f]{7,40})\\s*$`, 'm');

const parse = (text, pattern) => {
  const match = (text ?? '').match(pattern);
  return match ? { version: match[1], commit: match[2] } : null;
};
export const caseLabel = text => parse(text, CASE_LABEL);
export const flowLabel = header => parse(header, FLOW_LABEL);

// "1.6.4 (11)" → [1, 6, 4, 11]
export const versionParts = version => (version ?? '').match(/\d+/g)?.map(Number) ?? [];
export const compareVersions = (a, b) => {
  const [x, y] = [versionParts(a), versionParts(b)];
  for (let i = 0; i < Math.max(x.length, y.length); i += 1) {
    if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) - (y[i] ?? 0);
  }
  return 0;
};

// pkg: { full or id (commit), version }. True when it has what the label marks.
export const packageHas = (pkg, label) => {
  if (!label) return true;
  const commit = pkg?.full ?? pkg?.id;
  const known = commit ? isAncestor(label.commit, commit) : null;
  if (known !== null) return known;
  return compareVersions(pkg?.version, label.version) >= 0;
};

// The Turkish reason a plan shows for an item its package lacks.
export const missingReason = label => `${label.version} sürümünde geldi (\`${label.commit.slice(0, 8)}\`); bu pakette yok.`;
