// Written manual cases (docs/test-cases/<area>.md), shared by the dashboard
// (dashboard/server.mjs) and scripts/test-plan.mjs. Each case starts with
// "### TC-<AREA>-<n> · <title>". Its "**Otomasyon:**" line starts with one of
// AUTOMATION_STATES, names its blockers after "Engel:" with the BLOCKERS words
// and its flows as `maestro/flows/<area>/<file>.yaml`
// (docs/test-cases/README.md, "Otomasyon durumu").
import fs from 'node:fs';
import path from 'node:path';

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

// Every case of every case file, for scripts: id, file, its section and automation.
export const readCases = root => {
  const dir = path.join(root, 'docs', 'test-cases');
  return fs
    .readdirSync(dir)
    .filter(file => file.endsWith('.md') && file !== 'README.md')
    .flatMap(file =>
      caseSections(fs.readFileSync(path.join(dir, file), 'utf8')).map(section => ({
        id: section.match(/^### (TC-[A-Z]+-\d+)/)?.[1] ?? null,
        file,
        section,
        automation: automationOf(section.match(/\*\*Otomasyon:\*\*(.*)/)?.[1] ?? ''),
      })),
    );
};
