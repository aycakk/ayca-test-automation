// What a run's folder and summary say, for the dashboard (dashboard/server.mjs)
// and the run's report page (scripts/lib/report-html.mjs): the folder's name
// reports/<date>_<time>-[<env>-]<kind>, the kinds' Turkish names, the app's
// areas, and the result line of summary.md.

// The app's areas, in the order the dashboard shows them. An area's automated
// flows live in maestro/flows/<key>/ and its written manual cases in
// docs/test-cases/<cases>; docs/areas.md maps each to the app's code.
export const AREAS = [
  { key: 'onboarding', name: 'Açılış', icon: 'phone', cases: 'onboarding.md' },
  { key: 'auth', name: 'Giriş ve oturum', icon: 'key', cases: 'auth-session.md' },
  { key: 'home', name: 'Ana sayfa', icon: 'home', cases: 'home.md' },
  { key: 'search', name: 'Arama ve keşif', icon: 'search', cases: 'search.md' },
  { key: 'profile', name: 'Uzman profili', icon: 'idCard', cases: 'profile.md' },
  { key: 'community', name: 'Topluluk', icon: 'users', cases: 'community.md' },
  { key: 'quote', name: 'Teklif ve Talebim', icon: 'quote', cases: 'my-request-quote.md' },
  { key: 'messaging', name: 'Mesajlar', icon: 'mail', cases: 'messaging.md' },
  { key: 'notifications', name: 'Bildirim ve bağlantılar', icon: 'bell', cases: 'notifications-deeplinks.md' },
  { key: 'payments', name: 'Ödeme ve abonelik', icon: 'card', cases: 'payments-subscription.md' },
  { key: 'list-sales', name: 'Liste satışı', icon: 'listSales', cases: 'list-sales.md' },
  { key: 'leads', name: 'Lead havuzu', icon: 'leads', cases: 'lead-pool.md' },
  { key: 'roles', name: 'Roller ve ekip', icon: 'team', cases: 'roles-permissions.md' },
  { key: 'account', name: 'Hesap ve ayarlar', icon: 'settings', cases: 'profile-settings.md' },
  { key: 'emergency', name: 'Acil durum', icon: 'emergency', cases: 'emergency.md' },
];
export const AREA_NAMES = Object.fromEntries(AREAS.map(area => [area.key, area.name]));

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
