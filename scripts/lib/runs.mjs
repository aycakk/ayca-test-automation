// What a run's folder and summary say, for the dashboard (dashboard/server.mjs)
// and the run's report page (scripts/lib/report-html.mjs): the folder's name
// reports/<date>_<time>-[<env>-]<kind>, the kinds' Turkish names, the app's
// areas, and the result line of summary.md.

import { DEFAULT_PROJECT, areaNames, projectById } from './projects.mjs';

// MediFinder's areas, in the order the dashboard shows them (projects/
// medifinder/project.json; a project's own are in its definition). An area's
// automated flows live in projects/medifinder/maestro/flows/<key>/ and its written manual cases in
// projects/medifinder/test-cases/<cases>; docs/areas.md maps each to the app's code.
export const AREAS = projectById(DEFAULT_PROJECT).areas;
export const AREA_NAMES = areaNames(projectById(DEFAULT_PROJECT));

// Report folder suffixes (reports/<date>_<time>-[<env>-]<kind>) and their names.
export const KIND_LABELS = {
  smoke: 'Smoke testi',
  regression: 'Regresyon testi',
  'known-bug': 'Bilinen hatalar',
  'signed-in': 'Hesaplı testler',
  'prod-safe': 'Canlı kontrol',
  all: 'Tüm testler',
  'language-tour': 'Dil kontrolü',
  'api-readiness': 'Sunucu kontrolü',
};
// The suffix may hold any flow file name (Turkish letters, spaces), never a path.
export const RUN_ID = /^(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})-([^/\\\0]+)$/;

export const summaryResult = md => md.match(/^\| Sonuç \| \*\*(.*)\*\* \|$/m)?.[1] ?? null;

export const statusOf = (kind, result) => {
  if (!result) return 'none';
  if (kind === 'known-bug') return /düzelmiş/.test(result) ? 'info' : 'warn';
  if (kind === 'api-readiness') {
    const count = re => Number(result.match(re)?.[1] ?? 0);
    if (count(/canlıda eksik (\d+)/) > 0) return 'fail';
    return count(/ikisinde eksik (\d+)/) > 0 ? 'warn' : 'pass';
  }
  if (kind === 'language-tour') {
    const m = result.match(/(\d+)\/(\d+) dil geçti/);
    return m && m[1] === m[2] ? 'pass' : 'fail';
  }
  if (/KALDI|Hiçbir test çalışmadı/.test(result)) return 'fail';
  return /geçti/.test(result) ? 'pass' : 'none';
};
