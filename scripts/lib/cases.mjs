// Written manual cases (projects/medifinder/test-cases/<area>.md), shared by the dashboard
// (dashboard/server.mjs) and scripts/test-plan.mjs. Each case starts with
// "### TC-<AREA>-<n> · <title>". Its "**Otomasyon:**" line starts with one of
// AUTOMATION_STATES, names its blockers after "Engel:" with the BLOCKERS words
// and its flows as `maestro/flows/<area>/<file>.yaml`
// (projects/medifinder/test-cases/README.md, "Otomasyon durumu"). A "**Sürüm:**" line
// (scripts/lib/since.mjs) in a case, or in the file's header for all its
// cases, names the first app version whose behaviour the case describes.
import fs from 'node:fs';
import path from 'node:path';
import { caseLabel } from './since.mjs';
import { projectDir, projectOf } from './projects.mjs';

// A case id: TC-<AREA>-<n> (MediFinder) or with more parts, TC-DC-AYAR-001
// (a project's prefix first), or a Linear task's number and the case's,
// TC-SER-1051-01 (7W). CASE_ID_SOURCE is for patterns built around it.
export const CASE_ID_SOURCE = 'TC-[A-Z]+(?:-[A-Z]+)*-\\d+(?:-\\d+)?';
export const CASE_ID = new RegExp(`^${CASE_ID_SOURCE}$`);
const HEADING_ID = new RegExp(`^### (${CASE_ID_SOURCE})`);
export const caseIdOf = section => section.match(HEADING_ID)?.[1] ?? null;

export const AUTOMATION_STATES = ['Otomatik', 'Kısmen', 'Yazılabilir', 'Engelli', 'Elle kalır'];
export const BLOCKERS = ['erişilebilirlik düzeltmesi', 'gerçek cihaz', 'test hesabı', 'test verisi', 'e-posta kodu', 'onay gerekli'];

export const automationOf = line => {
  const text = line.trim();
  const after = text.split('Engel:')[1]?.trim() ?? '';
  const blockers = after
    .split(';')
    .map(item => item.trim().replace(/\.$/, ''))
    .filter(item => item && !/^yok\b/i.test(item))
    .map(item => {
      const kind = BLOCKERS.find(word => item.toLocaleLowerCase('tr').startsWith(word)) ?? null;
      return { kind, note: item.match(/\((.*)\)/)?.[1] ?? (kind ? null : item) };
    });
  let status = AUTOMATION_STATES.find(state => text.startsWith(state)) ?? null;
  if (!status && text.startsWith('Elle')) status = blockers.length ? 'Engelli' : 'Yazılabilir';
  const writable = status === 'Yazılabilir' || (status === 'Kısmen' && /Kalanı yazılabilir/.test(text));
  const flows = [...text.matchAll(/`maestro\/flows\/([^`]+\.yaml)`/g)].map(([, file]) => file);
  return { status, writable, blockers, text, flows };
};

// The cases of a case file, one section each.
export const caseSections = md => md.split(/^(?=### TC-)/m).filter(part => part.startsWith('### TC-'));

// A case's version label: its own, else the one in its file's header.
export const fileLabel = md => caseLabel(md.split(/^### TC-/m)[0]);
export const sectionLabel = (section, fallback) => caseLabel(section) ?? fallback ?? null;

// Every case of every case file, for scripts: id, file, its section, automation and version label.
export const readCases = root => {
  const dir = projectDir(root, projectOf(root), 'cases');
  return fs
    .readdirSync(dir)
    .filter(file => file.endsWith('.md') && file !== 'README.md')
    .flatMap(file => {
      const md = fs.readFileSync(path.join(dir, file), 'utf8');
      const fallback = fileLabel(md);
      return caseSections(md).map(section => ({
        id: caseIdOf(section),
        file,
        section,
        automation: automationOf(section.match(/\*\*Otomasyon:\*\*(.*)/)?.[1] ?? ''),
        since: sectionLabel(section, fallback),
      }));
    });
};
