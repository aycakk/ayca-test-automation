// The test dashboard, page side (the app under test is the project the
// sidebar picks: state.server.project). Everything comes from
// dashboard/server.mjs; this file only draws it and sends button presses.
'use strict';

// Lucide icons (ISC licence): 24×24 stroke drawings.
const ICONS = {
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  stop: '<rect width="14" height="14" x="5" y="5" rx="2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  pass: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  fail: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
  warn: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  info: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
  none: '<circle cx="12" cy="12" r="10" stroke-dasharray="3 3"/>',
  spinner: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M6 13H2"/><path d="M3 21c0-2.1 1.7-3.9 3.8-4"/><path d="M20.97 5c0 2.1-1.6 3.8-3.5 4"/><path d="M22 13h-4"/><path d="M17.2 17c2.1.1 3.8 1.9 3.8 4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
  layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
  radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  hammer: '<path d="m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  about: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  key: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  idCard: '<path d="M16 10h2"/><path d="M16 14h2"/><path d="M6.17 15a3 3 0 0 1 5.66 0"/><circle cx="9" cy="11" r="2"/><rect x="2" y="5" width="20" height="14" rx="2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  quote: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>',
  listSales: '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  leads: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  team: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  emergency: '<path d="M7 18v-6a5 5 0 1 1 10 0v6"/><path d="M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z"/><path d="M21 12h1"/><path d="M18.5 4.5 18 5"/><path d="M2 12h1"/><path d="M12 2v1"/><path d="m4.929 4.929.707.707"/><path d="M12 12v6"/>',
  steps: '<path d="M9 5h11"/><path d="M9 12h11"/><path d="M9 19h11"/><path d="m3 5 1.5 1.5L7 4"/><path d="m3 12 1.5 1.5L7 11"/><path d="m3 19 1.5 1.5L7 18"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
};

// The test groups on the overview, in two sections: what checks a package
// (in the order it is usually run) and the extra checks. kind/env find their
// latest report. "Hepsi" runs all of them like the nightly run, from the
// first section's header.
const SUITES = [
  { key: 'smoke', kind: 'smoke', env: 'test', group: 'package', title: 'Smoke testi', desc: 'Paket test edilmeye değer mi?', icon: 'zap', minutes: 3, tip: 'Temel ekranlar açılıyor mu? Yeni bir pakette ilk koşulan test; kalırsa paket geliştiriciye geri gider.' },
  { key: 'regression', kind: 'regression', env: 'test', group: 'package', title: 'Regresyon testi', desc: 'Eskiden çalışan bozuldu mu?', icon: 'shield', minutes: 9, tip: 'Riskli alanların derin kontrolü: regression etiketli bütün testler (bugün giriş ve kayıt).' },
  { key: 'signed-in', kind: 'signed-in', env: 'test', group: 'package', title: 'Hesaplı testler', desc: 'Hasta, hekim, klinik hesaplarıyla', icon: 'user', minutes: 15, needsAccount: true, tip: "Test hesaplarıyla giriş yapan testler. Hesaplar Hesaplar sayfasında; test ortamında hesap yoksa bu grup çalışmaz." },
  { key: 'known-bug', kind: 'known-bug', env: 'test', group: 'package', title: 'Bilinen hatalar', desc: 'Açık hatalar düzeldi mi?', icon: 'bug', minutes: 2, tip: 'Bildirilen hataların doğru davranışını bekleyen testler: kalmaları beklenir, geçen hata düzelmiştir.' },
  { key: 'language-tour', kind: 'language-tour', env: 'test', group: 'extra', title: 'Dil kontrolü', desc: '16 dilde ekran metinleri', icon: 'globe', minutes: 6, tip: 'Uygulama 16 dilde açılır; karşılama ve ana sayfa metinleri çeviri dosyalarıyla karşılaştırılır. iOS simülatöründe, kullanımdaki iOS test paketiyle koşar: dili iOS\'un açılış ayarı değiştirir.' },
  { key: 'api-readiness', kind: 'api-readiness', env: null, group: 'extra', title: 'Sunucu kontrolü', desc: 'API uçları test ve canlıda var mı?', icon: 'server', minutes: 2, tip: 'Uygulamanın çağırdığı API uçları test ve canlı sunucuda var mı? Canlıda eksik uç yayını durdurur.' },
  { key: 'prod', kind: 'prod-safe', env: 'prod', group: 'extra', title: 'Canlı kontrol', desc: 'Canlı sunucuda, veri yazmadan', icon: 'radio', minutes: 3, prod: true, tip: 'Veri yazmayan testler canlı test paketiyle canlı sunucuda: mağazaya göndermeden önceki son kontrol.' },
  { key: 'nightly', kind: 'nightly', env: null, title: 'Hepsi', icon: 'layers', minutes: 30, confirm: true, tip: 'Gece turunun aynısı: kullanımdaki paketlerle bütün grupları sırayla çalıştırır.' },
];
const SUITE_GROUPS = [
  { key: 'package', title: 'Paket kontrolü', tip: 'Yeni bir pakette sırayla koşulanlar: önce smoke, sonra regresyon, hesaplı testler ve bilinen hatalar.' },
  { key: 'extra', title: 'Ek kontroller', tip: 'Gerektiğinde koşulanlar: dil metinleri, sunucu uçları ve mağaza öncesi canlı sunucu.' },
];
// The pages in the sidebar; each shows the element #tab-<key>.
const TABS = [
  { key: 'overview', title: 'Genel bakış', icon: 'activity', tip: 'Test grupları ve kullanımdaki paketler: hangi testlerin nasıl geçtiği' },
  { key: 'packages', title: 'Paketler', icon: 'package', tip: "Paket kütüphanesi: commit'i yaz, ortamı seç, paketi hazırla; hangisinin kullanımda olduğunu seç" },
  { key: 'accounts', title: 'Hesaplar', icon: 'key', tip: 'Giriş gerektiren testlerin hesapları: test ve canlı ortam için role göre ekle, şifresini değiştir, sil' },
  { key: 'plan', title: 'Test planı', icon: 'clipboard', tip: 'İki paketi karşılaştır: değişen alanlar, çalıştırılacak otomatik senaryolar ve denenecek manuel senaryolar' },
  { key: 'areas', title: 'Senaryolar', icon: 'steps', tip: 'Bütün senaryolar, otomatik ve manuel: alanlara göre kartlar; filtre ya da aramayla gruplu liste' },
  { key: 'history', title: 'Geçmiş', icon: 'history', tip: "Panelden, Terminal'den ve gece turundan başlatılan bütün çalıştırmalar" },
  { key: 'guide', title: 'Rehber', icon: 'doc', tip: 'Proje rehberi: panelin sayfaları, klasörler, betikler ve modüller ne işe yarar' },
];
// How a test's tags read in the area view.
const TAG_NAMES = {
  smoke: 'Smoke',
  regression: 'Regresyon',
  'known-bug': 'Bilinen hata',
  write: 'Veri yazar',
  'signed-in': 'Hesaplı',
  'prod-safe': 'Canlıda da',
  iphone: "iPhone'da da",
  deeplink: 'Bağlantı',
  'as-patient': 'Hasta hesabı',
  'as-practitioner': 'Hekim hesabı',
  'as-provider-admin': 'Kurum yöneticisi hesabı',
  'as-provider-member': 'Kurum üyesi hesabı',
};
// The roles of the test accounts (scripts/accounts.sh), as a signed-in flow
// names them in its as-<role> tag: the project's (state.server.project.roles);
// MediFinder's until the server answers.
const DEFAULT_ROLE_NAMES = { patient: 'hasta', practitioner: 'hekim', 'provider-admin': 'kurum yöneticisi', 'provider-member': 'kurum üyesi' };
const projectRoles = () => state.server?.project?.roles ?? Object.entries(DEFAULT_ROLE_NAMES).map(([key, name]) => ({ key, name, tip: null }));
const roleNameMap = () => Object.fromEntries(projectRoles().map(role => [role.key, role.name]));
const capitalize = text => text.replace(/^./, letter => letter.toLocaleUpperCase('tr'));
// The role filter of the scenarios page. A guest flow is one that does not sign
// in; a written case's roles come from its "Rol:" line (the server reads them).
const roleFilters = () => [
  { key: 'all', title: 'Tümü', tip: 'Bütün roller' },
  ...(state.server?.project && !state.server.project.guest ? [] : [{ key: 'guest', title: 'Misafir', tip: state.server?.project?.guest?.tip ?? 'Giriş yapmadan: misafir ve oturumsuz kullanıcı' }]),
  ...projectRoles().map(role => ({ key: role.key, title: capitalize(role.name), tip: role.tip ?? `${capitalize(role.name)} hesabıyla` })),
];
const forRole = (flow, role) => role === 'all' || (role === 'guest' ? !flow.tags.includes('signed-in') : flow.tags.includes(`as-${role}`));
const caseForRole = (item, role) => role === 'all' || item.roles.includes(role);
// The automation filter of the scenarios page. "Yazılabilir" is what the queue takes.
const CASE_STATUS_FILTERS = [
  {
    key: 'writable',
    title: 'Yazılabilir',
    tip: 'Otomatik testi bugün yazılabilen manuel senaryolar, kalanı yazılabilen kısmen otomatik olanlar dahil; + ile otomasyon sırasına eklenir',
    test: item => item.automation.writable,
  },
  { key: 'Kısmen', title: 'Kısmen', tip: 'Bazı adımlarını otomatik bir test kontrol ediyor', test: item => item.automation.status === 'Kısmen' },
  { key: 'Engelli', title: 'Engelli', tip: 'Otomatik testini bir engel bekletiyor', test: item => item.automation.status === 'Engelli' },
  { key: 'Elle kalır', title: 'Manuel kalır', tip: 'Doğası gereği manuel yapılır', test: item => item.automation.status === 'Elle kalır' },
  { key: 'Otomatik', title: 'Otomatik', tip: 'Bütün adımlarını otomatik testler kontrol ediyor', test: item => item.automation.status === 'Otomatik' },
];
// Nightly summary lines name their groups like this.
// Older summaries name some groups differently (Girişli, Dil turu, API).
const NIGHTLY_KINDS = {
  Smoke: 'smoke',
  Regresyon: 'regression',
  'Bilinen hatalar': 'known-bug',
  Hesaplı: 'signed-in',
  Girişli: 'signed-in',
  Dil: 'language-tour',
  'Dil turu': 'language-tour',
  Canlı: 'prod-safe',
  Sunucu: 'api-readiness',
  API: 'api-readiness',
};
// How a nightly group reads in its pill.
const NIGHTLY_NAMES = { smoke: 'Smoke', regression: 'Regresyon', 'known-bug': 'Bilinen hatalar', 'signed-in': 'Hesaplı', 'language-tour': 'Dil', 'prod-safe': 'Canlı', 'api-readiness': 'Sunucu' };
const LANGUAGE_NAMES = {
  ar: 'Arapça', de: 'Almanca', en: 'İngilizce', es: 'İspanyolca', fr: 'Fransızca', hi: 'Hintçe', it: 'İtalyanca', ja: 'Japonca',
  ko: 'Korece', pl: 'Lehçe', pt: 'Portekizce', ro: 'Romence', ru: 'Rusça', sr: 'Sırpça', tr: 'Türkçe', zh: 'Çince',
};
const STATUS_WORDS = { pass: 'geçti', fail: 'kaldı', warn: 'hata sürüyor', info: 'düzelmiş olabilir', none: 'sonuç yok' };

const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {}
  },
};

const state = {
  server: null,
  flows: [],
  areas: [],
  runs: [],
  nightly: [],
  loaded: false,
  tab: TABS.some(tab => tab.key === storage.get('tab')) ? storage.get('tab') : 'overview',
  historyLimit: 12,
  // Checked against the project's roles when the page draws (renderAreas).
  role: storage.get('role') || 'all',
  kind: ['all', 'auto', 'manual'].includes(storage.get('kind')) ? storage.get('kind') : 'all',
  catalogPriorities: new Set((storage.get('catalogPriorities') ?? '').split(',').filter(level => /^P[0-2]$/.test(level))),
  catalogStatuses: new Set((storage.get('catalogStatuses') ?? '').split(',').filter(key => ['writable', 'Kısmen', 'Engelli', 'Elle kalır', 'Otomatik'].includes(key))),
  openNights: new Set(),
  packages: [],
  plans: [],
  planId: null,
  planDetail: null,
  planNotice: null,
  planWatch: undefined,
  cases: [],
  queue: [],
  planBase: '',
  planTarget: '',
  buildEnv: null,
  buildCommit: '',
  // Where the accounts file is and whether it reads (the Hesaplar page).
  accountsMeta: null,
  // The document the Rehber page shows: { path, markdown, error }.
  doc: null,
  filter: '',
  logOpen: false,
  dismissed: storage.get('dismissedRun'),
  // The automation box the tester closed (its session's start time).
  dismissedAutomation: storage.get('dismissedAutomation'),
  wasActive: false,
  keys: {},
};

const $ = selector => document.querySelector(selector);

// Builds DOM nodes; text always goes in as text, never as HTML.
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    // Shown by the page's own tooltip (see Tooltips), not the browser's.
    else if (key === 'title') node.dataset.tip = value;
    // A disabled button must stay hoverable so its tooltip can say why, which
    // the disabled attribute prevents: it gets aria-disabled and no click handler.
    else if (key === 'disabled' && tag === 'button') node.setAttribute('aria-disabled', 'true');
    else if (key.startsWith('on')) {
      if (!(key === 'onclick' && tag === 'button' && props.disabled)) node.addEventListener(key.slice(2), value);
    } else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};

const icon = (name, extra = '') => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', `icon ${extra}`.trim());
  svg.innerHTML = ICONS[name] ?? '';
  return svg;
};
const statusIcon = status => icon(status === 'running' ? 'spinner' : status, `st ${status} ${status === 'running' ? 'spin' : ''}`);

// Redraws a part only when what it shows has changed, so hover and scroll stay put.
const redraw = (name, key, draw) => {
  const serial = JSON.stringify(key);
  if (state.keys[name] === serial) return;
  state.keys[name] = serial;
  draw();
  // A redraw may have replaced the element whose tooltip is showing.
  if (tipTarget && !tipTarget.isConnected) hideTip();
};

// ── Tooltips ───────────────────────────────────────────────────────────────

// One tooltip for the whole page: an element with data-tip shows it almost at
// once on hover or keyboard focus, readable and on several lines, instead of
// the browser's late and tiny title.
const tooltip = el('div', { class: 'tip', id: 'tip', role: 'tooltip' });
let tipTarget = null;
let tipTimer = null;

const showTip = target => {
  // A modal dialog sits in the top layer: the tooltip has to be inside it to show over it.
  const host = target.closest('dialog[open]') ?? document.body;
  if (tooltip.parentElement !== host) host.append(tooltip);
  tooltip.textContent = target.dataset.tip;
  const box = target.getBoundingClientRect();
  const size = tooltip.getBoundingClientRect();
  const below = box.top - size.height - 10 < 4;
  const left = Math.max(8, Math.min(box.left + box.width / 2 - size.width / 2, window.innerWidth - size.width - 8));
  tooltip.style.top = `${below ? box.bottom + 10 : box.top - size.height - 10}px`;
  tooltip.style.left = `${left}px`;
  tooltip.style.setProperty('--arrow', `${Math.max(12, Math.min(box.left + box.width / 2 - left, size.width - 12))}px`);
  tooltip.dataset.side = below ? 'below' : 'above';
  tooltip.classList.add('on');
  target.setAttribute('aria-describedby', 'tip');
  tipTarget = target;
};

const hideTip = () => {
  clearTimeout(tipTimer);
  tipTarget?.removeAttribute('aria-describedby');
  tipTarget = null;
  tooltip.classList.remove('on');
};

const tipOwner = node => (node instanceof Element ? node.closest('[data-tip]') : null);

document.addEventListener('pointerover', event => {
  const target = tipOwner(event.target);
  if (target === tipTarget) return;
  hideTip();
  if (target?.dataset.tip) tipTimer = setTimeout(() => showTip(target), 120);
});
document.addEventListener('pointerout', event => {
  if (!event.relatedTarget) hideTip();
});
// On focus only for keyboard users: focus that returns to a button when a
// dialog closes must not pop up its tooltip under the mouse.
let keyboardUsed = false;
document.addEventListener('focusin', event => {
  const target = tipOwner(event.target);
  if (keyboardUsed && target?.dataset.tip) showTip(target);
});
document.addEventListener('focusout', hideTip);
document.addEventListener('pointerdown', () => {
  keyboardUsed = false;
  hideTip();
});
document.addEventListener('keydown', event => {
  keyboardUsed = true;
  if (event.key === 'Escape') hideTip();
});
window.addEventListener('scroll', hideTip, true);
window.addEventListener('resize', hideTip);

const api = async (path, body) => {
  const options = body === undefined
    ? {}
    : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-MF-Panel': '1' }, body: JSON.stringify(body) };
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || `HTTP ${response.status}`), { data });
  return data;
};

// ── Wording ─────────────────────────────────────────────────────────────────

const toDate = value => new Date(String(value).replace(' ', 'T'));
const formatTime = value => toDate(value).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const ago = value => {
  const minutes = Math.round((Date.now() - toDate(value)) / 60000);
  if (minutes < 1) return 'şimdi';
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} sa önce`;
  const days = Math.round(hours / 24);
  return days === 1 ? 'dün' : `${days} gün önce`;
};

const formatDuration = ms => {
  const seconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  return minutes ? `${minutes} dk ${seconds % 60} sn` : `${seconds} sn`;
};

// Mirrors statusOf in server.mjs, for the groups inside a nightly summary.
const statusOf = (kind, result) => {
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

// "17/17 geçti, 7m 45s" → "17/17"; the full result stays in the run's details.
const shortResult = (kind, result) => {
  if (!result) return 'sonuç yok';
  let m;
  if (kind === 'known-bug') {
    if ((m = result.match(/^(\d+)\/\d+ hata düzelmiş görünüyor \((\d+) hâlâ var\)/))) {
      return m[2] === '0' ? `${m[1]} düzelmiş` : `${m[2]} açık · ${m[1]} düzelmiş`;
    }
    if ((m = result.match(/^(\d+)\/\d+ (?:hata hâlâ var|KALDI)/))) return `${m[1]} açık hata`;
  }
  if (kind === 'api-readiness') {
    const prod = Number(result.match(/canlıda eksik (\d+)/)?.[1] ?? 0);
    const both = Number(result.match(/ikisinde eksik (\d+)/)?.[1] ?? 0);
    if (prod) return `canlıda ${prod} eksik`;
    return both ? `${both} eksik uç` : 'eksik yok';
  }
  if ((m = result.match(/^(\d+)\/(\d+) (?:dil )?geçti/))) return `${m[1]}/${m[2]}`;
  if ((m = result.match(/^(\d+)\/\d+ KALDI/))) return `${m[1]} kaldı`;
  if (/Hiçbir test çalışmadı/.test(result)) return 'çalışmadı';
  return result;
};

const nightlyParts = headline =>
  (headline ?? '')
    .split(' · ')
    .map(part => part.match(/^(.+?): (.*)$/))
    .filter(Boolean)
    .map(([, label, result]) => {
      const kind = NIGHTLY_KINDS[label] ?? label;
      return { label: NIGHTLY_NAMES[kind] ?? label, kind, result, status: statusOf(kind, result) };
    });

const testStatus = flow => {
  if (!flow.last) return 'none';
  // A known-bug test failing means the bug is still there, as expected.
  if (flow.tags.includes('known-bug')) return flow.last.status === 'fail' ? 'warn' : 'info';
  return flow.last.status;
};

const isRunning = () => Boolean(state.server?.run?.active);

// ── Project ─────────────────────────────────────────────────────────────────
// The app under test (projects/<id>/project.json): its name in the page's
// texts, and the suites it offers (the server's project.actions).
const appName = () => state.server?.project?.name ?? 'Uygulama';
// One of the project's folders relative to the repo (flows, cases, plans, bugs), for hints.
const PROJECT_PATH_DEFAULTS = { flows: 'projects/medifinder/maestro/flows', cases: 'projects/medifinder/test-cases', plans: 'projects/medifinder/test-plans', bugs: 'projects/medifinder/bug-reports' };
const projectPath = key => state.server?.project?.paths?.[key] ?? PROJECT_PATH_DEFAULTS[key];
// The platforms it has, and whether this Mac builds its packages ("Paketi hazırla").
const projectHas = platform => !state.server?.project || state.server.project.platforms.includes(platform);
const canBuild = () => !state.server?.project || state.server.project.actions.includes('build-test');
const projectSuites = () => SUITES.filter(suite => !state.server?.project || state.server.project.actions.includes(suite.key));

// The sidebar's project choice, when there is more than one. Not while a run
// works: the server refuses, and the page says why.
const switchProject = async id => {
  try {
    await api('/api/project', { id });
    location.reload();
  } catch (error) {
    window.alert(error.message);
    renderProjectSwitch(true);
  }
};
const renderProjectSwitch = (force = false) => {
  const box = $('#project-switch');
  const list = state.server?.projects ?? [];
  const current = state.server?.project?.id;
  if (!box) return;
  box.hidden = list.length < 2;
  redraw('project-switch', [force ? Date.now() : 0, current, list.map(item => item.id).join(','), isRunning()], () =>
    box.replaceChildren(
      el('span', { class: 'package-label' }, 'Proje'),
      el(
        'select',
        {
          'aria-label': 'Test edilen uygulama',
          title: isRunning() ? 'Bir çalıştırma sürüyor; bitince proje değiştir' : 'Paneldeki her sayfa seçili uygulamayı gösterir',
          disabled: isRunning(),
          onchange: event => switchProject(event.target.value),
        },
        list.map(item => el('option', { value: item.id, selected: item.id === current }, item.name)),
      ),
    ),
  );
};
// The test accounts of the Hesaplar page, without passwords: per backend (test,
// prod) and role, the first of each its default.
const accountsOf = (env, role) => (state.server?.accounts ?? []).filter(account => account.env === env && (!role || account.role === role));
const hasAccount = (env = 'test') => accountsOf(env).length > 0;
const accountRoles = flow => flow.tags?.filter(tag => tag.startsWith('as-')).map(tag => tag.slice(3)) ?? [];
const roleNames = roles => roles.map(role => roleNameMap()[role] ?? role).join(' ve ');
// The roles a signed-in flow signs in as; one without an as-<role> tag, as a patient.
// A signed-in flow without an as-<role> tag signs in as the project's first role (MediFinder: patient).
const signInRoles = flow => (flow.tags.includes('signed-in') ? (accountRoles(flow).length ? accountRoles(flow) : [projectRoles()[0]?.key ?? 'patient']) : []);
const ENV_PLACES = { test: 'test ortamında', prod: 'canlı ortamda' };
// Whether a flow can run on a backend: guest flows always, signed-in ones once
// that backend has an account of each of their roles (any account, for one
// without a role tag: run-ios-tests.sh leaves it out only when there is none).
const missingRoles = (flow, env = 'test') => {
  if (!flow.tags.includes('signed-in')) return [];
  const roles = accountRoles(flow);
  if (!roles.length) return hasAccount(env) ? [] : [projectRoles()[0]?.key ?? 'patient'];
  return roles.filter(role => !accountsOf(env, role).length);
};
const accountReady = (flow, env = 'test') => missingRoles(flow, env).length === 0;
const accountHint = (flow, env = 'test') => `Önce ${ENV_PLACES[env]} ${roleNames(missingRoles(flow, env))} hesabı gerekir: Hesaplar sayfasından ekle`;

const latestFor = suite => {
  if (suite.kind === 'nightly') {
    const night = state.nightly[0];
    if (!night) return null;
    const parts = nightlyParts(night.headline);
    const failed = parts.filter(part => part.status === 'fail').length;
    return {
      nightly: true,
      id: night.id,
      when: night.when,
      status: !parts.length ? 'none' : failed ? 'fail' : 'pass',
      short: !parts.length ? 'özet yok' : failed ? `${failed} grupta hata` : `${parts.length} grup temiz`,
    };
  }
  const run = state.runs.find(item => item.kind === suite.kind && (!suite.env || item.env === suite.env));
  return run ? { id: run.id, when: run.when, status: run.status, short: shortResult(run.kind, run.result) } : null;
};

// ── Small Markdown renderer for the full summaries (headings, tables, lists) ──
// links(href): opens a link to another document of the project (the Rehber
// page); without it such links stay text, and headings get no anchors.

const inline = (text, links) => {
  const out = [];
  const pattern = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(text))) {
    const href = match[4];
    const external = href !== undefined && /^https?:/.test(href);
    if (href !== undefined && !external && !links) continue;
    if (match.index > last) out.push(text.slice(last, match.index));
    if (match[1] !== undefined) out.push(el('strong', {}, inline(match[1], links)));
    else if (match[2] !== undefined) out.push(el('code', {}, match[2]));
    else if (external) out.push(el('a', { href, target: '_blank', rel: 'noopener' }, match[3]));
    else {
      out.push(
        el(
          'a',
          {
            href: '#',
            onclick: event => {
              event.preventDefault();
              links(href);
            },
          },
          match[3],
        ),
      );
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
};

const markdownTable = (rows, links) => {
  const cells = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
  const isSeparator = row => /^\|[\s|:-]+\|$/.test(row.trim());
  const head = cells(rows[0]);
  const table = el('table');
  if (head.some(Boolean)) table.append(el('thead', {}, el('tr', {}, head.map(cell => el('th', {}, inline(cell, links))))));
  const body = rows.slice(1).filter(row => !isSeparator(row));
  table.append(el('tbody', {}, body.map(row => el('tr', {}, cells(row).map(cell => el('td', {}, inline(cell, links)))))));
  return el('div', { class: 'table-wrap' }, table);
};

// A heading's anchor, the same in the Rehber page's contents list: "Büyük resim" → "md-buyuk-resim".
const TR_LETTERS = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' };
const headingId = text =>
  `md-${text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, letter => TR_LETTERS[letter])
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;

const renderMarkdown = (markdown, links) => {
  const root = el('div', { class: 'md' });
  const lines = markdown.replace(/\r/g, '').split('\n');
  const structural = /^(#{1,6}\s|\||\s*[-*] |\s*\d+\. |```|> )/;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      root.append(el(`h${Math.min(heading[1].length + 2, 6)}`, { id: links ? headingId(heading[2]) : null }, inline(heading[2], links)));
      i++;
    } else if (line.startsWith('```')) {
      // A code block, as written (a diagram or commands).
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++;
      root.append(el('pre', { class: 'md-code' }, el('code', {}, code.join('\n'))));
    } else if (line.startsWith('> ')) {
      const note = [];
      while (i < lines.length && lines[i].startsWith('> ')) note.push(lines[i++].slice(2));
      root.append(el('p', { class: 'md-note' }, inline(note.join(' '), links)));
    } else if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      root.append(markdownTable(rows, links));
    } else if (/^\s*([-*]|\d+\.) /.test(line)) {
      const list = el(/^\s*\d+\. /.test(line) ? 'ol' : 'ul');
      while (i < lines.length && /^\s*([-*]|\d+\.) /.test(lines[i])) {
        list.append(el('li', {}, inline(lines[i++].replace(/^\s*([-*]|\d+\.) /, ''), links)));
      }
      root.append(list);
    } else {
      const paragraph = [];
      while (i < lines.length && lines[i].trim() && !structural.test(lines[i])) paragraph.push(lines[i++]);
      root.append(el('p', {}, inline(paragraph.join(' '), links)));
    }
  }
  return root;
};

// ── Starting and stopping ─────────────────────────────────────────────────

const start = async (body, question) => {
  if (question && !window.confirm(question)) return;
  if ($('#detail').open) $('#detail').close();
  try {
    await api('/api/run', body);
    await refreshState();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    window.alert(error.message);
  }
};

// What "Hepsini çalıştır" runs and with which packages: like the nightly run,
// it leaves out the groups whose package or account is missing (nightly.sh).
const runAllText = all => {
  const test = inUseText('test');
  const prod = inUseText('prod');
  return [
    `Bütün gruplar kullanımdaki paketlerle sırayla koşar (yaklaşık ${all.minutes} dk):`,
    test ? `• Test paketi: ${test}` : '• Test paketi yok: Smoke, Regresyon, Bilinen hatalar ve Hesaplı testler atlanır',
    test && !hasAccount('test') ? '• Test ortamında hesap yok: Hesaplı testler atlanır' : null,
    prod ? `• Canlı test paketi: ${prod}` : '• Canlı test paketi yok: Canlı kontrol atlanır',
    inUseText('test', 'ios') ? `• Dil kontrolü: iOS simülatöründe, iOS test paketi ${inUseText('test', 'ios')}` : '• iOS test paketi yok: Dil kontrolü atlanır',
    `• Sunucu kontrolü: ${test ? 'test paketinin' : "mf-mobile'daki güncel"} kodundaki uçlar`,
    'Paketleri Paketler\'de "Kullan" ile değiştirirsin.',
  ]
    .filter(Boolean)
    .join('\n');
};

// A suite that starts without the form says what it uses: { text } for its
// tooltip, or { why } when it cannot run here.
const formlessUse = suite => {
  if (suite.key === 'language-tour') {
    // It sets the app's language with iOS launch arguments: the iOS simulator, whatever the platform in use.
    const sim = state.server?.devices?.iosSim ?? {};
    if (!sim.xcode || !sim.exists) return { why: 'Dil kontrolü iOS simülatöründe koşar: önce Xcode ve "MF QA iPhone 17" gerekir (scripts/ios-simulator.sh)' };
    const ios = inUseText('test', 'ios');
    return ios ? { text: `iOS simülatöründe, kullanımdaki iOS test paketiyle: ${ios}` } : { why: "Kullanımda iOS test paketi yok: Paketler'den iOS için hazırla" };
  }
  if (suite.key === 'api-readiness') {
    const test = inUseText('test');
    return { text: test ? `Kullanımdaki test paketinin kodundaki uçlar: ${test}` : "Kullanımda test paketi yok: mf-mobile'daki güncel kod kontrol edilir" };
  }
  return null;
};

const startSuite = suite => {
  const about = suite.key === 'nightly' ? runAllText(suite) : suite.confirm ? `${suite.title} yaklaşık ${suite.minutes} dakika sürer.` : null;
  const question = simulatorBusy() ? [about, BUSY_QUESTION_TEXT()].filter(Boolean).join('\n\n') : about && `${about}\nBaşlatılsın mı?`;
  start({ action: suite.key }, question);
};

const simulatorBusy = () => Boolean(state.server?.busy.simulator || state.server?.busy.nightly || state.server?.busy.build);
// The test device: the iOS simulator or the Android phone (/api/state device).
const isAndroid = () => state.server?.device?.platform === 'android';
const onEmulator = () => isAndroid() && String(state.server?.device?.serial ?? '').startsWith('emulator-');
const deviceWord = () => (!isAndroid() ? 'Simülatör' : onEmulator() ? 'Emülatör' : 'Telefon');
const BUSY_QUESTION_TEXT = () => `${deviceWord()} şu an başka bir çalıştırmada (gece turu ya da Terminal). Sıraya girip o bitince başlasın mı?`;

// The phone and the app installed on it (/api/state phone). Its backend is read
// from the APK; on the live one (or one that could not be read) only prod-safe
// flows run there.
const phone = () => state.server?.phone ?? null;
const phoneEnv = () => (phone()?.env === 'test' ? 'test' : 'prod');
const phoneBackend = () => {
  const url = phone()?.api_url ?? '';
  if (phoneEnv() === 'test') return `test sunucusuna bağlı (${url.replace(/^https?:\/\//, '')}): bütün testler çalışır`;
  if (/^https?:/.test(url)) return `canlı sunucuya bağlı (${url.replace(/^https?:\/\//, '')}): yalnızca veri yazmayan testler çalışır`;
  return 'sunucusu okunamadı: güvenli tarafta kalınır, yalnızca veri yazmayan testler çalışır';
};
const phoneTip = () => {
  const info = phone();
  if (!isAndroid()) return null;
  if (!info?.connected) return 'Telefon bağlı değil: kabloyu ve USB hata ayıklamayı kontrol et.';
  if (!info.installed) return info.checking ? 'Telefondaki uygulama okunuyor…' : `Telefonda ${appName()} kurulu değil.`;
  return `Telefondaki uygulama: ${info.version ?? 'sürüm ?'} (${info.source ?? 'kurulu'}), ${phoneBackend()}.`;
};

// ── Run form ────────────────────────────────────────────────────────────────
// Every run of test cases (a test, an area, a test suite of the overview)
// starts from one form: the device (simulator or physical), its platform, the
// package (built on this Mac, from the library, or the one already on the
// device) and the backend. The last choice comes back next time. Each row
// checks only its own question, in this order: what cannot run is greyed out
// with the reason, and the rows after one with no answer that can run say to
// answer that one first. The server checks it all again (resolveTarget in
// server.mjs).

const RUN_CHOICE = { device: 'simulator', platform: 'android', source: 'library', env: 'test' };
const RUN_ROWS = ['device', 'platform', 'source', 'env'];
// An Android device another Maestro holds (server: heldByMaestro): every flow
// of a run there fails within a second, so the form and the devices box say so.
const MAESTRO_BUSY = 'Cihazı başka bir Maestro kullanıyor (Maestro Studio ya da bir MCP sunucusu): onu kapat ya da cihazı bırakmasını sağla, sonra koş';
// "Önce 3. adımda paketi seç": a row's name as the object of the sentence.
const RUN_ROW_NAMES = { device: 'cihazı', platform: 'platformu', source: 'paketi', env: 'ortamı' };
const loadRunChoice = () => {
  try {
    const saved = JSON.parse(storage.get('runChoice') ?? '{}');
    return Object.fromEntries(RUN_ROWS.map(row => [row, typeof saved[row] === 'string' ? saved[row] : RUN_CHOICE[row]]));
  } catch {
    return { ...RUN_CHOICE };
  }
};
// The accounts last run with, per backend and role ("test:patient": id).
const loadRunAccounts = () => {
  try {
    const saved = JSON.parse(storage.get('runAccounts') ?? '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
};
// The overview's test suites the form runs; each belongs to one backend.
const FORM_SUITES = { smoke: 'test', regression: 'test', 'signed-in': 'test', 'known-bug': 'test', prod: 'prod' };

// The flows a scope covers on a backend, as run-ios-tests.sh picks them: known
// bugs only in their own suite, flows of the other platform never, signed-in
// ones only with an account, on the live backend only prod-safe ones.
const scopeFlows = (scope, env, platform = primaryPlatform(), onIphone = false) => {
  let flows;
  if (scope.kind === 'flow') flows = [scope.flow];
  // A flow that writes data (tag write) runs only on its own.
  else if (scope.kind === 'area') flows = state.flows.filter(flow => flow.folder === scope.area.key && !flow.tags.includes('known-bug') && !flow.tags.includes('write'));
  else flows = state.flows.filter(flow => flow.tags.includes(scope.suite.kind) && !flow.tags.includes('write') && (scope.suite.kind === 'known-bug' || !flow.tags.includes('known-bug')));
  const otherPlatform = flows.filter(flow => flow.tags.includes(platform === 'ios' ? 'android-only' : 'ios-only'));
  flows = flows.filter(flow => !otherPlatform.includes(flow));
  // On the iPhone only the flows tried there (tag iphone): they start from the
  // app's own state, so one that starts at the welcome screen (flow.welcome) never can.
  const notOnIphone = onIphone ? flows.filter(flow => !flow.tags.includes('iphone')) : [];
  flows = flows.filter(flow => !notOnIphone.includes(flow));
  const unsafe = env === 'prod' ? flows.filter(flow => !flow.tags.includes('prod-safe')) : [];
  const allowed = flows.filter(flow => !unsafe.includes(flow));
  const roles = [...new Set(allowed.flatMap(signInRoles))];
  return {
    runnable: allowed.filter(flow => accountReady(flow, env)),
    unsafe: unsafe.length,
    noAccount: allowed.filter(flow => !accountReady(flow, env)).length,
    otherPlatform: otherPlatform.length,
    notOnIphone: notOnIphone.length,
    atWelcome: notOnIphone.filter(flow => flow.welcome).length,
    // The roles the flows sign in as, and those without an account on this backend.
    roles,
    missing: roles.filter(role => !accountsOf(env, role).length),
  };
};

// The tests an area's run button stands for: all but known bugs and the other
// platform's (which ones run then depends on the form's answers).
const areaRunCount = area => {
  const flows = scopeFlows({ kind: 'area', area }, 'test');
  return flows.runnable.length + flows.noAccount;
};

// The platform the tests run on by default (PLATFORM in .env), and one
// platform's packages in the library (each package names its platform).
const primaryPlatform = () => state.server?.device?.platform ?? 'android';
const libraryOf = platform => state.packages.filter(pkg => (pkg.platform ?? primaryPlatform()) === platform);
// The package a run without the form installs: the one in use (Paketler ›
// Kullan) of a platform and backend, as "1.6.5 (245) · d3c1e889"; null if none.
const inUseText = (env, platform = primaryPlatform()) => {
  const pkg = platform === primaryPlatform() ? state.server?.builds?.[env] : state.server?.otherBuilds?.[platform]?.[env];
  if (!pkg) return null;
  return pkg.installed ? `telefondaki uygulama · ${pkg.version ?? 'sürüm ?'}` : packageName(pkg);
};

// Why the iPhone leaves flows out, for the run form: those that start at the
// welcome screen never run there, the others are not approved there yet.
const IPHONE_WELCOME = "iPhone'daki uygulama sıfırlanamadığı için karşılama ekranı açılmaz";
const iphoneLeftOut = (flows, single) => {
  const untried = flows.notOnIphone - flows.atWelcome;
  if (single) {
    return flows.atWelcome
      ? `Bu test karşılama ekranıyla başlıyor: ${IPHONE_WELCOME}, bu test iPhone'da koşamaz. iOS'ta simülatörde koş`
      : "Bu test iPhone'da henüz onaylanmadı: iPhone'da yalnız orada üç kez arka arkaya geçmiş (iphone etiketli) testler koşar";
  }
  return [
    flows.atWelcome ? `${flows.atWelcome} test karşılama ekranıyla başlıyor (${IPHONE_WELCOME})` : null,
    untried ? `${untried} test iPhone'da henüz onaylanmadı` : null,
  ]
    .filter(Boolean)
    .join(', ');
};

// The app on the iPhone as "1.6.6 (40)".
const iphoneAppText = app => (app ? `${app.version ?? '?'}${app.build ? ` (${app.build})` : ''}` : null);
// The app on the chosen device: the Android phone's, the emulator's while it is
// on, or the iPhone's (from TestFlight, which talks to the test backend).
const deviceApp = choice => {
  const devices = state.server?.devices ?? {};
  if (choice.platform === 'ios') {
    const iphone = devices.iphone ?? {};
    return choice.device === 'physical' && iphone.connected && iphone.app
      ? { installed: true, env: 'test', version: iphoneAppText(iphone.app), source: 'TestFlight' }
      : null;
  }
  return choice.device === 'physical' ? devices.androidPhone ?? null : devices.androidEmulator?.app ?? null;
};
const phoneModel = () => String(phone()?.device || 'telefon').replace(/ \(Android [^)]*\)$/, '');

// Which answer of each row can run now, and why not. Each row asks only its own
// question: the device, the platform's device, the package (whether the
// platform has one at all), the backend (whether it has one for it). fix:
// "packages" when the answer is to prepare a package on the Paketler page.
const runOptions = (choice, scope) => {
  const devices = state.server?.devices ?? {};
  const emu = devices.androidEmulator ?? {};
  const sim = devices.iosSim ?? {};
  const phoneInfo = devices.androidPhone ?? {};
  const iphone = devices.iphone ?? {};
  const ios = choice.platform === 'ios';
  const onIphone = ios && choice.device === 'physical';
  const platformName = PLATFORM_NAMES[choice.platform] ?? choice.platform;
  const app = deviceApp(choice);
  const appEnv = app?.installed ? (app.env === 'test' ? 'test' : 'prod') : null;
  const suiteEnv = scope.kind === 'suite' ? FORM_SUITES[scope.suite.key] : null;
  const has = env => libraryOf(choice.platform).some(pkg => pkg.env === env);
  const ok = (yes, why, fix = null) => ({ ok: Boolean(yes), why: yes ? null : why, fix: yes ? null : fix });
  const noPackage = what => `Kütüphanede ${platformName} ${what} yok: Paketler'den hazırla`;
  // The iOS simulator runs a package from the iOS library; the iPhone its
  // TestFlight app, once the server finds it ready (iphoneReadiness).
  const simReady = Boolean(sim.xcode && sim.exists);
  const iosWhy =
    choice.device === 'physical'
      ? `${iphone.why ?? 'iPhone hazır değil'} (Cihazlar kutusunda iPhone satırına tıkla: Rehber'deki adımlar)`
      : !sim.xcode
        ? 'Xcode yok: iOS simülatörü için Xcode gerekir'
        : 'iOS simülatörü yok: scripts/ios-simulator.sh ile oluştur';
  const installedWhy = onIphone
    ? `iPhone'da ${appName()} yok: TestFlight'tan kur`
    : choice.device === 'physical'
      ? phoneInfo.connected
        ? `Telefonda ${appName()} yok ya da henüz okunuyor`
        : 'Telefon bağlı değil'
      : emu.connected
        ? `Emülatörde ${appName()} yok ya da henüz okunuyor`
        : 'Emülatör kapalı: üzerindeki uygulama okunamaz';
  const appServer = appEnv === 'test' ? 'test' : 'canlı';
  const appEnvWhy = onIphone
    ? "iPhone'daki TestFlight sürümü test sunucusuna bağlı"
    : `Cihazdaki uygulama ${appServer} sunucusuna bağlı (paketin içinden okundu)`;
  // A suite belongs to one backend: the device's app must talk to that one.
  const suiteClash = Boolean(suiteEnv && appEnv && suiteEnv !== appEnv);
  const clashWhy = suiteClash ? `${scope.suite.title} ${suiteEnv === 'test' ? 'test' : 'canlı'} sunucusunda koşar; cihazdaki uygulama ${appServer} sunucusuna bağlı` : null;
  const options = {
    device: {
      simulator: ok(emu.exists !== false || simReady, 'Simülatör yok: scripts/android-emulator.sh ya da scripts/ios-simulator.sh ile oluştur'),
      physical: ok(phoneInfo.connected || iphone.connected, "Telefon ya da iPhone bağlı değil: kabloyla bağla (telefonda USB hata ayıklama açık, iPhone'un kilidi açık olmalı)"),
    },
    platform: {
      android: ok(
        isAndroid() && (choice.device === 'physical' ? phoneInfo.connected && !phoneInfo.maestroBusy : emu.exists !== false && !emu.maestroBusy),
        !isAndroid()
          ? "Bu Mac'te testler iOS'ta koşuyor (.env: PLATFORM)"
          : choice.device === 'physical'
            ? (phoneInfo.connected ? MAESTRO_BUSY : 'Telefon bağlı değil')
            : (emu.exists === false ? 'Emülatör yok' : MAESTRO_BUSY),
      ),
      ios: ok(choice.device === 'simulator' ? simReady : iphone.ready, iosWhy),
    },
    source: {
      library: onIphone
        ? ok(false, "iPhone'a bilgisayardan paket kurulmaz: iPhone'da TestFlight'tan kurulu uygulamayla koşulur")
        : ok(libraryOf(choice.platform).length, noPackage('paketi'), 'packages'),
      installed: ok(
        (!ios || onIphone) && app?.installed && !suiteClash,
        ios && !onIphone ? 'iOS simülatöründe yalnız bilgisayarda derlenmiş paketle koşulur: her koşu paketi temiz kurar' : clashWhy ?? installedWhy,
      ),
    },
    env:
      choice.source === 'installed'
        ? {
            test: ok(appEnv === 'test', appEnvWhy),
            prod: ok(appEnv === 'prod', appEnvWhy),
          }
        : {
            test: suiteEnv === 'prod' ? ok(false, 'Canlı kontrol canlı sunucuda koşar') : ok(has('test'), noPackage('test paketi'), 'packages'),
            prod:
              suiteEnv === 'test'
                ? ok(false, `${scope.suite.title} test sunucusunda koşar; canlıda Canlı kontrol'ü çalıştır`)
                : ok(has('prod'), noPackage('canlı test paketi'), 'packages'),
          },
  };
  // The rows after the first one with no answer that can run wait for it.
  const waiting = RUN_ROWS.findIndex(row => !options[row][choice[row]]?.ok);
  if (waiting >= 0) {
    for (const row of RUN_ROWS.slice(waiting + 1)) {
      for (const key of Object.keys(options[row])) options[row][key] = ok(false, `Önce ${waiting + 1}. adımda ${RUN_ROW_NAMES[RUN_ROWS[waiting]]} seç`);
    }
  }
  return { ...options, app, appEnv, suiteEnv };
};

// Each row in order keeps its answer when it can run, else takes the first that
// can. With none, it takes one a new package would make possible, so that the
// form points to the package to prepare (Canlı kontrol: the live one), else it
// keeps its answer.
const normalizeRunChoice = (choice, scope) => {
  const next = { ...choice };
  for (const row of RUN_ROWS) {
    const options = runOptions(next, scope)[row];
    if (options[next[row]]?.ok) continue;
    const keys = Object.keys(options);
    next[row] = keys.find(key => options[key].ok) ?? (options[next[row]]?.fix ? next[row] : keys.find(key => options[key].fix)) ?? next[row];
  }
  return next;
};

const openRunForm = scope => {
  let choice = normalizeRunChoice(loadRunChoice(), scope);
  // Phone + a package from this Mac removes the phone's own app: one tick to agree.
  let agreed = false;
  // The package picked for this run, per backend; the one in use by default.
  const picked = {};
  // The account picked per backend and role ("test:patient"): the last one run
  // with, else the default (the first of the Hesaplar page).
  const chosen = loadRunAccounts();
  const holder = el('div', { class: 'run-form' });
  const title = scope.kind === 'flow' ? scope.flow.name : scope.kind === 'area' ? scope.area.name : scope.suite.title;
  const sub = scope.kind === 'flow' ? 'Tek test' : scope.kind === 'area' ? 'Alanın otomatik testleri' : scope.suite.desc;

  const draw = () => {
    choice = normalizeRunChoice(choice, scope);
    const opts = runOptions(choice, scope);
    const { app, appEnv } = opts;
    const env = choice.source === 'installed' ? appEnv ?? 'prod' : choice.env;
    const ios = choice.platform === 'ios';
    const library = libraryOf(choice.platform).filter(pkg => pkg.env === env);
    const pickKey = `${choice.platform}:${env}`;
    const pkg = library.find(item => item.id === picked[pickKey]) ?? library.find(item => item.inUse) ?? library[0] ?? null;
    const onIphone = ios && choice.device === 'physical';
    const flows = scopeFlows(scope, env, choice.platform, onIphone);
    // 5: the account of each role the tests sign in as, from this backend's.
    const accountOf = role => {
      const own = accountsOf(env, role);
      return own.find(account => account.id === chosen[`${env}:${role}`]) ?? own[0] ?? null;
    };
    const count = flows.runnable.length;
    const onPhone = choice.device === 'physical' && !ios;
    const replacesApp = onPhone && choice.source === 'library';
    const emu = state.server?.devices?.androidEmulator ?? {};
    const sim = state.server?.devices?.iosSim ?? {};
    const iphone = state.server?.devices?.iphone ?? {};

    const set = (row, value) => {
      choice = { ...choice, [row]: value };
      draw();
    };
    const seg = (row, items) =>
      el(
        'div',
        { class: 'seg', role: 'group' },
        items.map(([key, label, extra]) =>
          el(
            'button',
            { type: 'button', 'aria-pressed': String(choice[row] === key), disabled: !opts[row][key].ok, title: opts[row][key].why, onclick: () => set(row, key) },
            label,
            extra ?? null,
          ),
        ),
      );
    const line = (n, label, control, ...detail) =>
      el('div', { class: 'run-row' }, el('span', { class: 'run-num' }, n), el('span', { class: 'run-label' }, label), el('div', { class: 'run-control' }, control, ...detail));

    // The first row with no answer that can run: the rows after it wait, and
    // only the rows before it show what their answer means.
    const stuck = RUN_ROWS.find(row => !opts[row][choice[row]]?.ok);
    const answered = row => !stuck || RUN_ROWS.indexOf(row) < RUN_ROWS.indexOf(stuck);

    // The device the first two answers name, said once: under the platform.
    const deviceDetail = onIphone
      ? `${iphone.model ?? 'iPhone'}${iphone.os ? ` (iOS ${iphone.os})` : ''} · ${!iphone.connected ? 'bağlı değil' : iphone.locked ? 'kilitli: kilidini aç' : 'bağlı: kilidi açık kalmalı'}`
      : ios
        ? `"${sim.name ?? 'MF QA iPhone 17'}" simülatörü${sim.os ? ` (${sim.os})` : ''} · ${sim.booted ? 'açık' : 'kapalı'}: her koşu yeniden başlatır ve paketi temiz kurar`
        : onPhone
          ? `${phoneModel()} · ${phone()?.connected ? 'bağlı' : 'bağlı değil'}`
          : `Android emülatörü (${emu.avd ?? 'MF_QA_Pixel'}) · ${emu.connected ? 'açık' : 'kapalı: koşu açar (1–2 dk)'}`;
    const appText = app?.installed
      ? [app.version ?? 'sürüm ?', app.source === 'Play Store' ? 'Google Play' : app.source === 'adb' ? 'bilgisayardan kuruldu' : app.source, appEnv === 'test' ? 'test sunucusu' : 'canlı sunucu', app.ota && !['off', '?'].includes(app.ota) ? `OTA: ${app.ota}` : null]
          .filter(Boolean)
          .join(' · ')
      : opts.source.installed.why;
    // The package: which one of the library for the backend below, or the app on the device.
    const packageDetail =
      choice.source === 'library'
        ? library.length
          ? el(
              'select',
              {
                'aria-label': 'Paket',
                onchange: event => {
                  picked[pickKey] = event.target.value;
                  draw();
                },
              },
              library.map(item => el('option', { value: item.id, selected: item.id === pkg?.id }, `${packageName(item)} · ${packageWhen(item)}${item.inUse ? ' (kullanımda)' : ''}`)),
            )
          : null
        : el('span', { class: 'run-detail' }, `${onIphone ? "iPhone'da" : onPhone ? 'Telefonda' : 'Emülatörde'}: ${appText}`);

    // What to know before the run starts, once every row has an answer.
    const notes = [];
    const note = (text, tone = 'info') => notes.push(el('p', { class: `package-warn ${tone === 'info' ? 'info' : ''}` }, icon(tone === 'info' ? 'about' : 'warn'), text));
    if (simulatorBusy() && !isRunning()) note('Cihaz şu an başka bir işte (gece turu ya da Terminal): koşu sıraya girer, o bitince başlar.');
    if (!stuck) {
      if (env === 'prod') note(`Canlı sunucuda yalnız veri yazmayan testler koşar${flows.unsafe ? `: ${flows.unsafe} test atlanır` : ''}.`);
      if (flows.noAccount && count) note(`${flows.noAccount} test için ${ENV_PLACES[env]} ${roleNames(flows.missing)} hesabı yok: atlanır.`, 'warn');
      if (flows.otherPlatform) note(ios ? `${flows.otherPlatform} test Android'e özel: iOS'ta koşmaz.` : `${flows.otherPlatform} test iOS'a özel: Android'de koşmaz.`);
      if (onPhone && choice.source === 'installed' && !state.server?.project?.keepAppData) note(`Her test uygulamanın verisini siler: telefondaki ${appName()} oturumu kapanır.`, 'warn');
      if (scope.kind === 'flow' && scope.flow.tags.includes('write')) note('Bu test veri yazar (dosyasının başındaki açıklamada ne yazdığı var): yalnız test hesabında koş. Gruplarda ve alan koşularında koşmaz.', 'warn');
      if (flows.notOnIphone && count) note(`${iphoneLeftOut(flows)}: atlanır.`);
      if (onIphone) note("iPhone'daki uygulama silinmez, sıfırlanmaz: testler onun o anki durumundan başlar. Misafir testleri için uygulamada oturum kapalı olmalı.");
    }
    const confirm = replacesApp && !stuck
      ? el(
          'label',
          { class: 'run-confirm' },
          el('input', {
            type: 'checkbox',
            checked: agreed,
            onchange: event => {
              agreed = event.target.checked;
              draw();
            },
          }),
          el(
            'span',
            {},
            `Anladım: telefondaki ${appName()} kaldırılır (Play Store sürümü ve verisi dahil, oturum kapanır) ve bu paket kurulur. Play sürümüne dönmek için onu Play'den yeniden kurarım.`,
          ),
        )
      : null;

    const where = onIphone ? `iPhone'da (${iphone.model ?? 'iPhone'})` : ios ? 'iOS simülatöründe' : onPhone ? `Telefonda (${phoneModel()})` : 'Android emülatöründe';
    const what =
      choice.source === 'installed'
        ? `cihazdaki ${app?.version ?? 'uygulama'} ile`
        : pkg
          ? `bilgisayardaki ${envInfo(env).title.toLocaleLowerCase('tr')} ${packageName(pkg)} ile`
          : 'paket olmadan';
    // The roles the tests sign in as that have an account here (row 5).
    const pickRoles = flows.roles.filter(role => accountsOf(env, role).length);
    const withAccounts = pickRoles.length ? ` ${roleNames(pickRoles)} ${pickRoles.length > 1 ? 'hesaplarıyla' : 'hesabıyla'}` : '';
    const summary = `${where}, ${what}, ${env === 'prod' ? 'canlı sunucuda' : 'test sunucusunda'}${withAccounts} ${count} test koşacak.`;
    // The summary line says what will run, or in its place the first thing in
    // the way: a run going on, the first row with no answer, no test to run.
    const hold = isRunning()
      ? { why: 'Başka bir çalıştırma sürüyor: bitince başlat' }
      : stuck
        ? opts[stuck][choice[stuck]]
        : !count && flows.noAccount
          ? { why: `${ENV_TITLES[env]} için ${roleNames(flows.missing)} hesabı yok: Hesaplar'dan ekle`, fix: 'accounts' }
          : !count && flows.notOnIphone
            ? { why: scope.kind === 'flow' ? iphoneLeftOut(flows, true) : `iPhone'da koşacak test yok: ${iphoneLeftOut(flows)}` }
            : !count
              ? { why: 'Bu seçimle koşacak test yok' }
              : null;
    const blocked = hold?.why ?? (replacesApp && !agreed ? 'Önce telefondaki uygulamanın kaldırılacağını onayla' : null);
    // The Paketler page, ready to prepare a package for this platform and backend.
    const openPackages = () => {
      state.buildPlatform = choice.platform;
      state.buildEnv = choice.env;
      $('#detail').close();
      showTab('packages');
    };
    const openAccounts = () => {
      $('#detail').close();
      showTab('accounts');
    };

    const run = () => {
      if (blocked) return;
      storage.set('runChoice', JSON.stringify(choice));
      const accounts = Object.fromEntries(pickRoles.map(role => [role, accountOf(role).id]));
      storage.set('runAccounts', JSON.stringify({ ...loadRunAccounts(), ...Object.fromEntries(pickRoles.map(role => [`${env}:${role}`, accounts[role]])) }));
      const body = scope.kind === 'flow' ? { action: 'flow', file: scope.flow.file } : scope.kind === 'area' ? { action: 'area', area: scope.area.key } : { action: scope.suite.key };
      body.target = {
        ...choice,
        env,
        package: choice.source === 'library' && pkg && !pkg.inUse ? pkg.id : null,
        replace: replacesApp && agreed,
        accounts,
      };
      start(body);
    };

    holder.replaceChildren(
      ...[
        line(1, 'Cihaz', seg('device', [['simulator', 'Simülatör'], ['physical', 'Fiziksel']])),
        line(2, 'Platform', seg('platform', [['android', 'Android'], ['ios', 'iOS']]), answered('platform') ? el('span', { class: 'run-detail' }, deviceDetail) : null),
        line(3, 'Paket', seg('source', [['library', 'Bilgisayarda derlenmiş'], ['installed', 'Cihazdaki']]), answered('source') ? packageDetail : null),
        line(4, 'Ortam', seg('env', [['test', 'Test', envChip('test')], ['prod', 'Canlı', envChip('prod')]])),
        // 5: one select per role that has accounts on this backend; a role
        // without one is said once, in the notes or in the summary's place.
        !stuck && pickRoles.length
          ? line(
              5,
              'Hesap',
              el(
                'div',
                { class: 'run-accounts' },
                pickRoles.map(role =>
                  el(
                    'label',
                    { class: 'run-account' },
                    el('span', { class: 'run-account-role' }, roleTitle(role)),
                    el(
                      'select',
                      {
                        'aria-label': `${roleTitle(role)} hesabı`,
                        onchange: event => {
                          chosen[`${env}:${role}`] = event.target.value;
                          draw();
                        },
                      },
                      accountsOf(env, role).map((account, index) =>
                        el('option', { value: account.id, selected: account.id === accountOf(role)?.id }, `${accountName(account)}${index ? '' : ' (varsayılan)'}`),
                      ),
                    ),
                  ),
                ),
              ),
            )
          : null,
        notes.length ? el('div', { class: 'run-notes' }, notes) : null,
        confirm,
        hold
          ? el(
              'p',
              { class: 'run-summary held' },
              icon('about'),
              el('span', {}, `${hold.why}.`),
              hold.fix === 'packages' ? el('button', { type: 'button', class: 'btn small', onclick: openPackages }, icon('package'), "Paketler'e git") : null,
              hold.fix === 'accounts' ? el('button', { type: 'button', class: 'btn small', onclick: openAccounts }, icon('key'), "Hesaplar'a git") : null,
            )
          : el('p', { class: 'run-summary' }, icon('play'), summary),
        el(
          'div',
          { class: 'run-actions' },
          el('button', { type: 'button', class: 'btn', onclick: () => $('#detail').close() }, 'İptal'),
          el('button', { type: 'button', class: 'btn primary', disabled: Boolean(blocked), title: blocked ?? summary, onclick: run }, icon('play'), 'Çalıştır'),
        ),
      ].filter(Boolean),
    );
  };

  showDialog([el('span', { class: 'd-icon' }, icon('play')), el('div', {}, el('div', { class: 'd-title' }, title), el('div', { class: 'd-sub' }, sub))], [holder]);
  draw();
  // Devices come and go while the form is open: it follows the page's refresh.
  state.runForm = { holder, draw, key: runFormKey() };
};
// What the form shows from the server; a change redraws an open form.
const runFormKey = () => JSON.stringify([state.server?.devices, state.packages.map(pkg => [pkg.platform, pkg.env, pkg.id, pkg.inUse]), isRunning(), simulatorBusy(), state.server?.accounts]);

const stop = async () => {
  if (!window.confirm('Çalışan test durdurulsun mu?')) return;
  try {
    await api('/api/stop', {});
    await refreshState();
  } catch (error) {
    window.alert(error.message);
  }
};

// ── Top bar ─────────────────────────────────────────────────────────────────

// One test device in the sidebar's device box: a status dot (on, off, needs
// setup, or live backend), the platform and one short line; the tooltip has
// the details, what runs there and how to fix what is missing.
const deviceRow = ({ platform, status, line, app, tip, onclick }) =>
  el(
    onclick ? 'button' : 'div',
    { type: onclick ? 'button' : null, class: `dev-row ${status}`, title: tip, onclick },
    el('span', { class: 'dev-dot' }),
    el(
      'span',
      { class: 'dev-main' },
      el('span', { class: 'dev-title' }, platform),
      el('span', { class: 'dev-sub' }, line),
      app ? el('span', { class: 'dev-sub dev-app' }, app) : null,
    ),
  );
const deviceGroup = (title, rows) => el('div', { class: 'dev-group' }, el('div', { class: 'dev-group-head' }, title), el('div', { class: 'dev-card' }, rows));

// What the device box's dots mean, for its ⓘ button (tooltip and window).
const DEVICE_LEGEND = [
  ['on', 'Yeşil', 'Cihaz açık ya da bağlı: test başlatılabilir.'],
  ['off', 'Gri', 'Cihaz kapalı ya da bağlı değil. Emülatör ilk koşuda kendiliğinden açılır; telefon ve iPhone kabloyla bağlanıp kilidi açılınca yeşile döner.'],
  ['warn', 'Sarı', "Kurulum eksik ya da cihaz meşgul: ör. simülatör ya da emülatör oluşturulmamış, Xcode yok, telefonda ya da iPhone'da uygulama kurulu değil, iPhone kilitli ya da cihazı başka bir Maestro (Maestro Studio, bir MCP sunucusu) kullanıyor. Satırın üstüne gelince ne yapılacağı yazar."],
  ['prod', 'Turuncu', 'Telefondaki uygulama canlı sunucuya bağlı: telefonda yalnız veri yazmayan testler çalışır.'],
];
const showDeviceLegend = () =>
  showDialog(
    [
      el('span', { class: 'd-icon' }, icon('about')),
      el('div', {}, el('div', { class: 'd-title' }, 'Cihaz durumları'), el('div', { class: 'd-sub' }, 'Menünün altındaki Cihazlar kutusu nasıl okunur')),
    ],
    [
      el(
        'div',
        { class: 'legend' },
        DEVICE_LEGEND.map(([status, name, text]) =>
          el('div', { class: `dev-row ${status}` }, el('span', { class: 'dev-dot' }), el('span', { class: 'dev-main' }, el('span', { class: 'dev-title' }, name), el('span', { class: 'dev-sub' }, text))),
        ),
      ),
      el(
        'section',
        { class: 'section' },
        el('h3', {}, icon('phone'), 'Testler nerede koşar'),
        el(
          'ul',
          { class: 'legend-list' },
          el('li', {}, 'Her ▶ bir form açar: cihaz (simülatör ya da fiziksel), platform, paket (bilgisayarda derlenmiş ya da cihazdaki) ve ortam (test ya da canlı).'),
          el('li', {}, 'Simülatör › Android (emülatör): bilgisayardaki paket her koşuda temiz kurulur; cihazdaki paketle hiçbir şey kurulmaz.'),
          el('li', {}, 'Fiziksel › Android (telefon): cihazdaki uygulama olduğu gibi kullanılır, her test verisini siler; bilgisayardaki paket seçilirse telefondaki uygulama onayınla kaldırılıp bu paket kurulur.'),
          el('li', {}, 'Simülatör › iOS (simülatör): bilgisayarda derlenmiş iOS paketi her koşuda temiz kurulur; simülatör de her koşuda yeniden başlar.'),
          el(
            'li',
            {},
            "Fiziksel › iOS (iPhone): TestFlight'tan kurulu uygulama olduğu gibi kullanılır (silinmez, sıfırlanmaz), test sunucusunda; yalnız iPhone'da denenip geçmiş (iphone etiketli) testler koşar. iPhone satırına tıklayınca kurulum adımları açılır.",
          ),
        ),
      ),
    ],
  );

const shortDate = iso => (iso ? new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : null);

// The four kinds of device (/api/state devices), grouped: simulators (iOS
// simulator, Android emulator) and physical devices (iPhone, Android phone).
const deviceRows = server => {
  const { iosSim = {}, androidEmulator: emu = {}, iphone = {}, androidPhone: phoneInfo = {} } = server.devices ?? {};
  const { test, prod } = server.builds;
  const packageText = pkg => (pkg ? (pkg.installed ? 'telefondaki' : pkg.version ?? pkg.id) : 'yok');
  const checking = 'Bakılıyor…';

  const iosSimRow = deviceRow({
    platform: 'iOS',
    status: iosSim.checking ? 'off' : !iosSim.xcode || !iosSim.exists ? 'warn' : iosSim.booted ? 'on' : 'off',
    line: iosSim.checking ? checking : !iosSim.xcode ? 'Xcode yok' : !iosSim.exists ? 'Simülatör yok' : `${iosSim.booted ? 'Açık' : 'Kapalı'} · ${iosSim.os ?? ''}`,
    tip: [
      `"${iosSim.name ?? 'MF QA iPhone 17'}" simülatörü (Türkçe).`,
      iosSim.package ? `iOS paketi: ${iosSim.package.version ?? iosSim.package.id}.` : 'iOS paketi yok (scripts/build-ios-sim.sh).',
      iosSim.exists === false ? 'Oluşturmak için: scripts/ios-simulator.sh' : null,
      'Çalıştırma formunda Simülatör › iOS burada koşar: iOS paketi her koşuda temiz kurulur.',
    ].filter(Boolean).join('\n'),
  });

  const emuRow = deviceRow({
    platform: 'Android',
    status: emu.checking ? 'off' : !emu.exists || emu.maestroBusy ? 'warn' : emu.connected ? 'on' : 'off',
    line: emu.checking
      ? checking
      : !emu.exists
        ? 'Emülatör yok'
        : [emu.connected ? 'Açık' : 'Kapalı', emu.maestroBusy ? "başka bir Maestro'da" : null, emu.os].filter(Boolean).join(' · '),
    tip: [
      `${emu.avd ?? 'MF_QA_Pixel'} emülatörü (Pixel 7, Android 16; Türkçe, konum İstanbul).`,
      emu.maestroBusy ? `${MAESTRO_BUSY}.` : null,
      isAndroid() ? `Kullanımdaki paketler: test ${packageText(test)}, canlı ${packageText(prod)}.` : null,
      isAndroid() ? 'Çalıştırma formunda Simülatör › Android burada koşar; kapalıysa koşu onu kendisi açar.' : null,
      emu.exists === false ? 'Oluşturmak için: scripts/android-emulator.sh' : null,
      isAndroid() ? 'Tıkla: Paketler' : null,
    ].filter(Boolean).join('\n'),
    onclick: isAndroid() ? () => showTab('packages') : null,
  });

  const iphoneApp = iphoneAppText(iphone.app) ?? `${appName()} yok`;
  const iphoneRow = deviceRow({
    platform: 'iOS',
    status: iphone.checking ? 'off' : !iphone.xcode ? 'warn' : !iphone.connected ? 'off' : iphone.ready ? 'on' : 'warn',
    line: iphone.checking
      ? checking
      : !iphone.xcode
        ? 'Xcode yok'
        : !iphone.paired
          ? 'Eşleşmiş iPhone yok'
          : [iphone.connected ? 'Bağlı' : 'Bağlı değil', iphone.connected && iphone.locked ? 'kilitli' : null, iphone.os ? `iOS ${iphone.os}` : null].filter(Boolean).join(' · '),
    app: iphone.connected ? iphoneApp : null,
    tip: [
      iphone.paired ? `${iphone.name ?? 'iPhone'} · ${iphone.model ?? ''} · iOS ${iphone.os ?? '?'}${iphone.developerMode ? ` · Geliştirici Modu ${iphone.developerMode === 'enabled' ? 'açık' : 'kapalı'}` : ''}` : 'Bu Mac\'le eşleşmiş iPhone yok.',
      iphone.paired && !iphone.connected && iphone.lastSeen ? `Son bağlantı: ${shortDate(iphone.lastSeen)}. Kabloyla bağlayıp kilidini açınca bağlı görünür.` : null,
      iphone.connected ? (iphone.app ? `Üzerindeki ${appName()}: ${iphoneApp} (TestFlight, test sunucusu).` : `Üzerinde ${appName()} kurulu değil.`) : null,
      iphone.ready
        ? "Çalıştırma formunda Fiziksel › iOS burada koşar: TestFlight'taki uygulamayla, yalnız iPhone'da denenmiş (iphone etiketli) testler."
        : iphone.connected && iphone.why
          ? `Eksik: ${iphone.why}.`
          : null,
      'Tıkla: kurulum adımları (Rehber).',
    ].filter(Boolean).join('\n'),
    onclick: () => openGuideSection(IPHONE_GUIDE),
  });

  const phoneModel = String(phoneInfo.device || phoneInfo.serial || 'Telefon').replace(/ \(Android [^)]*\)$/, '');
  const phoneOs = String(phoneInfo.device ?? '').match(/\((Android [^)]*)\)/)?.[1] ?? null;
  const phoneRow = deviceRow({
    platform: 'Android',
    status: !phoneInfo.connected ? 'off' : !phoneInfo.installed || phoneInfo.maestroBusy ? 'warn' : phoneEnv() === 'prod' ? 'prod' : 'on',
    line: phoneInfo.checking && !phoneInfo.connected
      ? checking
      : [phoneInfo.connected ? 'Bağlı' : 'Bağlı değil', phoneInfo.connected && phoneInfo.maestroBusy ? "başka bir Maestro'da" : null, phoneOs].filter(Boolean).join(' · '),
    app: !phoneInfo.connected ? null : !phoneInfo.installed ? `${appName()} yok` : `${phoneInfo.version ?? '?'} · ${phoneEnv() === 'test' ? 'test sunucusu' : 'canlı sunucu'}`,
    tip: isAndroid()
      ? `${phoneModel} (${phoneInfo.serial ?? 'seri numarası yok'}).\n${phoneInfo.maestroBusy ? `${MAESTRO_BUSY}.\n` : ''}${phoneTip()}\nÇalıştırma formunda Fiziksel › Android burada koşar.`
      : 'Fiziksel Android telefon (USB hata ayıklama açık).',
  });

  return el(
    'div',
    { class: 'devices' },
    el(
      'div',
      { class: 'devices-head' },
      el('span', {}, 'Cihazlar'),
      el(
        'button',
        {
          type: 'button',
          class: 'info-btn',
          'aria-label': 'Cihaz durumlarının açıklaması',
          onclick: showDeviceLegend,
        },
        icon('about'),
      ),
    ),
    // Only the platforms the project has.
    deviceGroup('Simülatör', [projectHas('ios') && iosSimRow, projectHas('android') && emuRow].filter(Boolean)),
    deviceGroup('Fiziksel', [projectHas('ios') && iphoneRow, projectHas('android') && phoneRow].filter(Boolean)),
  );
};

const renderTop = () => {
  const server = state.server;
  if (!server) return;
  const busy = server.busy.simulator || server.busy.nightly || server.busy.build;
  const plan = server.plan;
  const platformName = $('#platform-name');
  if (platformName) platformName.textContent = `${appName()} ${isAndroid() ? 'Android' : 'iOS'}`;
  renderProjectSwitch();
  redraw('top', [isRunning(), busy, JSON.stringify(server.devices ?? null), JSON.stringify(server.builds), plan?.id, plan?.state, plan?.stale, plan?.step], () => {
    // Only while something runs: a test from the panel, or a nightly run, a
    // Terminal run or a build, which show nowhere else.
    const status = isRunning()
      ? el('span', { class: 'top-chip running', title: 'Bir test çalışıyor; ilerlemesi sayfanın üstündeki kartta' }, icon('spinner', 'spin'), 'Test çalışıyor')
      : busy
        ? el('span', { class: 'top-chip busy', title: "Gece turu ya da Terminal'den başlatılan bir çalıştırma ya da derleme sürüyor. Panelden başlatılan yeni bir çalıştırma sıraya girer." }, icon('spinner', 'spin'), 'Meşgul')
        : null;
    const scanning = plan?.state === 'scanning' && !plan.stale;
    const planChip = plan
      ? el(
          'button',
          {
            type: 'button',
            class: `top-chip ${plan.stale ? 'busy' : scanning ? 'running' : ''}`,
            title: `Test planı ${planName(plan)}: ${plan.stale ? 'Claude bir süredir yazmadı' : scanning ? `Claude tarıyor · ${plan.step ?? ''}` : "Claude'u bekliyor; komut satırını Claude'a yapıştır"}\nTıkla: Test planı`,
            onclick: () => {
              closePlan();
              showTab('plan');
            },
          },
          icon(scanning ? 'spinner' : 'clipboard', scanning ? 'spin' : ''),
          plan.stale ? 'Claude yazmıyor' : scanning ? 'Claude tarıyor' : 'Plan bekliyor',
        )
      : null;
    $('#top-chips').replaceChildren(...[deviceRows(server), status, planChip].filter(Boolean));
  });
};

// ── Live run ──────────────────────────────────────────────────────────────

const renderLive = () => {
  const box = $('#live');
  const run = state.server?.run;
  const stale = run && !run.active && Date.now() - run.finishedAt > 60 * 60 * 1000;
  if (!run || stale || state.dismissed === run.id) {
    box.hidden = true;
    document.title = `${appName()} Test Paneli`;
    return;
  }
  box.hidden = false;
  // Claude automating cases counts cases, and some wait for the tester's answer.
  const automating = run.key === 'automate';
  const done = run.passed + run.failed + (run.waiting ?? 0);
  const report = state.runs.find(item => item.id === run.reportId);
  const status = run.active
    ? 'running'
    : run.stopped
      ? 'warn'
      : report?.status ?? (run.nightlyId || run.exitCode === 0 ? 'pass' : 'fail');
  const [phase, phaseDetail] = run.phase.split(': ');
  const elapsed = formatDuration((run.finishedAt || Date.now()) - run.startedAt);

  let sub;
  if (run.active) sub = `${phase} · ${elapsed}`;
  else if (run.stopped) sub = `Durduruldu · ${elapsed}`;
  else if (report) sub = `${shortResult(report.kind, report.result)} · ${elapsed}`;
  // Without a report, a script that stopped early says why on its last line.
  else if (status === 'fail' && run.log.length) sub = `Hatayla bitti · ${run.log.at(-1)}`;
  else sub = `${status === 'pass' ? 'Bitti' : 'Hatayla bitti'} · ${elapsed}`;

  const fill = el('span');
  if (run.total) fill.style.width = `${Math.round((100 * done) / run.total)}%`;

  const counts = el(
    'div',
    { class: 'counts' },
    run.passed ? el('span', { class: 'count pass', title: automating ? 'Otomatik testi yazılan senaryo' : 'Geçen' }, icon('check'), run.passed) : null,
    run.failed ? el('span', { class: 'count fail', title: automating ? 'Testi yazılamayan ya da atlanan senaryo' : 'Kalan' }, icon('x'), run.failed) : null,
    run.waiting ? el('span', { class: 'count warn', title: 'Senin cevabını bekleyen senaryo; soru aşağıdaki listede' }, icon('info'), run.waiting) : null,
    run.total ? el('span', { class: 'count', title: automating ? 'Biten / toplam senaryo' : 'Biten / toplam' }, `${done}/${run.total}`) : null,
    run.languages ? el('span', { class: 'count', title: 'Biten dil' }, icon('globe'), run.languages) : null,
    report?.crashes ? el('span', { class: 'count fail', title: "Uygulama çöktü, yanıt vermedi ya da cihaz koptu: ayrıntısı Sonucu gör'de" }, icon('warn'), `${report.crashes} çökme`) : null,
  );

  const actions = el(
    'div',
    { class: 'live-actions' },
    run.active ? el('button', { type: 'button', class: 'btn danger', title: 'Çalıştırmayı durdurur; o ana kadarki sonuçlar raporda kalır', onclick: stop }, icon('stop'), 'Durdur') : null,
    !run.active && run.reportId ? el('button', { type: 'button', class: 'btn primary', title: 'Özet, kalan testler hata anının görüntüsüyle ve adım adım rapor', onclick: () => openRun(run.reportId) }, 'Sonucu gör') : null,
    !run.active && run.nightlyId ? el('button', { type: 'button', class: 'btn primary', title: 'Gece turunun grup grup özeti', onclick: () => openNightly(run.nightlyId) }, 'Özeti gör') : null,
    !run.active
      ? el(
          'button',
          {
            type: 'button',
            class: 'icon-btn',
            'aria-label': 'Kapat',
            title: 'Kartı kapatır; çalıştırma ve raporu etkilenmez',
            onclick: () => {
              state.dismissed = run.id;
              storage.set('dismissedRun', run.id);
              renderLive();
            },
          },
          icon('x'),
        )
      : null,
  );

  const consoleBox = el(
    'details',
    { class: 'console', open: state.logOpen, ontoggle: event => { state.logOpen = event.currentTarget.open; } },
    automating
      ? el('summary', { title: 'Claude bitince Türkçe raporunu buraya yazar; çalışırken boş kalır' }, icon('terminal'), "Claude'un raporu")
      : el('summary', { title: 'Çalışan betiğin Terminal çıktısının son satırları' }, icon('terminal'), 'Konsol'),
    el('pre', {}, run.log.join('\n') || '…'),
  );
  // The cases of this automation and the step each is on.
  const session = state.server?.automation;
  const cases = automating && session && Date.parse(session.startedAt) >= run.startedAt - 5000 ? automationList(session) : null;

  box.className = `live ${status}`;
  box.replaceChildren(
    ...[
      el(
        'div',
        { class: 'live-row' },
        el('span', { class: 'live-icon' }, statusIcon(status)),
        el(
          'div',
          { class: 'live-text' },
          el('div', { class: 'live-title' }, run.label, run.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null),
          el('div', { class: 'live-sub', title: phaseDetail ?? '' }, sub),
        ),
        counts,
        actions,
      ),
      run.total && run.active ? el('div', { class: 'bar' }, fill) : null,
      cases,
      consoleBox,
    ].filter(Boolean),
  );
  document.title = run.active ? `▶ ${run.label}${run.total ? ` ${done}/${run.total}` : ''} · Test Paneli` : `${appName()} Test Paneli`;
};

// ── Claude automating cases ───────────────────────────────────────────────
// /automate-case reports each case's step (scripts/automation.mjs): the run
// card lists them when the dashboard started Claude, the box below when the
// tester pasted the command into the chat.
const AUTOMATION_STATES = {
  queued: { label: 'Sırada', icon: 'clock', look: 'none' },
  working: { label: 'Yazılıyor', icon: 'spinner', look: 'running' },
  automated: { label: 'Otomatik', icon: 'check', look: 'pass' },
  waiting: { label: 'Cevabını bekliyor', icon: 'info', look: 'warn' },
  skipped: { label: 'Atlandı', icon: 'minus', look: 'none' },
  failed: { label: 'Yazılamadı', icon: 'x', look: 'fail' },
  stopped: { label: 'Yarıda kaldı', icon: 'stop', look: 'warn' },
};

const automationList = session =>
  el(
    'ul',
    { class: 'auto-list' },
    session.items.map(item => {
      const look = AUTOMATION_STATES[item.state] ?? AUTOMATION_STATES.queued;
      const written = (state.cases ?? []).find(entry => entry.id === item.id);
      const detail =
        item.state === 'working'
          ? item.step
          : item.state === 'automated'
            ? `${item.flow}${item.note ? ` · elle kalan: ${item.note}` : ''}`
            : item.note;
      return el(
        'li',
        { class: `auto-item ${look.look}` },
        el('span', { class: 'auto-state', title: look.label }, icon(look.icon)),
        el(
          'button',
          { type: 'button', class: 'link-btn auto-id', title: written ? `${written.title}\nTıkla: senaryoyu aç` : 'Senaryoyu aç', onclick: () => openTestCase(item.id) },
          item.id,
        ),
        el('span', { class: 'auto-label' }, look.label),
        detail ? el('span', { class: 'auto-detail' }, detail) : null,
        automationTries(item),
      );
    }),
  );

// The test runs made while the case's flow was written (scripts/summarize-run.sh
// records them): one mark per try, and the latest one in words.
const automationTries = item => {
  const tries = item.attempts ?? [];
  if (!tries.length) return null;
  const first = (item.tries ?? tries.length) - tries.length + 1;
  const words = attempt => `${attempt.passed ? 'geçti' : 'kaldı'}${attempt.reason ? `: ${attempt.reason}` : ''}`;
  const last = tries.at(-1);
  const passed = tries.filter(attempt => attempt.passed).length;
  return el(
    'div',
    { class: 'auto-tries', title: `${tries.length} deneme gösteriliyor, ${passed} geçti` },
    el(
      'span',
      { class: 'auto-marks' },
      tries.map((attempt, index) =>
        el(
          'span',
          { class: `auto-mark ${attempt.passed ? 'pass' : 'fail'}`, title: `${first + index}. deneme · ${ago(attempt.at)} · ${words(attempt)}\n${attempt.run}` },
          icon(attempt.passed ? 'check' : 'x'),
        ),
      ),
    ),
    el('span', { class: 'auto-last' }, `${first + tries.length - 1}. deneme ${words(last)} · ${ago(last.at)}`),
  );
};

// Started from the chat: its own box under the run card.
const renderAutomation = () => {
  const box = $('#automation');
  const session = state.server?.automation;
  const finishedLongAgo = session?.endedAt && Date.now() - Date.parse(session.endedAt) > 60 * 60 * 1000;
  if (!session || session.by !== 'chat' || finishedLongAgo || state.dismissedAutomation === session.startedAt) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  const status = session.active ? 'running' : session.stalled ? 'warn' : session.failed && !session.automated ? 'fail' : session.waiting ? 'warn' : 'pass';
  const title = session.active
    ? 'Claude senaryoları otomatikleştiriyor'
    : session.stalled
      ? 'Otomasyon yarıda kaldı'
      : 'Otomasyon bitti';
  const sub = session.stalled
    ? '45 dakikadır adım yazılmadı: sohbet kapanmış ya da durmuş olabilir'
    : `Sohbetten başlatıldı · ${session.done}/${session.total} senaryo bitti`;
  box.className = `live ${status}`;
  box.replaceChildren(
    el(
      'div',
      { class: 'live-row' },
      el('span', { class: 'live-icon' }, statusIcon(status)),
      el('div', { class: 'live-text' }, el('div', { class: 'live-title' }, title), el('div', { class: 'live-sub' }, sub)),
      el(
        'div',
        { class: 'counts' },
        session.automated ? el('span', { class: 'count pass', title: 'Otomatik testi yazılan senaryo' }, icon('check'), session.automated) : null,
        session.failed ? el('span', { class: 'count fail', title: 'Testi yazılamayan ya da atlanan senaryo' }, icon('x'), session.failed) : null,
        session.waiting ? el('span', { class: 'count warn', title: 'Senin cevabını bekleyen senaryo; soru aşağıdaki listede' }, icon('info'), session.waiting) : null,
      ),
      session.active
        ? null
        : el(
            'button',
            {
              type: 'button',
              class: 'icon-btn',
              'aria-label': 'Kapat',
              title: 'Kartı kapatır; yazılan testler ve senaryolar etkilenmez',
              onclick: () => {
                state.dismissedAutomation = session.startedAt;
                storage.set('dismissedAutomation', session.startedAt);
                renderAutomation();
              },
            },
            icon('x'),
          ),
    ),
    automationList(session),
  );
};

// Why "Claude ile otomatikleştir" cannot start now, or null.
const automateBlock = () => {
  const claude = state.server?.claude;
  if (isRunning()) return 'Bir çalıştırma sürüyor; bitince başlat';
  if (state.server?.automation?.active) return 'Claude şu an başka senaryoları otomatikleştiriyor; bitmesini bekle';
  if (claude?.found === false) return "Claude Code bulunamadı: Claude uygulamasında Code sekmesini bir kez aç ya da .env'e CLAUDE_BIN yaz";
  if (!claude?.loggedIn) return "Önce Claude Code'a bir kez giriş yap: Terminal'de scripts/claude.sh auth login çalıştır, tarayıcıda Claude hesabınla gir";
  return null;
};

// Starts Claude in the background for these cases (scripts/automate.sh).
const automateButton = (ids, label, primary = false) => {
  const block = automateBlock();
  const what = ids.length > 1 ? `${ids.length} senaryonun` : 'bu senaryonun';
  return el(
    'button',
    {
      type: 'button',
      class: primary ? 'btn primary' : 'btn',
      disabled: Boolean(block),
      title:
        block ??
        `Claude ${what} otomatik testini arka planda yazar, emülatörde üç kez koşturur, senaryoyu ve kapsamı günceller. İlerlemesi ve raporu en üstteki kartta görünür; sohbete yapıştırmak gerekmez, commit atmaz.`,
      onclick: () =>
        start(
          { action: 'automate', cases: ids },
          `Claude ${ids.join(', ')} için arka planda çalışacak: testi yazar, emülatörde üç kez koşturur, senaryoyu günceller. Bir soru çıkarsa o senaryoyu bırakıp sorusunu kartta yazar. Başlasın mı?`,
        ),
    },
    icon('zap'),
    label,
  );
};

// ── Tiles ─────────────────────────────────────────────────────────────────

// One suite: name, its question, the latest result and a run button.
const suiteTile = (suite, last, runningKey) => {
  const noAccount = suite.needsAccount && !hasAccount(suite.env);
  const uses = formlessUse(suite);
  const running = runningKey === suite.key;
  const status = running ? 'running' : noAccount ? 'none' : last?.status ?? 'none';
  let statusText = 'henüz yok';
  if (running) statusText = 'çalışıyor';
  else if (noAccount) statusText = 'hesap yok';
  else if (last) statusText = last.short;
  const when = running ? 'şu an' : noAccount ? 'önce test hesabı gerekir' : last ? ago(last.when) : `yaklaşık ${suite.minutes} dk`;
  return el(
    'article',
    { class: `tile ${status} ${running ? 'running' : ''} ${suite.prod ? 'prod' : ''}`, title: suite.tip },
    el(
      'button',
      {
        type: 'button',
        class: 'tile-main',
        title: last ? `${suite.tip}\nSon çalıştırma: ${formatTime(last.when)}, ${last.short}. Tıkla: ayrıntısı.` : `${suite.tip}\nHenüz çalışmadı.`,
        disabled: !last,
        onclick: () => openRun(last.id),
      },
      el('span', { class: 'tile-icon' }, icon(suite.icon)),
      el(
        'span',
        { class: 'tile-head' },
        el('span', { class: 'tile-title' }, suite.title, suite.prod ? el('span', { class: 'chip prod' }, 'CANLI') : null),
        el('span', { class: 'tile-desc' }, suite.desc),
      ),
      el('span', { class: 'tile-status' }, statusIcon(status), statusText, el('span', { class: 'tile-when' }, when)),
    ),
    el(
      'button',
      {
        type: 'button',
        class: 'play',
        'aria-label': `${suite.title} çalıştır`,
        title: noAccount
          ? "Önce test ortamında bir hesap gerekir: Hesaplar sayfasından ekle"
          : uses?.why
            ? uses.why
            : FORM_SUITES[suite.key]
              ? `Çalıştır · yaklaşık ${suite.minutes} dk; cihazı ve paketi formda seç`
              : `Çalıştır · yaklaşık ${suite.minutes} dk${uses?.text ? `\n${uses.text}` : ''}`,
        disabled: !state.server || isRunning() || noAccount || Boolean(uses?.why),
        // Test suites start from the run form; the language tour and the server check need no device choice.
        onclick: () => (FORM_SUITES[suite.key] ? openRunForm({ kind: 'suite', suite }) : startSuite(suite)),
      },
      icon('play'),
    ),
  );
};

// The projects this one is tested together with (project.related), e.g. the
// MF ↔ DC tests from MediFinder's and Dr Calendar's overview: one click switches.
const relatedGroup = () => {
  const related = state.server?.project?.related ?? [];
  if (!related.length) return null;
  return el(
    'div',
    { class: 'suite-group' },
    el('div', { class: 'suite-head' }, el('span', { class: 'package-label', title: 'Bu uygulamayla birlikte test edilen projeler' }, 'Bağlı projeler')),
    el(
      'div',
      { class: 'suite-tiles' },
      related.map(item =>
        el(
          'article',
          { class: 'tile none' },
          el(
            'button',
            {
              type: 'button',
              class: 'tile-main',
              title: isRunning() ? 'Bir çalıştırma sürüyor; bitince proje değiştir' : `${item.name} projesine geç: senaryoları, akışları ve koşuları`,
              disabled: isRunning(),
              onclick: () => switchProject(item.id),
            },
            el('span', { class: 'tile-icon' }, icon('layers')),
            el('span', { class: 'tile-head' }, el('span', { class: 'tile-title' }, item.name), el('span', { class: 'tile-desc' }, 'Projeye geç')),
          ),
        ),
      ),
    ),
  );
};

const renderTiles = () => {
  const runningKey = isRunning() ? state.server.run.key : null;
  const suites = projectSuites();
  const latest = suites.map(latestFor);
  redraw('tiles', [latest, runningKey, hasAccount(), Boolean(state.server), state.server?.project?.id, inUseText('test'), inUseText('prod'), inUseText('test', 'ios'), Math.floor(Date.now() / 60000)], () => {
    const all = suites.find(suite => suite.key === 'nightly');
    const allLast = all ? latest[suites.indexOf(all)] : null;
    const runAll = all && el(
      'div',
      { class: 'run-all' },
      allLast
        ? el(
            'button',
            { type: 'button', class: 'link-btn run-all-last', title: 'Son turun grup sonuçları. Tıkla: turun özeti.', onclick: () => openNightly(allLast.id) },
            statusIcon(allLast.status),
            `Son tur: ${allLast.short} · ${ago(allLast.when)}`,
          )
        : null,
      el(
        'button',
        {
          type: 'button',
          class: 'btn',
          title: runningKey === 'nightly' ? 'Bütün gruplar şu an çalışıyor' : runAllText(all),
          disabled: !state.server || isRunning(),
          onclick: () => startSuite(all),
        },
        icon(runningKey === 'nightly' ? 'spinner' : 'play', runningKey === 'nightly' ? 'spin' : ''),
        `Hepsini çalıştır · ~${all.minutes} dk`,
      ),
    );
    const groups = SUITE_GROUPS.filter(group => suites.some(suite => suite.group === group.key));
    if (!groups.length) {
      $('#tiles').replaceChildren(
        el(
          'p',
          { class: 'empty' },
          `${appName()} için henüz test grubu yok. Yazılı senaryolar ve otomatik testler Senaryolar sayfasında görünür.`,
        ),
        ...[relatedGroup()].filter(Boolean),
      );
      return;
    }
    $('#tiles').replaceChildren(
      ...[relatedGroup()].filter(Boolean),
      ...groups.map(group =>
        el(
          'div',
          { class: 'suite-group' },
          el('div', { class: 'suite-head' }, el('span', { class: 'package-label', title: group.tip }, group.title), group.key === 'package' ? runAll : null),
          el(
            'div',
            { class: 'suite-tiles' },
            suites.filter(suite => suite.group === group.key).map(suite => suiteTile(suite, latest[suites.indexOf(suite)], runningKey)),
          ),
        ),
      ),
    );
  });
};

// ── Tabs ──────────────────────────────────────────────────────────────────

const renderTabs = () => {
  $('#nav').replaceChildren(
    ...TABS.map(tab =>
      el(
        'button',
        {
          type: 'button',
          'aria-current': state.tab === tab.key ? 'page' : null,
          title: tab.tip,
          onclick: () => {
            if (tab.key === 'guide' && state.doc?.path !== GUIDE_PATH) loadDoc(GUIDE_PATH);
            showTab(tab.key);
          },
        },
        icon(tab.icon),
        tab.title,
      ),
    ),
  );
  $('#page-title').textContent = TABS.find(tab => tab.key === state.tab)?.title ?? '';
  for (const tab of TABS) $(`#tab-${tab.key}`).hidden = state.tab !== tab.key;
};

// Where a run happened (its target.txt; older runs have none): the device and
// whether the package came from the library or was on the device.
const targetChip = target => {
  if (!target?.kind) return null;
  const ios = target.platform === 'ios';
  const device = target.kind === 'physical' ? (ios ? 'iPhone' : 'Telefon') : ios ? 'Simülatör' : 'Emülatör';
  const how = target.source === 'installed' ? 'cihazdaki uygulamayla' : 'bilgisayardaki paketle';
  return el('span', { class: 'chip', title: [target.model, how].filter(Boolean).join(' · ') }, target.source === 'installed' ? `${device} · cihazdaki` : device);
};

// The app's crashes and the device going away in a run (crashes.json), apart
// from its failed steps.
const crashChip = count =>
  count ? el('span', { class: 'chip crash', title: 'Uygulama çöktü, yanıt vermedi ya da cihaz koptu: ayrıntısı koşunun özetinde' }, icon('warn'), `${count} çökme`) : null;

// One run in the history: its result; it opens the run's summary.
const historyRow = run =>
  el(
    'button',
    { type: 'button', class: 'row', title: 'Tıkla: çalıştırmanın özeti ve testleri', onclick: () => openRun(run.id) },
    statusIcon(run.status),
    el(
      'span',
      { class: 'row-main' },
      el('span', { class: 'row-title' }, run.label),
      run.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null,
      targetChip(run.target),
      run.single ? el('span', { class: 'chip' }, 'tek test') : null,
      run.package?.version ? el('span', { class: 'chip', title: `Test edilen paket: ${run.package.version} · ${run.package.id}` }, run.package.version) : null,
      crashChip(run.crashes),
    ),
    el('span', { class: 'row-result', title: run.result }, shortResult(run.kind, run.result)),
    el('span', { class: 'row-when', title: formatTime(run.when) }, ago(run.when)),
  );

// One night (or a "Hepsi" run from the dashboard) as a single row with its
// groups' results: the row opens the night's summary, the arrow unfolds the
// night's group runs below it.
const nightRow = night => {
  const open = state.openNights.has(night.id);
  const runs = (night.runs ?? []).map(id => state.runs.find(run => run.id === id)).filter(Boolean);
  return el(
    'div',
    { class: `night-entry ${open ? 'open' : ''}` },
    el(
      'div',
      { class: 'night-head' },
      el(
        'button',
        {
          type: 'button',
          class: 'icon-btn fold',
          'aria-expanded': String(open),
          'aria-label': open ? 'Grup koşularını gizle' : 'Grup koşularını göster',
          title: runs.length ? (open ? 'Grup koşularını gizle' : `Bu turun ${runs.length} grup koşusunu göster`) : 'Bu turun koşuları listede yok',
          disabled: !runs.length,
          onclick: () => {
            if (open) state.openNights.delete(night.id);
            else state.openNights.add(night.id);
            renderHistory();
          },
        },
        icon('chevron'),
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'row night',
          title: "Gece turu: her gece 03:00'te kendiliğinden ya da \"Hepsini çalıştır\" ile kullanımdaki paketlerde çalışır. Tıkla: turun özeti (hangi paketler, her grubun sonucu).",
          onclick: () => openNightly(night.id),
        },
        el('span', { class: 'row-icon' }, icon('moon')),
        el('span', { class: 'nightly-main' }, el('span', { class: 'row-title' }, `Gece turu · ${formatTime(night.when)}`), nightlyPills(night.headline)),
        el('span', { class: 'row-when', title: formatTime(night.when) }, ago(night.when)),
      ),
    ),
    open ? el('div', { class: 'night-runs' }, runs.map(historyRow)) : null,
  );
};

// Everything that ran, newest first: a night's group runs sit under the night.
const renderHistory = () => {
  redraw('history', [state.runs, state.nightly, state.historyLimit, [...state.openNights], state.loaded, Math.floor(Date.now() / 60000)], () => {
    const box = $('#tab-history');
    if (!state.runs.length && !state.nightly.length) {
      box.replaceChildren(el('p', { class: 'empty' }, state.loaded ? 'Henüz sonuç yok.' : 'Yükleniyor…'));
      return;
    }
    const inNight = new Set(state.nightly.flatMap(night => night.runs ?? []));
    const entries = [
      ...state.nightly.map(night => ({ when: night.when, night })),
      ...state.runs.filter(run => !inNight.has(run.id)).map(run => ({ when: run.when, run })),
    ].sort((a, b) => b.when.localeCompare(a.when));
    const rows = entries.slice(0, state.historyLimit).map(entry => (entry.night ? nightRow(entry.night) : historyRow(entry.run)));
    const more = entries.length > state.historyLimit
      ? el('button', { type: 'button', class: 'btn more-btn', onclick: () => { state.historyLimit += 20; renderHistory(); } }, 'Daha fazla')
      : null;
    box.replaceChildren(...rows, ...(more ? [more] : []));
  });
};

// A version label (scripts/lib/since.mjs): packages older than it lack what it marks.
const sinceChip = since =>
  since
    ? el(
        'span',
        { class: 'chip since', title: `${since.version} sürümünde geldi (commit ${since.commit}).\nDaha eski paketlerde yok; o paketlerin test planları bunu ayırır.` },
        `${since.version}+`,
      )
    : null;

// One automated test: its latest result, its name (opens that result) and
// buttons to run it on test and, when it is read-only, on prod.
const testRow = (flow, back) => {
  const prodSafe = flow.tags.includes('prod-safe');
  const needsAccount = flow.tags.includes('signed-in');
  const status = testStatus(flow);
  const lastText = flow.last ? `Son sonuç: ${STATUS_WORDS[status]}, ${ago(flow.last.when)}` : 'Henüz çalışmadı';
  return el(
    'div',
    { class: 'row test' },
    el('span', { class: 'st-wrap', title: lastText }, statusIcon(status)),
    el(
      'span',
      { class: 'row-main', title: flow.file },
      flow.last
        ? el('button', { type: 'button', class: 'row-title link-btn', title: 'Son çalıştırmadaki adımlar, görüntüler ve günlükler', onclick: () => openCase(flow.last.runId, flow.name, back) }, flow.name)
        : el('span', { class: 'row-title' }, flow.name),
    ),
    sinceChip(flow.since),
    flow.tags.includes('known-bug') ? el('span', { class: 'mini', title: 'Bilinen hata: düzelene kadar kalması beklenir' }, icon('bug')) : null,
    needsAccount
      ? el('span', { class: 'mini', title: `${accountRoles(flow).length > 1 ? 'Test hesaplarıyla' : 'Test hesabıyla'} çalışır (${roleNames(accountRoles(flow)) || 'hasta'})` }, icon('user'))
      : null,
    prodSafe ? el('span', { class: 'mini', title: 'Veri yazmaz: canlı sunucuda da koşabilir' }, icon('radio')) : null,
    flow.tags.includes('iphone') ? el('span', { class: 'mini', title: "iPhone'da da koşar: orada üç kez arka arkaya geçti" }, icon('phone')) : null,
    el(
      'button',
      {
        type: 'button',
        class: 'icon-btn go',
        title: isRunning() ? 'Başka bir çalıştırma sürüyor' : 'Çalıştır: cihazı, paketi ve ortamı formda seç',
        'aria-label': `${flow.name}: çalıştır`,
        disabled: isRunning(),
        onclick: () => openRunForm({ kind: 'flow', flow }),
      },
      icon('play'),
    ),
  );
};

const areaStatus = flows => {
  const statuses = flows.map(testStatus);
  if (statuses.includes('fail')) return 'fail';
  if (statuses.length && statuses.every(status => status !== 'none')) return 'pass';
  return 'none';
};

// The scenarios that pass the page's filters and search: automated flows and
// written manual cases. Priority and automation filters exist for manual cases
// only, so while one is on the automated flows stay out.
const catalog = () => {
  const query = state.filter.trim().toLocaleLowerCase('tr');
  const caseFilters = state.catalogPriorities.size > 0 || state.catalogStatuses.size > 0;
  const flows = state.flows.filter(
    flow => forRole(flow, state.role) && (!query || `${flow.name} ${flow.file}`.toLocaleLowerCase('tr').includes(query)),
  );
  const cases = state.cases.filter(
    item => caseForRole(item, state.role) && (!query || `${item.id} ${item.title}`.toLocaleLowerCase('tr').includes(query)),
  );
  const filteredCases = cases.filter(
    item =>
      (!state.catalogPriorities.size || state.catalogPriorities.has(item.priority)) &&
      (!state.catalogStatuses.size || CASE_STATUS_FILTERS.some(filter => state.catalogStatuses.has(filter.key) && filter.test(item))),
  );
  return {
    query,
    caseFilters,
    // What each kind would show, for the kind buttons.
    counts: { auto: caseFilters ? 0 : flows.length, manual: filteredCases.length },
    cases,
    flows: state.kind === 'manual' || caseFilters ? [] : flows,
    manual: state.kind === 'auto' ? [] : filteredCases,
  };
};
const catalogFiltered = () =>
  state.kind !== 'all' || state.role !== 'all' || state.catalogPriorities.size > 0 || state.catalogStatuses.size > 0 || Boolean(state.filter.trim());

const saveCatalog = () => {
  storage.set('kind', state.kind);
  storage.set('role', state.role);
  storage.set('catalogPriorities', [...state.catalogPriorities].join(','));
  storage.set('catalogStatuses', [...state.catalogStatuses].join(','));
};
const setCatalog = change => {
  change();
  saveCatalog();
  renderAreas();
};
const clearCatalog = () =>
  setCatalog(() => {
    state.kind = 'all';
    state.role = 'all';
    state.catalogPriorities.clear();
    state.catalogStatuses.clear();
    state.filter = '';
    $('#flow-filter').value = '';
  });
const toggle = (set, key) => (set.has(key) ? set.delete(key) : set.add(key));

// The filtered scenarios grouped by area: automated rows (latest result, run
// buttons) and manual rows (priority, automation status, queue button).
const scenarioList = view => {
  const shownAreas = state.areas.filter(area => view.flows.some(flow => flow.folder === area.key) || view.manual.some(item => item.area === area.key));
  const clear = el('button', { type: 'button', class: 'link-btn', title: 'Bütün filtreleri ve aramayı kaldırır; alan kartları döner', onclick: clearCatalog }, 'Filtreleri temizle');
  if (!shownAreas.length) {
    return [el('p', { class: 'empty' }, state.loaded ? 'Bu filtrelere uyan senaryo yok. ' : 'Yükleniyor…', state.loaded ? clear : null)];
  }
  return [
    el(
      'div',
      { class: 'list-head' },
      el('span', {}, `${view.flows.length + view.manual.length} senaryo: ${view.flows.length} otomatik, ${view.manual.length} manuel`),
      view.caseFilters && state.kind !== 'manual'
        ? el('span', { class: 'package-sub', title: 'Öncelik ve otomasyon durumu yalnızca manuel senaryolarda var' }, '· otomatik testler bu filtrelerde gizli')
        : null,
      el('span', { class: 'group-space' }),
      clear,
    ),
    ...shownAreas.map(area => {
      const flows = view.flows.filter(flow => flow.folder === area.key);
      const cases = view.manual.filter(item => item.area === area.key);
      const failing = flows.filter(flow => testStatus(flow) === 'fail').length;
      const runnable = flows.length ? areaRunCount(area) : 0;
      return el(
        'section',
        { class: 'group' },
        el(
          'div',
          { class: 'group-head' },
          el('span', { class: 'group-icon' }, icon(area.icon)),
          area.name,
          el('span', { class: 'group-count' }, [flows.length ? `${flows.length} otomatik` : null, cases.length ? `${cases.length} manuel` : null].filter(Boolean).join(' · ')),
          failing ? el('span', { class: 'group-fail', title: 'Son çalıştırmada kalan test' }, icon('x'), failing) : null,
          el('span', { class: 'group-space' }),
          runnable
            ? el(
                'button',
                {
                  type: 'button',
                  class: 'icon-btn go',
                  title: `${area.name}: alanın ${runnable} otomatik testini çalıştır; cihazı, paketi ve ortamı formda seç (filtreler çalıştırmayı etkilemez)`,
                  'aria-label': `${area.name} testlerini çalıştır`,
                  disabled: isRunning(),
                  onclick: () => openRunForm({ kind: 'area', area }),
                },
                icon('play'),
              )
            : null,
        ),
        flows.map(flow => testRow(flow)),
        cases.map(item => caseRow(item, () => openTestCase(item.id), renderAreas)),
      );
    }),
  ];
};

// Filters on top; below, one card per area (the latest result of each of its
// automated tests as a dot, its counts, a run button), or the filtered list.
// Another repository's flows (the project's externalFlows): a read-only list
// by area; the panel neither copies nor runs them.
const externalSection = () => {
  const ext = state.external;
  if (!ext) return null;
  const byArea = new Map();
  for (const flow of ext.flows) byArea.set(flow.area, [...(byArea.get(flow.area) ?? []), flow]);
  return el(
    'details',
    { class: 'card external-flows' },
    el(
      'summary',
      { title: ext.tip ?? '' },
      icon('folder'),
      el('strong', {}, ext.label),
      el('span', { class: 'chip' }, 'salt okunur'),
      el('span', { class: 'package-sub' }, ext.found ? `${ext.flows.length} akış · ${ext.dir}` : `Klasör bulunamadı: ${ext.dir}`),
    ),
    el('p', { class: 'note' }, icon('about'), 'Kopyalanmaz ve panelden koşturulmaz: geliştiricinin akışları kendi geliştirme paketine ve oturum açma yoluna göre yazılmıştır. Bir senaryonu otomatikleştirirken örnek olarak okunur.'),
    [...byArea].map(([area, flows]) =>
      el(
        'div',
        { class: 'external-area' },
        el('div', { class: 'package-label' }, `${state.areas.find(item => item.key === area)?.name ?? area} · ${flows.length}`),
        el('ul', {}, flows.map(flow => el('li', { title: `${flow.file}${flow.tags.length ? `\nEtiketler: ${flow.tags.join(', ')}` : ''}` }, flow.name))),
      ),
    ),
  );
};

const renderAreas = () => {
  // A role kept from another project's page.
  if (!roleFilters().some(item => item.key === state.role)) state.role = 'all';
  const view = catalog();
  redraw(
    'areas',
    [state.flows, state.areas, state.external, state.cases, state.queue, view.query, state.kind, state.role, [...state.catalogPriorities], [...state.catalogStatuses], isRunning(), String(state.server?.accounts ?? ''), state.loaded, state.server?.run?.key],
    () => {
      const kinds = [
        { key: 'all', title: 'Tümü', count: view.counts.auto + view.counts.manual, tip: 'Otomatik ve manuel senaryolar birlikte' },
        { key: 'auto', title: 'Otomatik', count: view.counts.auto, tip: `Maestro testleri (${projectPath('flows')}): test cihazında kendiliğinden çalışır` },
        { key: 'manual', title: 'Manuel', count: view.counts.manual, tip: `Yazılı manuel senaryolar (${projectPath('cases')}): adım adım cihazda denenir` },
      ];
      $('#kind-filter').replaceChildren(
        ...kinds.map(item =>
          el(
            'button',
            { type: 'button', 'aria-pressed': String(state.kind === item.key), title: item.tip, onclick: () => setCatalog(() => { state.kind = item.key; }) },
            `${item.title} · ${item.count}`,
          ),
        ),
      );
      $('#role-filter').replaceChildren(
        ...roleFilters().map(item => {
          const auto = state.flows.filter(flow => forRole(flow, item.key)).length;
          const manual = state.cases.filter(entry => caseForRole(entry, item.key)).length;
          return el(
            'button',
            {
              type: 'button',
              class: 'role-chip',
              'aria-pressed': String(state.role === item.key),
              title: `${item.tip}: ${auto} otomatik, ${manual} manuel senaryo`,
              onclick: () => setCatalog(() => { state.role = item.key; }),
            },
            item.title,
          );
        }),
      );
      // Counts within the role and search, as they would be with that chip alone.
      const caseChip = (set, key, title, tip, count) =>
        el(
          'button',
          { type: 'button', class: 'role-chip', 'aria-pressed': String(set.has(key)), title: `${tip} · ${count} senaryo`, onclick: () => setCatalog(() => toggle(set, key)) },
          `${title} · ${count}`,
        );
      $('#case-filter').hidden = state.kind === 'auto';
      $('#case-filter').replaceChildren(
        el('span', { class: 'filter-label', title: 'Manuel senaryoların önceliği; seçilmezse hepsi' }, 'Öncelik'),
        ...PRIORITIES.map(level => caseChip(state.catalogPriorities, level, level, PRIORITY_TIPS[level], view.cases.filter(item => item.priority === level).length)),
        el('span', { class: 'filter-label', title: `Manuel senaryoların otomasyon durumu (${projectPath('cases')}/README.md); seçilmezse hepsi` }, 'Otomasyon'),
        ...CASE_STATUS_FILTERS.map(filter => caseChip(state.catalogStatuses, filter.key, filter.title, filter.tip, view.cases.filter(filter.test).length)),
      );

      const box = $('#areas');
      if (catalogFiltered()) {
        box.replaceChildren(el('div', { class: 'card test-list' }, scenarioList(view)));
        return;
      }
      if (!state.areas.length) {
        box.replaceChildren(el('p', { class: 'empty' }, state.loaded ? 'Alan yok.' : 'Yükleniyor…'));
        return;
      }
      const cards = state.areas.map(area => {
        const flows = state.flows.filter(flow => flow.folder === area.key);
        const runnable = areaRunCount(area);
        return el(
          'article',
          { class: `tile area ${flows.length ? areaStatus(flows) : 'empty-area'}` },
          el(
            'button',
            { type: 'button', class: 'tile-main', title: `${area.name}: tıkla, alanın otomatik testleri ve manuel senaryoları açılır`, onclick: () => openArea(area.key) },
            el('span', { class: 'tile-icon' }, icon(area.icon)),
            el('span', { class: 'tile-title' }, area.name),
            flows.length
              ? el(
                  'span',
                  { class: 'dots' },
                  flows.map(flow => el('span', { class: `dot-test ${testStatus(flow)}`, title: `${flow.name}: ${STATUS_WORDS[testStatus(flow)]}` })),
                )
              : el('span', { class: 'no-auto', title: 'Bu alan şimdilik yalnızca manuel senaryolarla test ediliyor' }, icon('warn'), 'Otomatik test yok'),
            el(
              'span',
              { class: 'area-meta' },
              el('span', { title: `Otomatik test sayısı (${projectPath('flows')})` }, icon('steps'), flows.length),
              el('span', { title: `Manuel senaryo sayısı (${projectPath('cases')})` }, icon('doc'), area.manual),
            ),
          ),
          el(
            'button',
            {
              type: 'button',
              class: 'play',
              'aria-label': `${area.name} testlerini çalıştır`,
              title: runnable ? `${runnable} testi çalıştır: cihazı, paketi ve ortamı formda seç` : 'Bu alanda çalıştırılacak otomatik test yok',
              disabled: !state.server || isRunning() || !runnable,
              onclick: () => openRunForm({ kind: 'area', area }),
            },
            icon('play'),
          ),
        );
      });
      box.replaceChildren(
        el('p', { class: 'note' }, icon('about'), 'Her nokta bir otomatik test, rengi son sonucu. Bir filtre ya da arama seçince senaryolar alanlara göre liste olarak çıkar.'),
        el('div', { class: 'tiles areas' }, cards),
        // replaceChildren would write a missing section as the text "null".
        ...[externalSection()].filter(Boolean),
      );
    },
  );
};

const nightlyPills = headline =>
  el(
    'span',
    { class: 'pills' },
    nightlyParts(headline).map(part =>
      el('span', { class: `pill ${part.status}`, title: part.result }, icon(part.status), `${part.label} ${shortResult(part.kind, part.result)}`),
    ),
  );

// ── Packages ────────────────────────────────────────────────────────────────

// The backends a package is built for (build-ios-sim.sh test|prod).
const PACKAGE_ENVS = [
  {
    key: 'test',
    title: 'Test paketi',
    group: 'Test paketleri',
    server: 'apiv3',
    tip: 'Test sunucusuna (apiv3) bağlanır, TestFlight paketleri gibi. Bütün testler bunda çalışır.',
  },
  {
    key: 'prod',
    title: 'Canlı test paketi',
    group: 'Canlı test paketleri',
    server: 'api',
    tip: "Canlı sunucuya (api) bağlanır, App Store'daki uygulama gibi; gerçek kullanıcıların verisi oradadır. Bu yüzden onda yalnızca veri yazmayan testler çalışır.",
  },
];
const envInfo = key => PACKAGE_ENVS.find(item => item.key === key);
// Android: the app already on the phone, when it is the package in use
// (scripts/packages.sh use-installed <env>); it is not built, so it has no commit.
const installedRow = env => {
  const pkg = state.server?.builds?.[env];
  if (!pkg?.installed) return null;
  return el(
    'p',
    { class: 'package-sub', title: 'Koşular bir şey kurmaz; telefondaki uygulamayı olduğu gibi açar. Sürümü her koşuda telefondan yeniden okunur.' },
    icon('phone'),
    ` Kullanımda: telefondaki uygulama · ${pkg.version ?? 'sürüm ?'} · ${pkg.source ?? 'kurulu'}`,
  );
};
const packageName = pkg => `${pkg.version ?? 'sürüm ?'} · ${pkg.store ? 'Google Play' : pkg.id}`;
// A package's date in a list: its code's commit date, or for a store build the
// day it was taken (it has no commit).
const packageWhen = pkg => (pkg.store ? `alındı ${formatTime(pkg.builtAt)}` : `kod ${formatTime(pkg.commitDate)}`);
const envChip = env => el('span', { class: `chip ${env === 'prod' ? 'prod' : ''}`, title: envInfo(env).tip }, envInfo(env).server);

const showTab = key => {
  state.tab = key;
  storage.set('tab', key);
  renderTabs();
  window.scrollTo({ top: 0 });
};

// "use" and "remove" answer with the new list; the package in use also shows in the sidebar.
const packageAction = async (path, body, question) => {
  if (question && !window.confirm(question)) return;
  try {
    state.packages = (await api(path, body)).packages;
  } catch (error) {
    window.alert(error.message);
  }
  await refreshState();
};

// The platform a package is built for: an Android APK (emulator, phone) or an
// iOS simulator app; "Paketi hazırla" starts with the platform in use.
const PLATFORM_NAMES = { android: 'Android', ios: 'iOS' };
const PLATFORM_PLACES = { android: 'Emülatöre ya da telefona kurulur', ios: 'iOS simülatörüne kurulur' };
const buildPlatform = () => state.buildPlatform ?? primaryPlatform();

const preparePackage = () => {
  const commit = state.buildCommit.trim();
  const env = envInfo(state.buildEnv);
  const platform = buildPlatform();
  const question = simulatorBusy()
    ? BUSY_QUESTION
    : `${commit} için ${PLATFORM_NAMES[platform]} ${env.title.toLocaleLowerCase('tr')} hazırlansın mı?\nDerleme birkaç dakika sürer, ilk derleme 15–40 dakika. Paket kütüphanede kalır.`;
  start({ action: `build-${env.key}`, commit, platform }, question);
};

// The package a typed commit names, when it is already in the library.
const existingPackage = (env, commit) =>
  env && /^[0-9a-f]{7,40}$/i.test(commit)
    ? libraryOf(buildPlatform()).find(pkg => pkg.env === env && (pkg.full ?? pkg.id).startsWith(commit.toLowerCase())) ?? null
    : null;

const OTA_TIP = channel =>
  `Bu paket her açılışta "${channel}" kanalından OTA güncellemesi arar: geliştiriciler o kanala güncelleme yayınlarsa, derlendiği koddan farklı kod çalıştırır. Bu Mac'te derlenen paketlerde OTA kapalıdır.`;

// A package of the library: one built here (its commit and dates), or a
// Google Play build taken from the store (its backend, where it came from and
// its OTA channel).
const packageRow = pkg =>
  el(
    'div',
    { class: `pkg-row ${pkg.inUse ? 'current' : ''}` },
    // The number in brackets is each store's own counter: Android's versionCode, iOS's build number.
    el(
      'span',
      {
        class: 'pkg-version',
        title:
          (pkg.platform ?? primaryPlatform()) === 'ios'
            ? "Sürüm ve build numarası, TestFlight'taki gibi. Build numarası her platformda ayrı sayılır: aynı commit'in Android paketinde parantezdeki sayı farklıdır."
            : "Sürüm ve sürüm kodu (versionCode), Google Play'deki gibi. Sürüm kodu her platformda ayrı sayılır: aynı commit'in iOS paketinde parantezdeki sayı farklıdır.",
      },
      pkg.version ?? '—',
    ),
    pkg.store ? envChip(pkg.env) : el('code', { title: pkg.full ? `Commit ${pkg.full}` : null }, pkg.id),
    el(
      'span',
      { class: 'pkg-meta' },
      pkg.store
        ? el('span', { title: "Bu Mac'e alındığı zaman" }, `${/telefondan/.test(pkg.source ?? '') ? 'telefondan alındı' : "Play'den indirildi"} ${formatTime(pkg.builtAt)}`)
        : el('span', { title: 'Paketteki kodun commit tarihi' }, `kod ${formatTime(pkg.commitDate)}`),
      pkg.store ? null : el('span', { title: "Bu Mac'te derlendiği zaman" }, `derlendi ${formatTime(pkg.builtAt)}`),
      pkg.size ? el('span', { title: 'Diskte kapladığı yer' }, fileSize(pkg.size)) : null,
      pkg.store && pkg.ota && pkg.ota !== 'off' ? el('span', { title: OTA_TIP(pkg.ota) }, `OTA: ${pkg.ota}`) : null,
    ),
    pkg.inUse
      ? el(
          'span',
          {
            class: 'pill pass',
            title:
              (pkg.platform ?? primaryPlatform()) === primaryPlatform()
                ? 'Çalıştırma formunda hazır seçili gelir; formdan geçmeyen koşular (Hepsini çalıştır, Dil ve Sunucu kontrolü, gece turu, Terminal) bunu kurar'
                : `Çalıştırma formunda ${PLATFORM_NAMES[pkg.platform]} için bu paket hazır seçili gelir`,
          },
          icon('check'),
          'Kullanımda',
        )
      : el(
          'button',
          {
            type: 'button',
            class: 'btn small',
            title: 'Bu paket kullanıma geçsin: formda hazır seçili gelir; Hepsini çalıştır, Dil ve Sunucu kontrolü ve gece turu bunu kurar',
            onclick: () => packageAction('/api/packages/use', { env: pkg.env, id: pkg.id, platform: pkg.platform }),
          },
          'Kullan',
        ),
    el(
      'button',
      {
        type: 'button',
        class: 'icon-btn',
        'aria-label': `${packageName(pkg)} paketini sil`,
        title: isRunning()
          ? 'Bir çalıştırma sürüyor; bitince sil'
          : [
              `Paketi kütüphaneden siler ve diskte yer açar; ${pkg.store ? 'gerekirse yeniden alınır' : 'aynı commit gerekirse yeniden hazırlanır'}.`,
              pkg.inUse ? 'Kullanımdaki paket silinince yerine kütüphanedeki en yeni paket geçer.' : null,
            ]
              .filter(Boolean)
              .join(' '),
        disabled: isRunning(),
        onclick: () => removePackage(pkg),
      },
      icon('trash'),
    ),
  );

// Deleting the package in use puts the newest one left of its platform and
// backend into use (scripts/packages.sh remove), so the question names it.
const removePackage = pkg => {
  const platform = pkg.platform ?? primaryPlatform();
  const kind = `${PLATFORM_NAMES[platform]} ${envInfo(pkg.env).title.toLocaleLowerCase('tr')}`;
  const next = libraryOf(platform).find(item => item.env === pkg.env && item.id !== pkg.id);
  const after = !pkg.inUse
    ? ''
    : next
      ? `\nKullanımda: yerine ${packageName(next)} kullanıma geçer.`
      : `\nKullanımda ve yerine geçecek paket yok: yenisi hazırlanana kadar ${kind} olmaz.`;
  packageAction('/api/packages/remove', { env: pkg.env, id: pkg.id, platform }, `${kind} ${packageName(pkg)} silinsin mi?${after}`);
};

// ── Store packages ──────────────────────────────────────────────────────────

// A heading of the Paketler page: which packages follow, where they come from
// in one line, and an ⓘ that explains more in a window.
const packagesHead = (title, sub, label, onInfo) =>
  el(
    'div',
    { class: 'pkg-section-head' },
    el('span', { class: 'package-label' }, title),
    el('span', { class: 'pkg-section-sub' }, sub, el('button', { type: 'button', class: 'info-btn', 'aria-label': label, onclick: onInfo }, icon('about'))),
  );

const showBuiltInfo = () =>
  showDialog(
    [el('span', { class: 'd-icon' }, icon('about')), el('div', {}, el('div', { class: 'd-title' }, 'Bu paketler nedir?'), el('div', { class: 'd-sub' }, 'Derlenen paketler'))],
    [
      el(
        'ul',
        { class: 'legend-list' },
        el('li', {}, el('strong', {}, 'Nereden: '), "Yazdığın commit, uygulamanın kodundan (mf-mobile) bu Mac'te derlenir. Paket burada kalır, hiçbir yere yüklenmez."),
        el(
          'li',
          {},
          el('strong', {}, 'Mağaza paketlerinden farkı: '),
          "Google Play dahili test ve TestFlight paketlerini geliştiriciler kendi anahtarlarıyla imzalayıp yükler. Buradakiler ",
          isAndroid() ? 'hata ayıklama anahtarıyla imzalıdır' : 'simülatör için derlenir (cihazda çalışmaz)',
          ', OTA güncellemesi almaz (tam olarak o commit\'in kodunu çalıştırır), analitik ve bildirimler kapalıdır.',
        ),
        el(
          'li',
          {},
          el('strong', {}, 'Mağazadaki paketi denemek için: '),
          isAndroid()
            ? "Çalıştırma formunda Fiziksel › Cihazdaki seçilirse testler telefondaki uygulamada koşar. Google Play paketleri, aşağıdaki Mağaza paketleri'nden kütüphaneye alınıp emülatörde de koşabilir."
            : 'TestFlight paketi yalnız cihazdaki TestFlight uygulamasıyla kurulur.',
        ),
      ),
    ],
  );

const showStoreInfo = () =>
  showDialog(
    [el('span', { class: 'd-icon' }, icon('about')), el('div', {}, el('div', { class: 'd-title' }, 'Mağaza paketleri'), el('div', { class: 'd-sub' }, "Geliştiricilerin Google Play'e ve TestFlight'a yüklediği paketler"))],
    [
      el(
        'ul',
        { class: 'legend-list' },
        el(
          'li',
          {},
          el('strong', {}, 'Google Play dahili test: '),
          "Dahili test kanalındaki sürümler listelenir. İndir, o sürümün Play'in anahtarıyla imzalı APK'larını kütüphaneye alır. Alınan paket emülatörde koşar: çalıştırma formunda Bilgisayarda derlenmiş'i, ortamda paketin sunucusunu seç (api ise yalnız veri yazmayan testler koşar).",
        ),
        el(
          'li',
          {},
          el('strong', {}, 'Play koruması: '),
          "Google Play paketi dahili test dahil her kanalda korumayla dağıtır: korumalı paket yalnız Play'in kurduğu cihazda açılır. Bu yüzden İndir, Play'in korumasız sürümünü alır; telefondaki paket ise kopyalanamaz; çalıştırma formunda Fiziksel › Cihazdaki ile telefonda koşar. Telefondan al yalnız korumasız paketlerde çıkar.",
        ),
        el('li', {}, el('strong', {}, 'TestFlight: '), 'Build\'ler yalnız listelenir. Apple TestFlight paketini indirmeye izin vermez: paket yalnız cihazdaki TestFlight uygulamasıyla kurulur ve simülatörde çalışmaz.'),
        el(
          'li',
          {},
          el('strong', {}, 'OTA: '),
          'Mağaza paketleri her açılışta OTA güncellemesi arar ("production" kanalı). Geliştiriciler o kanala güncelleme yayınlarsa uygulama, derlendiği koddan farklı kod çalıştırır.',
        ),
      ),
      el(
        'section',
        { class: 'section' },
        el('h3', {}, icon('key'), 'Nasıl bağlanır'),
        el(
          'ul',
          { class: 'legend-list' },
          el(
            'li',
            {},
            el('strong', {}, 'Google Play: '),
            `Play Console yöneticisi bir servis hesabı açar ve Play Console › Kullanıcılar ve izinler'de bu hesaba ${appName()} için izin verir. Hesabın JSON anahtar dosyasını bu Mac'te repo dışında bir yere koy (ör. ~/.config/mf-qa/) ve yolunu .env'de PLAY_SERVICE_ACCOUNT_JSON'a yaz.`,
          ),
          el(
            'li',
            {},
            el('strong', {}, 'TestFlight: '),
            "App Store Connect yöneticisi Kullanıcılar ve Erişim › Entegrasyonlar'da bir API anahtarı oluşturur. .p8 dosyasını repo dışında sakla; .env'e ASC_ISSUER_ID, ASC_KEY_ID ve ASC_KEY_FILE (dosyanın yolu) yaz.",
          ),
          el('li', {}, 'Sonra kartın yenile düğmesine bas. Anahtarlar ve dosyalar asla bu repoya ya da sohbete girmez.'),
        ),
      ),
    ],
  );

// "İndir", "Telefondan al" and the refresh buttons answer with the stores'
// state; the library list follows when the work ends (refreshState).
const storeAction = async (path, body = {}) => {
  try {
    const { store } = await api(path, body);
    if (state.server) state.server.store = store;
  } catch (error) {
    window.alert(error.message);
  }
  await refreshState();
};

const PLAY_STATES = {
  PUBLISHED: 'Yayında',
  DRAFT: 'Taslak',
  IN_REVIEW: 'İncelemede',
  NOT_SENT_FOR_REVIEW: 'İncelemeye gönderilmedi',
  APPROVED_NOT_PUBLISHED: 'Onaylandı, yayında değil',
  NOT_APPROVED: 'Reddedildi',
};
const TESTFLIGHT_STATES = {
  IN_BETA_TESTING: ['pass', 'Dahili testte'],
  READY_FOR_BETA_TESTING: ['info', 'Teste hazır'],
  PROCESSING: ['info', 'İşleniyor'],
  PROCESSING_EXCEPTION: ['fail', 'İşlenemedi'],
  MISSING_EXPORT_COMPLIANCE: ['warn', 'Uyum bilgisi eksik'],
  IN_EXPORT_COMPLIANCE_REVIEW: ['info', 'Uyum incelemesinde'],
  EXPIRED: ['', 'Süresi doldu'],
};

// A store card's head: the store, what it offers, whether it is connected, and
// a button that reads it again.
const storeHead = (iconName, title, sub, entry) =>
  el(
    'div',
    { class: 'package-head' },
    el('span', { class: 'row-icon' }, icon(iconName)),
    el('div', { class: 'package-title' }, el('strong', {}, title), el('span', { class: 'package-sub' }, sub)),
    entry.configured
      ? el('span', { class: `pill ${entry.error ? 'warn' : 'pass'}`, title: entry.checkedAt ? `Son okuma: ${formatTime(entry.checkedAt)}` : null }, entry.error ? 'Okunamadı' : 'Bağlı')
      : el('span', { class: 'pill', title: entry.missing ?? null }, 'Bağlı değil'),
    entry.configured
      ? el(
          'button',
          { type: 'button', class: 'icon-btn', 'aria-label': `${title}: yeniden oku`, title: 'Yeniden oku', disabled: entry.checking, onclick: () => storeAction('/api/store/refresh') },
          entry.checking ? icon('spinner', 'spin') : icon('refresh'),
        )
      : null,
  );

// What a card says instead of its list: not connected, or the store's refusal.
const storeNote = entry =>
  !entry.configured
    ? el(
        'p',
        { class: 'package-sub store-note' },
        `Bağlı değil: ${entry.missing ?? 'anahtar yok'}. `,
        el('button', { type: 'button', class: 'link-btn', onclick: showStoreInfo }, 'Nasıl bağlanır?'),
      )
    : entry.error
      ? el('p', { class: 'package-warn' }, icon('warn'), entry.error)
      : null;

const playCard = () => {
  const store = state.server?.store ?? {};
  const play = store.play ?? {};
  const copy = store.phoneCopy ?? {};
  const taken = versionCode => libraryOf('android').find(pkg => pkg.id === `play-${versionCode}`) ?? null;
  const inLibrary = pkg => el('span', { class: 'pill info', title: `Kütüphanede: ${packageName(pkg)}, ${envInfo(pkg.env).title.toLocaleLowerCase('tr')}` }, icon('check'), 'Kütüphanede');

  const releases = (play.releases ?? []).flatMap(release =>
    (release.versionCodes.length ? release.versionCodes : [null]).map(versionCode => {
      const pkg = versionCode ? taken(versionCode) : null;
      return el(
        'div',
        { class: 'pkg-row' },
        el('span', { class: 'pkg-version', title: "Play Console'daki sürüm adı" }, release.name ?? String(versionCode ?? '—')),
        versionCode ? el('code', { title: 'Sürüm kodu (versionCode)' }, versionCode) : null,
        el('span', { class: 'pkg-meta' }, el('span', {}, PLAY_STATES[release.state] ?? release.state ?? '')),
        !versionCode
          ? null
          : pkg
            ? inLibrary(pkg)
            : play.downloading === versionCode
              ? el('span', { class: 'pill info' }, icon('spinner', 'spin'), 'İndiriliyor…')
              : el(
                  'button',
                  {
                    type: 'button',
                    class: 'btn small',
                    title: !isAndroid()
                      ? 'Play paketleri yalnız Android emülatöründe koşar'
                      : play.downloading
                        ? 'Bir indirme sürüyor; bitince dene'
                        : "Play'in bu sürümden ürettiği tek parça APK'yı kütüphaneye indirir; sunucusu paketin içinden okunur",
                    disabled: !isAndroid() || Boolean(play.downloading),
                    onclick: () => storeAction('/api/store/play/download', { versionCode }),
                  },
                  icon('download'),
                  'İndir',
                ),
      );
    }),
  );

  // The Play build on the phone (Android), which can be copied without a key.
  const phoneInfo = state.server?.phone;
  let phoneRow = null;
  if (isAndroid() && phoneInfo?.connected && phoneInfo.installed) {
    const versionCode = Number(String(phoneInfo.version ?? '').match(/\((\d+)\)/)?.[1]) || null;
    const fromPlay = phoneInfo.source === 'Play Store';
    const pkg = versionCode ? taken(versionCode) : null;
    phoneRow = el(
      'div',
      { class: 'pkg-row' },
      el('span', { class: 'pkg-version' }, icon('phone'), ` Telefondaki ${phoneInfo.version ?? ''}`),
      el(
        'span',
        { class: 'pkg-meta' },
        el('span', {}, fromPlay ? 'Google Play' : `${phoneInfo.source ?? 'kurulu'} (Play'den değil)`),
        el('span', {}, phoneInfo.env === 'test' ? 'test sunucusu' : 'canlı sunucu'),
        phoneInfo.ota && phoneInfo.ota !== 'off' && phoneInfo.ota !== '?' ? el('span', { title: OTA_TIP(phoneInfo.ota) }, `OTA: ${phoneInfo.ota}`) : null,
      ),
      pkg
        ? inLibrary(pkg)
        : phoneInfo.protected === 'yes'
          ? el(
              'span',
              {
                class: 'pill',
                title: "Google Play bu paketi korumayla dağıtıyor: yalnız Play'in kurduğu cihazda açılır, kopyası emülatörde açılmaz. Bu sürüm çalıştırma formunda Fiziksel › Cihazdaki ile telefonda koşar; emülatör için Play'in korumasız sürümü Google Play bağlantısıyla indirilir.",
              },
              'Play korumalı',
            )
          : copy.running
          ? el('span', { class: 'pill info' }, icon('spinner', 'spin'), 'Alınıyor…')
          : el(
              'button',
              {
                type: 'button',
                class: 'btn small',
                title: !fromPlay
                  ? "Telefondaki uygulama Google Play'den kurulmamış"
                  : isRunning()
                    ? 'Bir çalıştırma sürüyor; bitince al'
                    : 'Telefondaki Play paketini (ana APK ve parçaları) kütüphaneye kopyalar; telefonda hiçbir şey değişmez',
                disabled: !fromPlay || isRunning(),
                onclick: () => storeAction('/api/packages/from-phone'),
              },
              icon('phone'),
              'Telefondan al',
            ),
    );
  }

  const library = state.packages.filter(pkg => pkg.store);
  return el(
    'section',
    { class: 'package store-card' },
    storeHead('play', 'Google Play · dahili test', 'Geliştiricilerin dahili test kanalına yüklediği sürümler', play),
    storeNote(play),
    play.configured && !play.error && play.releases && !play.releases.length ? el('p', { class: 'package-sub store-note' }, 'Dahili test kanalında sürüm yok.') : null,
    play.configured && !play.releases && play.checking ? el('p', { class: 'package-sub store-note' }, 'Okunuyor…') : null,
    releases.length ? el('div', { class: 'store-list' }, releases) : null,
    phoneRow ? el('div', { class: 'store-list' }, phoneRow) : null,
    play.downloadError ? el('p', { class: 'package-warn' }, icon('warn'), play.downloadError) : null,
    copy.error ? el('p', { class: 'package-warn' }, icon('warn'), copy.error) : null,
    library.length
      ? el('div', { class: 'store-list' }, el('div', { class: 'pkg-group-head' }, el('span', { class: 'package-label' }, 'Kütüphanede'), el('span', { class: 'group-count' }, library.length)), library.map(packageRow))
      : null,
  );
};

const testflightCard = () => {
  const testflight = state.server?.store?.testflight ?? {};
  const builds = (testflight.builds ?? []).map(build => {
    const [tone, label] = build.expired ? TESTFLIGHT_STATES.EXPIRED : TESTFLIGHT_STATES[build.internalState] ?? ['', build.processingState === 'VALID' ? 'Hazır' : build.processingState ?? '—'];
    return el(
      'div',
      { class: 'pkg-row' },
      el('span', { class: 'pkg-version', title: "Sürüm ve build numarası, TestFlight'taki gibi" }, `${build.version ?? '?'} (${build.build ?? '?'})`),
      el(
        'span',
        { class: 'pkg-meta' },
        build.uploadedDate ? el('span', { title: "App Store Connect'e yüklendiği zaman" }, `yüklendi ${formatTime(build.uploadedDate)}`) : null,
        build.expirationDate && !build.expired ? el('span', { title: 'Bu tarihten sonra TestFlight\'tan kurulamaz' }, `bitiş ${shortDate(build.expirationDate)}`) : null,
      ),
      el('span', { class: `pill ${tone}` }, label),
    );
  });
  return el(
    'section',
    { class: 'package store-card' },
    storeHead('send', 'TestFlight', 'Listelenir, indirilemez: yalnız cihazdaki TestFlight uygulamasıyla kurulur', testflight),
    storeNote(testflight),
    testflight.configured && !testflight.error && testflight.builds && !testflight.builds.length ? el('p', { class: 'package-sub store-note' }, "TestFlight'ta build yok.") : null,
    testflight.configured && !testflight.builds && testflight.checking ? el('p', { class: 'package-sub store-note' }, 'Okunuyor…') : null,
    builds.length ? el('div', { class: 'store-list' }, builds) : null,
  );
};

const renderPackages = () => {
  const box = $('#tab-packages');
  // Keep a half-typed commit while the page refreshes.
  if (box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
  const run = state.server?.run;
  const building = run?.active && run.key?.startsWith('build-') ? run : null;
  const phoneInfo = state.server?.phone;
  redraw('packages', [state.packages, state.buildEnv, buildPlatform(), isRunning(), building?.label, building?.phase, state.loaded, state.server?.builds?.prod?.version, state.server?.builds?.test?.version, state.server?.store, phoneInfo?.connected, phoneInfo?.version, phoneInfo?.env, phoneInfo?.ota, phoneInfo?.protected], () => {
    const button = el('button', { type: 'button', class: 'btn primary' }, icon('package'), 'Paketi hazırla');
    const note = el('p', { class: 'package-warn info' });
    // The button follows the form as the commit is typed, without redrawing the input.
    const sync = () => {
      const commit = state.buildCommit.trim();
      const found = existingPackage(state.buildEnv, commit);
      const blocked = !commit
        ? "Önce commit'i yaz"
        : !state.buildEnv
          ? 'Önce ortamı seç: test paketi mi, canlı test paketi mi'
          : found
            ? 'Bu paket zaten kütüphanede'
            : isRunning()
              ? 'Önce süren çalıştırmanın bitmesini bekle'
              : null;
      if (blocked) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
      button.dataset.tip = blocked ?? `${commit} ${PLATFORM_NAMES[buildPlatform()]} ${envInfo(state.buildEnv).title.toLocaleLowerCase('tr')} olarak derlenir ve kütüphanede kalır`;
      note.replaceChildren(icon('about'), found ? `Bu paket zaten var: ${packageName(found)}, derlendi ${formatTime(found.builtAt)}.` : '');
      note.hidden = !found;
    };
    button.addEventListener('click', () => button.getAttribute('aria-disabled') !== 'true' && preparePackage());
    const input = el('input', {
      type: 'text',
      value: state.buildCommit,
      placeholder: 'commit, ör. 9992edf8',
      'aria-label': "Paketin commit'i",
      title: "Geliştiricinin gönderdiği paketin commit'i ya da dal adı",
      oninput: event => {
        state.buildCommit = event.target.value;
        sync();
      },
      onkeydown: event => event.key === 'Enter' && button.click(),
    });
    const platforms = el(
      'div',
      { class: 'seg', role: 'group', 'aria-label': 'Platform' },
      Object.entries(PLATFORM_NAMES).filter(([key]) => projectHas(key)).map(([key, name]) =>
        el(
          'button',
          {
            type: 'button',
            'aria-pressed': String(buildPlatform() === key),
            title: key === 'ios' ? 'iOS simülatörü için uygulama (Xcode ve CocoaPods ile)' : 'Android APK: emülatöre ya da telefona kurulur',
            onclick: () => {
              state.buildPlatform = key;
              renderPackages();
            },
          },
          name,
        ),
      ),
    );
    const envs = el(
      'div',
      { class: 'seg', role: 'group', 'aria-label': 'Ortam' },
      PACKAGE_ENVS.map(item =>
        el(
          'button',
          {
            type: 'button',
            'aria-pressed': String(state.buildEnv === item.key),
            title: item.tip,
            onclick: () => {
              state.buildEnv = item.key;
              renderPackages();
            },
          },
          item.title,
          envChip(item.key),
        ),
      ),
    );
    // One part per platform, the platform in use first, each with its test and
    // live test packages. The app on the phone in use is the platform in use's.
    const group = (platform, item) => {
      const list = libraryOf(platform).filter(pkg => pkg.env === item.key && !pkg.store);
      const pending =
        building?.key === `build-${item.key}` && (building.platform ?? primaryPlatform()) === platform
          ? el('div', { class: 'pkg-row pending' }, icon('spinner', 'spin'), el('span', {}, building.label), el('span', { class: 'package-sub' }, building.phase))
          : null;
      const installed = platform === primaryPlatform() ? installedRow(item.key) : null;
      return el(
        'section',
        { class: 'pkg-group' },
        el('div', { class: 'pkg-group-head' }, el('span', { class: 'package-label', title: item.tip }, item.group), envChip(item.key), el('span', { class: 'group-count' }, list.length)),
        pending,
        installed,
        list.length ? list.map(packageRow) : pending || installed ? null : el('p', { class: 'empty' }, state.loaded ? 'Henüz paket yok.' : 'Yükleniyor…'),
      );
    };
    const libraries = [primaryPlatform(), ...Object.keys(PLATFORM_NAMES).filter(key => key !== primaryPlatform() && projectHas(key))].map(platform =>
      el(
        'section',
        { class: 'pkg-platform', 'aria-label': `${PLATFORM_NAMES[platform]} paketleri` },
        el('div', { class: 'pkg-platform-head' }, el('h3', {}, PLATFORM_NAMES[platform]), el('span', { class: 'package-sub' }, PLATFORM_PLACES[platform])),
        PACKAGE_ENVS.map(item => group(platform, item)),
      ),
    );
    box.replaceChildren(
      packagesHead('Derlenen paketler', "Bu Mac'te koddan derlenir, burada saklanır · mağaza paketi değildir", 'Bu paketler nedir?', showBuiltInfo),
      el(
        'section',
        { class: 'package' },
        el(
          'div',
          { class: 'package-head' },
          el('span', { class: 'row-icon' }, icon('package')),
          el('div', { class: 'package-title' }, el('strong', {}, 'Paketi hazırla'), el('span', { class: 'package-sub' }, "Commit'i yaz, platformu ve ortamı seç: paket o commit'ten derlenir.")),
        ),
        ...(canBuild()
          ? [el('div', { class: 'pkg-form' }, input, platforms, envs, button), note]
          : [el('p', { class: 'package-warn info' }, icon('about'), `${appName()} için bu Mac'te paket derleme henüz kurulmadı: paketler kütüphaneye elle ya da telefondan alınır.`)]),
      ),
      ...libraries,
      packagesHead('Mağaza paketleri', "Geliştiricilerin Google Play'e ve TestFlight'a yüklediği paketler", 'Mağaza paketleri nedir?', showStoreInfo),
      playCard(),
      testflightCard(),
    );
    sync();
  });
};

// ── Accounts ────────────────────────────────────────────────────────────────

// The accounts signed-in tests use, per backend and role (scripts/lib/accounts.mjs
// keeps them outside the repo). The page never gets a password back: a saved
// one shows as the time it was set, and changes only by typing a new one.
const projectAccountRoles = () => projectRoles().map(role => role.key);
const roleTitle = role => capitalize(roleNameMap()[role] ?? role);
const ENV_TITLES = { test: 'Test ortamı', prod: 'Canlı ortam' };
const accountName = account => `${account.email}${account.label ? ` · ${account.label}` : ''}`;

// Each change answers with the new list; the run form and the flows follow it.
const applyAccounts = result => {
  if (state.server) state.server.accounts = result.accounts;
  state.accountsMeta = { file: result.file, error: result.error };
  renderAll();
};
const accountAction = async (path, body, question) => {
  if (question && !window.confirm(question)) return;
  try {
    applyAccounts(await api(path, body));
  } catch (error) {
    window.alert(error.message);
  }
};

const showAccountsInfo = () =>
  showDialog(
    [el('span', { class: 'd-icon' }, icon('key')), el('div', {}, el('div', { class: 'd-title' }, 'Hesaplar nerede saklanır?'), el('div', { class: 'd-sub' }, 'Test hesapları'))],
    [
      el(
        'ul',
        { class: 'legend-list' },
        el('li', {}, el('strong', {}, 'Nerede: '), `Bu Mac'te, repo dışında ${state.accountsMeta?.file ?? '~/.config/mf-qa/accounts.json'} dosyasında. Dosyayı yalnız senin kullanıcın okuyabilir; git'e girmez, proje klasörü kopyalansa da gitmez.`),
        el('li', {}, el('strong', {}, 'Şifre: '), "Kaydedildikten sonra panelde bir daha gösterilmez. Değiştirmek için Düzenle'de yenisini yaz; boş bırakırsan aynı kalır."),
        el('li', {}, el('strong', {}, 'Koşularda: '), "Hesap yalnız giriş yapan testlere verilir. Raporlarda ve Maestro'nun kayıtlarında şifre ******** ile karartılır."),
        el('li', {}, el('strong', {}, 'Varsayılan: '), 'Her ortamda ve rolde ilk hesap varsayılandır: çalıştırma formunda hazır seçili gelir. Formdan geçmeyen koşular (gece turu, test planı, Terminal) onu kullanır.'),
        el('li', {}, el('strong', {}, 'Canlı ortam: '), 'Canlı hesaplar gerçek sunucudadır; canlıda yalnız veri yazmayan (prod-safe) testler koşar.'),
      ),
    ],
  );

// The form of an account, in the window: a new one on a backend, or a saved
// one to change (its backend and role stay; a new password only if typed).
const openAccountForm = (env, account = null) => {
  const values = { role: account?.role ?? projectRoles()[0]?.key, email: account?.email ?? '', username: account?.username ?? '', label: account?.label ?? '', password: '' };
  const error = el('p', { class: 'package-warn', hidden: true });
  const input = (key, attrs) =>
    el('input', {
      value: values[key],
      autocapitalize: 'off',
      spellcheck: 'false',
      oninput: event => {
        values[key] = event.target.value;
      },
      ...attrs,
    });
  const field = (label, control, hint) =>
    el('label', { class: 'acc-field' }, el('span', { class: 'acc-label' }, label), control, hint ? el('span', { class: 'acc-hint' }, hint) : null);
  const password = input('password', { type: 'password', autocomplete: 'new-password', placeholder: account ? 'Boş bırakırsan aynı kalır' : '' });
  const reveal = el('button', {
    type: 'button',
    class: 'link-btn',
    onclick: () => {
      password.type = password.type === 'password' ? 'text' : 'password';
      reveal.textContent = password.type === 'password' ? 'Göster' : 'Gizle';
    },
  }, 'Göster');
  const roles = el(
    'div',
    { class: 'seg', role: 'group', 'aria-label': 'Rol' },
    projectAccountRoles().map(role =>
      el(
        'button',
        {
          type: 'button',
          'aria-pressed': String(values.role === role),
          onclick: event => {
            values.role = role;
            for (const button of event.currentTarget.parentElement.children) button.setAttribute('aria-pressed', String(button === event.currentTarget));
          },
        },
        roleTitle(role),
      ),
    ),
  );
  const save = async () => {
    try {
      applyAccounts(await api('/api/accounts/save', { id: account?.id, env, ...values }));
      $('#detail').close();
    } catch (failure) {
      error.replaceChildren(icon('warn'), failure.message);
      error.hidden = false;
    }
  };
  const form = el(
    'form',
    {
      class: 'acc-form',
      onsubmit: event => {
        event.preventDefault();
        save();
      },
    },
    account ? field('Rol', el('span', { class: 'acc-fixed' }, roleTitle(account.role))) : field('Rol', roles),
    field('E-posta', input('email', { type: 'email', autocomplete: 'off', required: true })),
    field('Kullanıcı adı', input('username', { type: 'text', autocomplete: 'off' }), 'İsteğe bağlı: kullanıcı adıyla giriş ve hesabı adıyla arayan testler için'),
    field(account ? 'Yeni şifre' : 'Şifre', el('span', { class: 'acc-password' }, password, reveal), account ? `Şifre ${formatTime(account.passwordAt)} tarihinde kaydedildi` : null),
    field('Not', input('label', { type: 'text', autocomplete: 'off', maxlength: '60', placeholder: 'ör. kendi hasta hesabım' }), 'İsteğe bağlı: formda hesabın yanında görünür'),
    error,
    el('div', { class: 'run-actions' }, el('button', { type: 'button', class: 'btn', onclick: () => $('#detail').close() }, 'İptal'), el('button', { type: 'submit', class: 'btn primary' }, icon('check'), 'Kaydet')),
  );
  showDialog(
    [
      el('span', { class: 'd-icon' }, icon('key')),
      el('div', {}, el('div', { class: 'd-title' }, account ? 'Hesabı düzenle' : 'Hesap ekle'), el('div', { class: 'd-sub' }, `${ENV_TITLES[env]} · ${envInfo(env).server}${account ? ` · ${roleTitle(account.role)}` : ''}`)),
    ],
    [form],
  );
  form.querySelector('input')?.focus();
};

const accountRow = (account, isDefault) =>
  el(
    'div',
    { class: 'pkg-row acc-row' },
    el('span', { class: 'acc-email' }, account.email),
    account.username ? el('code', { title: 'Kullanıcı adı' }, `@${account.username}`) : null,
    el(
      'span',
      { class: 'pkg-meta' },
      account.label ? el('span', { title: 'Not' }, account.label) : null,
      el('span', { title: 'Şifrenin kaydedildiği zaman; şifre panelde gösterilmez' }, `şifre ${formatTime(account.passwordAt)}`),
    ),
    isDefault
      ? el('span', { class: 'pill pass', title: 'Çalıştırma formunda hazır seçili gelir; formdan geçmeyen koşular (gece turu, test planı, Terminal) bu hesapla giriş yapar' }, icon('check'), 'Varsayılan')
      : el('button', { type: 'button', class: 'btn small', title: 'Bu ortam ve rolde varsayılan hesap bu olsun', onclick: () => accountAction('/api/accounts/default', { id: account.id }) }, 'Varsayılan yap'),
    el('button', { type: 'button', class: 'btn small', title: 'E-postayı, kullanıcı adını, notu ya da şifreyi değiştir', onclick: () => openAccountForm(account.env, account) }, 'Düzenle'),
    el(
      'button',
      {
        type: 'button',
        class: 'icon-btn',
        'aria-label': `${account.email} hesabını sil`,
        title: 'Hesabı ve şifresini siler',
        onclick: () => accountAction('/api/accounts/remove', { id: account.id }, `${ENV_TITLES[account.env]} · ${roleNameMap()[account.role] ?? account.role} hesabı ${account.email} silinsin mi?`),
      },
      icon('trash'),
    ),
  );

const renderAccounts = () => {
  const meta = state.accountsMeta ?? {};
  redraw('accounts', [state.server?.accounts, meta, Boolean(state.server)], () => {
    const envGroup = env => {
      const list = accountsOf(env);
      return el(
        'section',
        { class: 'pkg-group acc-group' },
        el(
          'div',
          { class: 'pkg-group-head' },
          el('span', { class: 'package-label', title: envInfo(env).tip }, ENV_TITLES[env]),
          envChip(env),
          el('span', { class: 'group-count' }, list.length),
          el('button', { type: 'button', class: 'btn small acc-add', onclick: () => openAccountForm(env) }, icon('plus'), 'Hesap ekle'),
        ),
        projectAccountRoles().map(role => {
          const own = list.filter(account => account.role === role);
          return el(
            'div',
            { class: 'acc-role' },
            el('div', { class: 'acc-role-head' }, roleTitle(role), el('span', { class: 'group-count' }, own.length)),
            own.length ? own.map((account, index) => accountRow(account, index === 0)) : el('p', { class: 'acc-empty' }, state.server ? 'Hesap yok' : 'Yükleniyor…'),
          );
        }),
      );
    };
    $('#tab-accounts').replaceChildren(
      ...[
        packagesHead('Test hesapları', "Giriş gerektiren testler bu hesaplarla giriş yapar · bu Mac'te, repo dışında saklanır", 'Hesaplar nerede saklanır?', showAccountsInfo),
        meta.error ? el('p', { class: 'package-warn' }, icon('warn'), meta.error) : null,
        state.server?.project?.accountsFrom
          ? el('p', { class: 'package-warn info' }, icon('about'), `${appName()} testleri ${state.server.project.accountsFrom} hesaplarını kullanır: burada eklenen ya da değiştirilen hesap ${state.server.project.accountsFrom} sayfasında da görünür.`)
          : null,
        envGroup('test'),
        envGroup('prod'),
      ].filter(Boolean),
    );
  });
};

// ── Guide ─────────────────────────────────────────────────────────────────

// The Rehber page: the project guide (docs/proje-rehberi.md) for the owner,
// and the documents it links to, which open on the same page; the contents
// list beside it jumps to a section.
const GUIDE_PATH = 'docs/proje-rehberi.md';
// The guide's to-do list for testing on the iPhone (its ## heading).
const IPHONE_GUIDE = "Fiziksel iPhone'da otomatik test";

const loadDoc = async path => {
  state.doc = { path, markdown: null, error: null };
  renderGuide();
  try {
    const { markdown } = await api(`/api/doc?path=${encodeURIComponent(path)}`);
    if (state.doc.path === path) state.doc = { path, markdown, error: null };
  } catch (error) {
    if (state.doc.path === path) state.doc = { path, markdown: null, error: error.message };
  }
  renderGuide();
  window.scrollTo({ top: 0 });
};

// The Rehber page at one of the guide's sections (a ## heading).
const openGuideSection = async title => {
  showTab('guide');
  if (state.doc?.path !== GUIDE_PATH || state.doc.markdown === null) await loadDoc(GUIDE_PATH);
  document.getElementById(headingId(title))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// A link in a document, relative to it: "how-to-run.md" from docs/ is docs/how-to-run.md.
const openDocLink = (from, href) => {
  const target = new URL(href, `https://panel/${from}`).pathname.slice(1);
  if (target.endsWith('.md')) loadDoc(target);
};

const renderGuide = () => {
  const doc = state.doc ?? { path: GUIDE_PATH, markdown: null, error: null };
  redraw('guide', [doc.path, doc.markdown, doc.error], () => {
    const box = $('#tab-guide');
    const back =
      doc.path === GUIDE_PATH ? null : el('button', { type: 'button', class: 'link-btn guide-back', onclick: () => loadDoc(GUIDE_PATH) }, icon('back'), 'Proje rehberi');
    if (doc.markdown === null) {
      box.replaceChildren(
        el('article', { class: 'guide-doc' }, back, doc.error ? el('p', { class: 'package-warn' }, icon('warn'), doc.error) : el('p', { class: 'empty' }, 'Yükleniyor…')),
      );
      return;
    }
    const sections = doc.markdown
      .split('\n')
      .filter(line => line.startsWith('## '))
      .map(line => line.slice(3).trim());
    const jump = title => event => {
      event.preventDefault();
      document.getElementById(headingId(title))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    box.replaceChildren(
      el(
        'div',
        { class: 'guide' },
        el(
          'article',
          { class: 'guide-doc' },
          back,
          el('div', { class: 'guide-path', title: 'Belgenin projedeki yeri' }, el('code', {}, doc.path)),
          renderMarkdown(doc.markdown, href => openDocLink(doc.path, href)),
        ),
        sections.length
          ? el('nav', { class: 'guide-toc', 'aria-label': 'Bu belgede' }, el('span', { class: 'package-label' }, 'Bu belgede'), sections.map(title => el('a', { href: `#${headingId(title)}`, onclick: jump(title) }, title)))
          : null,
      ),
    );
  });
};

// ── Test plan ───────────────────────────────────────────────────────────────

const PRIORITIES = ['P0', 'P1', 'P2'];
const PRIORITY_TIPS = {
  P0: 'P0: yayını durdurur; her sürümde hepsi koşulur',
  P1: 'P1: önemli; değişen alanlarda koşulur',
  P2: 'P2: iyi olur; büyük sürümlerden önce',
};
// A written case's "Otomasyon:" line (projects/medifinder/test-cases/README.md, "Otomasyon durumu").
const AUTOMATION_LOOK = {
  Otomatik: { css: 'pass', tip: 'Bütün adımlarını otomatik testler kontrol ediyor; manuel koşmak gerekmez' },
  Kısmen: { css: 'info', tip: 'Bazı adımlarını otomatik bir test kontrol ediyor; kalanı manuel' },
  Yazılabilir: { css: 'go', tip: 'Engel yok: otomatik testi bugün yazılabilir. + ile otomasyon sırasına ekle.' },
  Engelli: { css: 'warn', tip: 'Otomatik testini bir engel bekletiyor' },
  'Elle kalır': { css: 'none', label: 'Manuel kalır', tip: 'Doğası gereği manuel yapılır' },
};
const BLOCKER_LOOK = {
  'erişilebilirlik düzeltmesi': { label: 'Erişilebilirlik', tip: 'İçerik alttan açılan bir pencerede; Maestro göremiyor. Geliştirici ekibinin düzeltmesi bekleniyor.' },
  'gerçek cihaz': { label: 'Gerçek cihaz', tip: 'Push, dışarıdan açılan bağlantı, kamera ya da mikrofon gibi simülatörün yapamadığı bir adım var.' },
  'test hesabı': { label: 'Hesap gerekli', tip: 'Bu rolün test hesabı yok ya da aynı rolden ikinci bir hesap gerekiyor. Hesabı açınca Hesaplar sayfasına eklenir.' },
  'test verisi': { label: 'Veri gerekli', tip: 'Test sunucusunda gereken veri yok (ücretli plan, havuzda lead gibi) ve test onu kendisi üretemiyor.' },
  'e-posta kodu': { label: 'E-posta kodu', tip: 'Bir adım e-postayla gelen bir kodu ya da bağlantıyı istiyor.' },
  'onay gerekli': { label: 'Onayın gerekli', tip: 'Test, kendi test hesaplarımızın dışında görünen veri yazar (teklif isteği, gönderi, ödeme). Otomatikleştirmeye sen karar verirsin.' },
};
// A plan's life (projects/medifinder/test-plans/<id>/status.json, scripts/lib/plans.mjs).
const PLAN_STATES = {
  requested: { label: "Claude'u bekliyor", status: 'none' },
  scanning: { label: 'Claude tarıyor', status: 'running' },
  ready: { label: 'Hazır', status: 'pass' },
  failed: { label: 'Yarıda kaldı', status: 'warn' },
};
// The tester's result for a manual case of a plan.
const RESULT_LOOK = {
  pass: { label: 'Geçti', icon: 'check', css: 'pass' },
  fail: { label: 'Kaldı', icon: 'x', css: 'fail' },
  skip: { label: 'Atlandı', icon: 'minus', css: 'none' },
};
const SIZE_CSS = { Küçük: 'pass', Orta: 'warn', Büyük: 'fail' };

// label: what the button shows again after "Kopyalandı" (default: the line itself).
const copyLine = async (button, text, label) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    window.prompt('Kopyalanamadı; satırı buradan al:', text);
    return;
  }
  button.replaceChildren(icon('check'), 'Kopyalandı');
  setTimeout(() => button.replaceChildren(icon('clipboard'), label ?? el('code', {}, text)), 2000);
};

const planKey = pkg => `${pkg.env}:${pkg.id}`;
const planPick = key => {
  const [env, id] = (key ?? '').split(':');
  return { env, id };
};
const planName = status => `${status.base.version ?? status.base.id} → ${status.target.version ?? status.target.id}`;
const planUrl = id => `/?plan=${id}`;

// Packages a plan can compare: the platform in use's, with a commit (not store builds).
const planPackages = () => libraryOf(primaryPlatform()).filter(pkg => pkg.full);

// The test package in use against the newest older one.
const planDefaults = () => {
  const tests = planPackages().filter(pkg => pkg.env === 'test');
  const target = tests.find(pkg => pkg.inUse) ?? tests[0];
  const base = tests.find(pkg => target && pkg.id !== target.id && (pkg.commitDate ?? '') <= (target.commitDate ?? ''));
  return [base ? planKey(base) : '', target ? planKey(target) : ''];
};

const packageSelect = (value, label, onchange) =>
  el(
    'select',
    { 'aria-label': label, onchange },
    el('option', { value: '', disabled: true, selected: !value }, 'Paket seç'),
    PACKAGE_ENVS.map(item => {
      const list = planPackages().filter(pkg => pkg.env === item.key);
      return list.length
        ? el('optgroup', { label: item.group }, list.map(pkg => el('option', { value: planKey(pkg), selected: planKey(pkg) === value }, `${packageName(pkg)} · ${formatTime(pkg.commitDate)}`)))
        : null;
    }),
  );

// One side of "previous package → package under test".
const planSide = (label, pkg, tip) =>
  el(
    'div',
    { class: 'compare-side' },
    el('span', { class: 'package-label', title: tip }, label),
    el('span', { class: 'compare-main' }, el('strong', {}, pkg.version ?? '—'), el('code', {}, pkg.id), envChip(pkg.env)),
    el('span', { class: 'package-sub' }, `kod ${formatTime(pkg.commitDate)}`),
  );

const loadPlans = async () => {
  try {
    state.plans = (await api('/api/plans')).plans;
    if (state.planId) state.planDetail = (await api(`/api/plans/${state.planId}`)).plan;
  } catch (error) {
    if (state.planId) state.planDetail = { missing: error.message };
  }
  renderPlan();
};
const openPlan = id => {
  state.planId = id;
  state.planDetail = null;
  history.replaceState(null, '', planUrl(id));
  showTab('plan');
  loadPlans();
};
const closePlan = () => {
  state.planId = null;
  state.planDetail = null;
  history.replaceState(null, '', '/');
  renderPlan();
};

// A request answers with the plan, or with the record of the same two packages.
const requestPlan = async () => {
  state.planNotice = null;
  try {
    await api('/api/plans', { base: planPick(state.planBase), target: planPick(state.planTarget) });
  } catch (error) {
    state.planNotice = error.data?.existing ? { existing: error.data.existing } : { error: error.message };
  }
  await refreshState();
  await loadPlans();
};

const planAction = async (id, what, body = {}, question) => {
  if (question && !window.confirm(question)) return;
  try {
    const { plan } = await api(`/api/plans/${id}/${what}`, body);
    if (state.planId === id) {
      if (plan) state.planDetail = plan;
      else closePlan();
    }
  } catch (error) {
    window.alert(error.message);
  }
  await refreshState();
  await loadPlans();
};

const automationBadge = automation => {
  const look = AUTOMATION_LOOK[automation.status] ?? { css: 'none', tip: 'Otomasyon durumu yazılmamış' };
  const first = automation.blockers[0];
  const label = automation.status === 'Engelli' && first ? BLOCKER_LOOK[first.kind]?.label ?? 'Engelli' : look.label ?? automation.status ?? '?';
  const blockers = automation.blockers.map(item => `• ${BLOCKER_LOOK[item.kind]?.label ?? 'Engel'}${item.note ? `: ${item.note}` : ''}`);
  return el('span', { class: `auto ${look.css}`, title: [look.tip, ...blockers].join('\n') }, label);
};

const changeQueue = async (body, after) => {
  try {
    state.queue = (await api('/api/queue', body)).queue;
  } catch (error) {
    window.alert(error.message);
    return;
  }
  renderPlan();
  renderAreas();
  after?.();
};

const queueButton = (item, after) => {
  const queued = state.queue.some(entry => entry.id === item.id);
  return el(
    'button',
    {
      type: 'button',
      class: `icon-btn ${queued ? 'queued' : ''}`,
      'aria-label': queued ? `${item.id} otomasyon sırasından çıkar` : `${item.id} otomasyon sırasına ekle`,
      title: queued ? 'Otomasyon sırasında. Tıkla: sıradan çıkar.' : "Otomasyon sırasına ekle; sonra komutu kopyalayıp Claude'a yapıştırırsın, testi o yazar",
      onclick: () => changeQueue(queued ? { remove: item.id } : { add: item.id }, after),
    },
    icon(queued ? 'check' : 'plus'),
  );
};

// One written case: priority, id and title (opens how to test it), its automation.
const caseRow = (item, open, after) =>
  el(
    'div',
    { class: 'row case-row' },
    el('span', { class: `prio ${(item.priority ?? '').toLowerCase()}`, title: PRIORITY_TIPS[item.priority] ?? '' }, item.priority ?? '—'),
    el('button', { type: 'button', class: 'row-title link-btn', title: 'Tıkla: nasıl test edileceği, adım adım', onclick: open }, el('code', {}, item.id), ` ${item.title}`),
    sinceChip(item.since),
    automationBadge(item.automation),
    item.automation.writable ? queueButton(item, after) : null,
  );

const queueBox = () => {
  const line = `/automate-case ${state.queue.map(item => item.id).join(' ')}`;
  return el(
    'section',
    { class: 'queue' },
    el(
      'div',
      { class: 'group-head' },
      el('span', { class: 'group-icon' }, icon('zap')),
      el(
        'span',
        { title: "Otomatik testi yazılacak senaryolar. Komutu kopyalayıp Claude Code'a yapıştırınca Claude testleri yazar, çalıştırır ve senaryoları \"Otomatik\" yapar." },
        'Otomasyon sırası',
      ),
      el('span', { class: 'group-count' }, state.queue.length),
    ),
    state.queue.length
      ? [
          el(
            'div',
            { class: 'chips' },
            state.queue.map(item =>
              el(
                'span',
                { class: 'queue-chip', title: `${item.priority ?? ''} · ${item.title}` },
                el('code', {}, item.id),
                el('button', { type: 'button', class: 'link-btn', 'aria-label': `${item.id} sıradan çıkar`, title: 'Sıradan çıkar', onclick: () => changeQueue({ remove: item.id }) }, icon('x')),
              ),
            ),
          ),
          el(
            'div',
            { class: 'actions' },
            el(
              'button',
              { type: 'button', class: 'btn copy-line', title: "Claude Code'a yapıştır: bu senaryoların otomatik testlerini yazar ve çalıştırır", onclick: event => copyLine(event.currentTarget, line) },
              icon('clipboard'),
              el('code', {}, line),
            ),
            el('button', { type: 'button', class: 'btn small', title: 'Sırayı boşaltır', onclick: () => changeQueue({ clear: true }) }, 'Temizle'),
          ),
          el('div', { class: 'actions' }, automateButton(state.queue.map(item => item.id), 'Claude ile başlat', true)),
        ]
      : el('p', { class: 'package-sub' }, "Yazılabilir bir senaryoyu + ile sıraya ekle, sonra komutu kopyalayıp Claude'a yapıştır."),
  );
};

// The request waiting for Claude, a scan in progress or one that stalled: what
// is happening, the line to paste, and a way out.
const planStatusCard = status => {
  const look = PLAN_STATES[status.state] ?? PLAN_STATES.failed;
  const line = `/test-plan ${status.base.id} ${status.target.id}`;
  const waiting = status.state === 'requested';
  const stuck = status.stale || status.state === 'failed';
  let sub;
  if (waiting) sub = "Bu satırı Claude Code'a yapıştır; tarama başlayınca adımları burada görünür.";
  else if (status.state === 'failed') sub = status.error ?? 'Tarama yarıda kaldı.';
  else if (status.stale) sub = `Son adım ${ago(status.updatedAt)}: ${status.step ?? ''}. Sohbet kapanmış olabilir; satırı yeniden yapıştır ya da iptal et.`;
  else sub = `${status.step ?? 'Başladı'} · ${ago(status.updatedAt)}`;
  return el(
    'section',
    { class: `live plan-status ${stuck ? 'warn' : ''}` },
    el(
      'div',
      { class: 'live-row' },
      el('span', { class: 'live-icon' }, statusIcon(stuck ? 'warn' : look.status)),
      el(
        'div',
        { class: 'live-text' },
        el('div', { class: 'live-title' }, status.stale ? 'Claude bir süredir yazmadı' : look.label, el('span', { class: 'package-sub' }, planName(status))),
        el('div', { class: 'live-sub' }, sub),
      ),
      el(
        'div',
        { class: 'live-actions' },
        waiting || stuck
          ? el(
              'button',
              { type: 'button', class: 'btn copy-line', title: "Claude Code'a yapıştır: Claude iki paketin kodunu okur ve test planını yazar", onclick: event => copyLine(event.currentTarget, line) },
              icon('clipboard'),
              el('code', {}, line),
            )
          : null,
        waiting || stuck
          ? el(
              'button',
              { type: 'button', class: 'btn', title: 'İsteği geri alır; daha önce taranmış bir plan önceki haliyle kalır', onclick: () => planAction(status.id, 'cancel', {}, 'Bu test planı isteği iptal edilsin mi?') },
              'İptal',
            )
          : null,
      ),
    ),
  );
};

const planNoticeBox = () => {
  const notice = state.planNotice;
  if (!notice) return null;
  if (notice.error) return el('p', { class: 'package-warn' }, icon('warn'), notice.error);
  const { status } = notice.existing;
  return el(
    'div',
    { class: 'package-warn info plan-notice' },
    icon('about'),
    el(
      'span',
      {},
      status.state === 'ready'
        ? `Bu iki paket arasında ${formatTime(status.scannedAt ?? status.requestedAt)} tarihinde Claude ile test planı yapıldı ve kayıtlı; yeniden taratmana gerek yok.`
        : `Bu iki paket için ${formatTime(status.requestedAt)} tarihinde test planı istendi (${PLAN_STATES[status.state]?.label ?? status.state}).`,
    ),
    el('a', { class: 'btn small', href: planUrl(status.id), target: '_blank', rel: 'noopener', title: 'Kaydı yeni sekmede açar' }, icon('external'), 'Kaydı aç'),
    el('button', { type: 'button', class: 'link-btn', onclick: () => openPlan(status.id) }, 'Burada aç'),
  );
};

const planListRow = row => {
  const { status, summary } = row;
  const auto = summary.automated;
  const manual = summary.manual;
  const done = manual.pass + manual.fail + manual.skip;
  let shown = PLAN_STATES[status.state]?.status ?? 'warn';
  if (status.stale) shown = 'warn';
  else if (status.state === 'ready') shown = !auto.run ? 'none' : auto.pass < auto.run || manual.fail ? 'fail' : 'pass';
  return el(
    'button',
    { type: 'button', class: 'row', title: 'Tıkla: planın senaryoları, koşuları ve raporu', onclick: () => openPlan(status.id) },
    statusIcon(shown),
    el(
      'span',
      { class: 'row-main' },
      el('span', { class: 'row-title' }, planName(status)),
      el('code', { class: 'muted-code' }, `${status.base.id} → ${status.target.id}`),
      status.target.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null,
      status.state !== 'ready' ? el('span', { class: 'chip' }, status.stale ? 'Claude yazmıyor' : PLAN_STATES[status.state]?.label) : null,
    ),
    status.state === 'ready'
      ? el(
          'span',
          {
            class: 'row-result',
            title: `Otomatik: bu planda koşulan / toplam. Manuel: sonuçlanan / toplam.${auto.setAside ? `\nBu pakette koşamayan ${auto.setAside} test sayılmaz.` : ''}`,
          },
          `oto ${auto.run}/${auto.total} · manuel ${done}/${manual.total}`,
        )
      : null,
    el('span', { class: 'row-when', title: formatTime(status.scannedAt ?? status.requestedAt) }, ago(status.scannedAt ?? status.requestedAt)),
  );
};

const newPlanCard = () => {
  const active = state.server?.plan;
  const blocking = active && !active.stale;
  const same = Boolean(state.planBase) && state.planBase === state.planTarget;
  const choose = key => event => {
    state[key] = event.target.value;
    state.planNotice = null;
    renderPlan();
  };
  return el(
    'section',
    { class: 'package' },
    el(
      'div',
      { class: 'plan-pick' },
      el(
        'label',
        { class: 'plan-side' },
        el('span', { class: 'package-label', title: 'Karşılaştırmanın başlangıcı: çoğunlukla en son test ettiğin paket' }, 'Önceki paket'),
        packageSelect(state.planBase, 'Önceki paket', choose('planBase')),
      ),
      el('span', { class: 'compare-arrow', 'aria-hidden': 'true' }, '→'),
      el(
        'label',
        { class: 'plan-side' },
        el('span', { class: 'package-label', title: 'Şimdi test edeceğin paket: otomatik senaryolar bunda çalışır' }, 'Test edilecek paket'),
        packageSelect(state.planTarget, 'Test edilecek paket', choose('planTarget')),
      ),
      el(
        'button',
        {
          type: 'button',
          class: 'btn primary',
          title: blocking
            ? `Bir test planı sürüyor (${planName(active)}); bitince yenisini iste`
            : same
              ? 'İki farklı paket seç'
              : "Test planı kaydını açar ve Claude için komut satırını hazırlar; taramayı Claude yapar, ilerlemesi burada görünür",
          disabled: !state.planBase || !state.planTarget || same || blocking,
          onclick: requestPlan,
        },
        icon('search'),
        'Claude ile tara',
      ),
    ),
    planNoticeBox(),
    state.loaded && planPackages().length < 2
      ? el('p', { class: 'package-sub' }, 'Karşılaştırmak için en az iki paket gerekir. ', el('button', { type: 'button', class: 'link-btn', onclick: () => showTab('packages') }, "Paketler'den hazırla"))
      : null,
  );
};

// One automated scenario of a plan: its result in this plan (on the package it
// tests), why Claude picked it, and where it came from.
const planFlowRow = (flow, record) => {
  const prodOnly = record.status.target.env === 'prod' && !flow.tags.includes('prod-safe');
  // A set-aside flow sits under its own heading, which says why it does not run.
  const skip = flow.runnable || flow.setAside
    ? null
    : prodOnly
      ? ['Yalnız test paketinde', 'Veri yazar ya da sayaç değiştirir; canlı test paketinde çalışmaz']
      : !accountReady(flow, record.status.target.env)
        ? ['Hesap yok', accountHint(flow, record.status.target.env)]
        : ['Bilinen hata', 'Bilinen hata testleri kendi gruplarında koşar'];
  const result = flow.result;
  // A known bug's test failing means the bug is still there.
  const shown = result && flow.tags.includes('known-bug') ? (result.status === 'fail' ? 'warn' : 'info') : result?.status ?? 'none';
  const why = flow.setAside ?? flow.why;
  return el(
    'div',
    { class: `row test plan-row ${flow.runnable ? '' : 'off'}` },
    el(
      'span',
      { class: 'st-wrap', title: result ? `Bu planda ${STATUS_WORDS[shown]}, ${ago(result.at)} (${result.by === 'claude' ? 'Claude koştu' : 'panelden'})` : 'Bu planda henüz koşulmadı' },
      statusIcon(shown),
    ),
    el(
      'span',
      { class: 'plan-row-main' },
      result
        ? el('button', { type: 'button', class: 'row-title link-btn', title: 'Bu plandaki son koşusunun adımları ve görüntüleri', onclick: () => openCase(result.run, flow.name) }, flow.name)
        : el('span', { class: 'row-title', title: flow.file }, flow.name),
      why ? el('span', { class: 'plan-why' }, why) : null,
    ),
    flow.source === 'case' ? el('span', { class: 'chip', title: 'Bu planın manuel senaryosundan otomatikleştirildi' }, flow.caseId) : null,
    flow.source === 'fix' ? el('span', { class: 'chip', title: 'Bu hatanın düzelip düzelmediğini kontrol eder' }, flow.bug) : null,
    skip ? el('span', { class: 'chip', title: skip[1] }, skip[0]) : null,
  );
};

const planCaseRow = (entry, item, latest, record) => {
  const id = record.status.id;
  const mark = value => {
    const on = latest?.result === value;
    return el(
      'button',
      {
        type: 'button',
        class: `icon-btn mark ${RESULT_LOOK[value].css}`,
        'aria-pressed': String(on),
        'aria-label': `${entry.id}: ${RESULT_LOOK[value].label}`,
        title: on ? `${RESULT_LOOK[value].label} · ${formatTime(latest.at)}${latest.note ? `\n${latest.note}` : ''}\nTıkla: sonucu kaldır` : `${RESULT_LOOK[value].label} olarak işaretle`,
        onclick: () => planAction(id, 'manual', { case: entry.id, result: on ? null : value, note: latest?.note ?? null }),
      },
      icon(RESULT_LOOK[value].icon),
    );
  };
  return el(
    'div',
    { class: 'row case-row plan-row' },
    el('span', { class: `prio ${entry.priority.toLowerCase()}`, title: PRIORITY_TIPS[entry.priority] ?? '' }, entry.priority),
    el(
      'span',
      { class: 'plan-row-main' },
      el(
        'button',
        { type: 'button', class: 'row-title link-btn', title: 'Tıkla: nasıl test edileceği, adım adım; sonucu da oradan yazabilirsin', onclick: () => openTestCase(entry.id, null, entry.why, id) },
        el('code', {}, entry.id),
        ` ${item?.title ?? ''}`,
      ),
      el('span', { class: 'plan-why' }, entry.why),
    ),
    entry.new ? el('span', { class: 'chip new', title: 'Claude bu tarama için yeni yazdı (Durum: Taslak); ilk koşuda gözden geçir' }, 'Yeni') : null,
    item ? automationBadge(item.automation) : null,
    item?.automation.writable ? queueButton(item, loadPlans) : null,
    el('span', { class: 'marks' }, mark('pass'), mark('fail'), mark('skip')),
  );
};

// A plan's case whose version label the tested package lacks: greyed, no result to mark.
const absentCaseRow = (entry, item, reason) =>
  el(
    'div',
    { class: 'row case-row plan-row off' },
    el('span', { class: `prio ${entry.priority.toLowerCase()}`, title: PRIORITY_TIPS[entry.priority] ?? '' }, entry.priority),
    el(
      'span',
      { class: 'plan-row-main' },
      el(
        'button',
        { type: 'button', class: 'row-title link-btn', title: 'Tıkla: senaryonun adımları', onclick: () => openTestCase(entry.id, null, reason) },
        el('code', {}, entry.id),
        ` ${item?.title ?? ''}`,
      ),
      el('span', { class: 'plan-why' }, reason),
    ),
  );

const openPlanReport = record =>
  showDialog(dialogHead('none', `Test planı: ${planName(record.status)}`, null, `${projectPath('plans')}/${record.status.id}/report.md`), [
    renderMarkdown(record.report ?? 'Rapor yok.'),
  ]);

const planDetailView = () => {
  const record = state.planDetail;
  const back = el('button', { type: 'button', class: 'btn small', title: 'Bütün test planları', onclick: closePlan }, icon('back'), 'Planlar');
  if (!record) return [back, el('p', { class: 'empty' }, 'Yükleniyor…')];
  if (record.missing) return [back, el('p', { class: 'empty' }, record.missing)];
  const { status, plan } = record;
  // The flows the plan sets aside cannot pass on this package: listed apart, never run.
  const flows = record.flows.filter(flow => !flow.setAside);
  const setAside = record.flows.filter(flow => flow.setAside);
  const env = status.target.env;
  const active = state.server?.plan;
  const pending = flows.filter(flow => flow.runnable && !flow.result);
  const failed = flows.filter(flow => flow.runnable && flow.result?.status === 'fail');
  const runButton = (mode, list, label, primary) => {
    const question = simulatorBusy()
      ? BUSY_QUESTION
      : `${list.length} test, ${envInfo(env).title.toLocaleLowerCase('tr')} ${status.target.version ?? status.target.id} ile çalışsın mı? Yaklaşık ${Math.max(1, Math.round(list.length * 0.6))} dakika sürer.`;
    return el(
      'button',
      {
        type: 'button',
        class: `btn ${primary ? 'primary' : ''}`,
        title: list.length ? `${list.map(flow => flow.name).join('\n')}` : 'Çalıştırılacak test yok',
        disabled: isRunning() || !list.length,
        onclick: () => start({ action: 'plan-run', plan: status.id, mode }, question),
      },
      icon('play'),
      `${label} · ${list.length}`,
    );
  };

  const head = el(
    'div',
    { class: 'plan-top' },
    back,
    el('span', { class: 'group-space' }),
    record.report ? el('button', { type: 'button', class: 'btn small', title: "Claude'un raporu: neyin değiştiği, riskler, sorular", onclick: () => openPlanReport(record) }, icon('doc'), 'Raporun tamamı') : null,
    plan && status.state === 'ready'
      ? el(
          'button',
          {
            type: 'button',
            class: 'btn small',
            title: active && !active.stale ? 'Bir test planı sürüyor; bitince yeniden taratabilirsin' : 'Sonradan senaryolar yazıldıysa planı güncellemek için; koşular ve sonuçlar silinmez',
            disabled: Boolean(active && !active.stale),
            onclick: () => planAction(status.id, 'rescan', {}, 'Bu iki paket Claude ile yeniden taransın mı? Koşular ve manuel sonuçlar kalır.'),
          },
          icon('search'),
          'Yeniden tarat',
        )
      : null,
  );
  const areaChips = (plan?.areas ?? []).map(item => {
    const area = state.areas.find(entry => entry.key === item.key);
    return el(
      'button',
      { type: 'button', class: 'area-chip', title: `${item.note ?? ''}${item.note ? '\n\n' : ''}Tıkla: alanın testleri ve senaryoları`, onclick: () => area && openArea(item.key) },
      area ? icon(area.icon) : null,
      area?.name ?? item.key,
      item.files ? el('span', { class: 'count' }, item.files) : null,
    );
  });
  const overview = el(
    'section',
    { class: 'package' },
    el(
      'div',
      { class: 'compare' },
      planSide('Önceki paket', status.base, 'Değişiklikler bu paketten bu yana'),
      el('span', { class: 'compare-arrow', 'aria-hidden': 'true' }, '→'),
      planSide('Test edilecek paket', status.target, 'Otomatik senaryolar bunda çalışır'),
      plan ? el('span', { class: `size ${SIZE_CSS[plan.size] ?? 'none'}`, title: plan.sizeReason ?? '' }, plan.size) : null,
      el('span', { class: 'compare-stats', title: formatTime(status.scannedAt ?? status.requestedAt) }, status.scannedAt ? `Claude taradı · ${ago(status.scannedAt)}` : `İstendi · ${ago(status.requestedAt)}`),
    ),
    plan?.summary ? el('p', { class: 'plan-summary' }, inline(plan.summary)) : null,
    areaChips.length ? el('div', { class: 'package-areas' }, el('span', { class: 'package-label' }, 'Etkilenen alanlar'), el('div', { class: 'chips' }, areaChips)) : null,
    plan?.risks?.length ? el('div', { class: 'package-areas' }, el('span', { class: 'package-label' }, 'Riskler'), el('ul', { class: 'plan-list' }, plan.risks.map(risk => el('li', {}, inline(risk))))) : null,
    plan?.fixes?.length
      ? el(
          'div',
          { class: 'package-areas' },
          el('span', { class: 'package-label', title: 'Bu pakette düzeldiği söylenen ya da kodu değişen hatalar: yeniden denenecek' }, 'Düzeldi mi?'),
          el('ul', { class: 'plan-list' }, plan.fixes.map(fix => el('li', {}, el('strong', {}, fix.bug), ' ', inline(fix.check)))),
        )
      : null,
  );
  const parts = [head, overview];
  if (status.state !== 'ready') parts.push(planStatusCard(status));
  if (!plan) return parts;

  const cases = new Map(state.cases.map(item => [item.id, item]));
  const latest = new Map(record.manual.map(entry => [entry.case, entry]));
  const moved = new Set(record.movedCases ?? []);
  // Cases whose version label the package lacks are listed apart and not counted.
  const absent = new Map((record.absentCases ?? []).map(item => [item.id, item.reason]));
  const open = plan.manual.filter(entry => !moved.has(entry.id) && !absent.has(entry.id));
  const { pass, fail, skip, total } = record.summary.manual;
  const autoCol = el(
    'section',
    { class: 'plan-col' },
    el('div', { class: 'plan-col-head' }, el('h3', {}, icon('steps'), 'Otomatik senaryolar', el('span', { class: 'group-count' }, flows.length))),
    el(
      'div',
      { class: 'actions' },
      runButton('pending', pending, 'Koşulmayanları çalıştır', true),
      failed.length ? runButton('failed', failed, 'Kalanları yeniden çalıştır', false) : null,
    ),
    env === 'prod' ? el('p', { class: 'package-warn info' }, icon('radio'), 'Canlı test paketinde yalnızca veri yazmayan testler çalışır.') : null,
    flows.length
      ? flows.map(flow => planFlowRow(flow, record))
      : el('p', { class: 'empty' }, setAside.length ? 'Bu pakette koşabilecek otomatik test yok.' : 'Claude bu plan için otomatik test seçmedi.'),
    setAside.length
      ? el(
          'div',
          { class: 'case-group' },
          el(
            'div',
            {
              class: 'group-head',
              title:
                'Claude bu testleri bu plandan ayırdı: bu pakette olmayan bir ekranı ya da metni arıyorlar, çalışsalar kırmızı çıkarlar.\nPlan onları çalıştırmaz; kapsadıkları adımları manuel senaryolarla dene.',
            },
            icon('minus'),
            'Bu pakette koşamaz',
            el('span', { class: 'group-count' }, setAside.length),
          ),
          setAside.map(flow => planFlowRow(flow, record)),
        )
      : null,
  );
  const manualCol = el(
    'section',
    { class: 'plan-col' },
    el(
      'div',
      { class: 'plan-col-head' },
      el('h3', {}, icon('doc'), 'Manuel senaryolar', el('span', { class: 'group-count' }, total)),
      el('span', { class: 'package-sub', title: 'Bu planda işaretlediğin sonuçlar' }, `${pass} geçti · ${fail} kaldı · ${skip} atlandı · ${total - pass - fail - skip} bekliyor`),
    ),
    queueBox(),
    PRIORITIES.map(level => {
      const list = open.filter(entry => entry.priority === level);
      return list.length
        ? el(
            'div',
            { class: 'case-group' },
            el('div', { class: 'group-head' }, el('span', { class: `prio ${level.toLowerCase()}` }, level), PRIORITY_TIPS[level].split(': ')[1], el('span', { class: 'group-count' }, list.length)),
            list.map(entry => planCaseRow(entry, cases.get(entry.id), latest.get(entry.id), record)),
          )
        : null;
    }),
    open.length ? null : el('p', { class: 'empty' }, 'Bu planda manuel senaryo kalmadı.'),
    absent.size
      ? el(
          'div',
          { class: 'case-group' },
          el(
            'div',
            { class: 'group-head', title: 'Bu senaryoların anlattığı özellik test edilen pakette henüz yok (sürüm etiketi).\nSonuç beklenmez; sayılara girmez.' },
            icon('minus'),
            'Bu pakette yok',
            el('span', { class: 'group-count' }, absent.size),
          ),
          plan.manual.filter(entry => absent.has(entry.id)).map(entry => absentCaseRow(entry, cases.get(entry.id), absent.get(entry.id))),
        )
      : null,
  );
  const runs = el(
    'section',
    { class: 'plan-col' },
    el('div', { class: 'plan-col-head' }, el('h3', {}, icon('history'), 'Koşular', el('span', { class: 'group-count' }, record.runs.length))),
    record.runs.length
      ? [...record.runs].reverse().map(run => {
          const passed = run.results.filter(item => item.status === 'pass').length;
          const local = state.runs.some(item => item.id === run.id);
          return el(
            local ? 'button' : 'div',
            {
              type: local ? 'button' : null,
              class: 'row',
              title: local ? 'Tıkla: koşunun özeti ve testleri' : "Bu koşunun raporu bu Mac'te yok; sonuçları planda duruyor",
              onclick: local ? () => openRun(run.id) : null,
            },
            statusIcon(passed === run.results.length ? 'pass' : 'fail'),
            el(
              'span',
              { class: 'row-main' },
              el('span', { class: 'row-title' }, `${passed}/${run.results.length} geçti`),
              el('span', { class: 'chip' }, run.by === 'claude' ? 'Claude' : 'Panel'),
              run.version ? el('span', { class: 'chip' }, run.version) : null,
              run.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null,
            ),
            el('span', { class: 'row-when', title: formatTime(run.at) }, ago(run.at)),
          );
        })
      : el('p', { class: 'empty' }, 'Bu planda henüz koşu yok.'),
  );
  parts.push(el('div', { class: 'plan-cols' }, autoCol, manualCol), runs);
  return parts;
};

const renderPlan = () => {
  if (!state.planTarget && state.packages.length) [state.planBase, state.planTarget] = planDefaults();
  redraw(
    'plan',
    [state.plans, state.packages, state.planBase, state.planTarget, state.planNotice, state.planId, state.planDetail, state.cases, state.queue, state.flows, state.runs, state.server?.plan, isRunning(), String(state.server?.accounts ?? ''), state.loaded, Math.floor(Date.now() / 60000)],
    () => {
      const box = $('#tab-plan');
      if (state.planId) {
        box.replaceChildren(...planDetailView());
        return;
      }
      const active = state.server?.plan;
      box.replaceChildren(
        ...[
          newPlanCard(),
          active ? planStatusCard(active) : null,
          el(
            'section',
            { class: 'page card plan-history' },
            el('div', { class: 'list-head' }, el('span', { title: `Claude ile yapılan bütün test planları: ${projectPath('plans')}/` }, 'Test planları'), el('span', { class: 'group-count' }, state.plans.length)),
            state.plans.length
              ? state.plans.map(planListRow)
              : el('p', { class: 'empty' }, state.loaded ? 'Henüz test planı yok. İki paket seçip "Claude ile tara"ya bas.' : 'Yükleniyor…'),
          ),
        ].filter(Boolean),
      );
    },
  );
};

// A written case as steps to follow: the preparation, each step with what it
// should show, and its automation with the button that queues it.
// planId: the test plan it was opened from; the window then also takes its result there.
const openTestCase = async (id, back, reason, planId) => {
  let item;
  try {
    item = await api(`/api/test-case?id=${encodeURIComponent(id)}`);
  } catch (error) {
    window.alert(error.message);
    return;
  }
  const field = key => item.fields.find(entry => entry.key === key)?.value ?? null;
  const self = () => openTestCase(id, back, reason, planId);
  const queued = state.queue.some(entry => entry.id === id);
  const lines = more => (more.length ? el('ul', { class: 'case-more' }, more.map(line => el('li', {}, inline(line)))) : null);
  const expected = entry =>
    el(
      'div',
      { class: 'case-expected' },
      icon('check'),
      el('span', {}, entry.key && !/^\d+$/.test(entry.key) ? el('strong', {}, `${entry.key}: `) : null, inline(entry.text), lines(entry.more)),
    );
  const role = field('Rol');
  const prep = field('Ön koşul ve test verisi');
  showDialog(
    [
      back ? el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Geri dön', title: 'Geri dön', onclick: back }, icon('back')) : null,
      el('span', { class: 'd-icon none' }, icon('doc')),
      el('div', {}, el('div', { class: 'd-title' }, el('code', {}, item.id), item.title), el('div', { class: 'd-sub' }, `${item.areaName} · ${item.file}`)),
    ].filter(Boolean),
    [
      el(
        'div',
        { class: 'pills' },
        el('span', { class: `prio ${(item.priority ?? '').toLowerCase()}`, title: PRIORITY_TIPS[item.priority] ?? '' }, item.priority ?? '—'),
        role ? el('span', { class: 'pill', title: 'Senaryonun hangi hesapla yapıldığı' }, icon('user'), role) : null,
        automationBadge(item.automation),
        sinceChip(item.since),
      ),
      reason ? el('p', { class: 'package-plan' }, icon('about'), `Listede çünkü: ${reason}`) : null,
      prep ? el('section', { class: 'section' }, el('h3', {}, icon('clipboard'), 'Hazırlık'), el('p', { class: 'case-text' }, inline(prep))) : null,
      el(
        'section',
        { class: 'section' },
        el('h3', {}, icon('steps'), 'Adımlar ve beklenen'),
        item.steps.length
          ? el(
              'ol',
              { class: 'case-steps' },
              item.steps.map(step => el('li', {}, el('div', { class: 'case-step' }, inline(step.text)), lines(step.more), step.expected.map(expected))),
            )
          : el('p', { class: 'empty' }, 'Adımlar ayrı yazılmamış; aşağıda senaryonun tamamına bak.'),
        item.general.length ? el('div', { class: 'case-general' }, el('span', { class: 'package-label' }, 'Genel beklenen'), item.general.map(expected)) : null,
      ),
      el(
        'section',
        { class: 'section' },
        el('h3', {}, icon('zap'), 'Otomasyon'),
        el('p', { class: 'case-text' }, inline(item.automation.text)),
        item.automation.blockers.length
          ? el(
              'ul',
              { class: 'blockers' },
              item.automation.blockers.map(entry =>
                el('li', {}, el('strong', {}, BLOCKER_LOOK[entry.kind]?.label ?? 'Engel'), `: ${BLOCKER_LOOK[entry.kind]?.tip ?? entry.note ?? ''}`, entry.note && BLOCKER_LOOK[entry.kind] ? ` (${entry.note})` : ''),
              ),
            )
          : null,
        item.automation.writable
          ? el(
              'div',
              { class: 'actions' },
              el(
                'button',
                {
                  type: 'button',
                  class: queued ? 'btn' : 'btn primary',
                  title: queued ? 'Otomasyon sırasında. Tıkla: sıradan çıkar.' : "Sıraya ekle; Test planı'ndaki sıranın komutunu Claude'a yapıştırınca testi Claude yazar",
                  onclick: () => changeQueue(queued ? { remove: id } : { add: id }, self),
                },
                icon(queued ? 'check' : 'plus'),
                queued ? 'Sırada · çıkar' : 'Otomasyona ekle',
              ),
              automateButton([id], 'Claude ile otomatikleştir'),
            )
          : null,
      ),
      planId && state.planDetail?.status.id === planId ? planResultSection(id, planId, self) : null,
      el('details', { class: 'more' }, el('summary', { title: 'Senaryo dosyada yazıldığı gibi: teknik, ilgili risk, gözlenenler' }, icon('doc'), 'Senaryonun tamamı'), renderMarkdown(item.markdown)),
    ],
  );
};

// The tester's result for a manual case in a plan, with a note; a failed case
// gets a line that asks Claude for its bug report.
const planResultSection = (id, planId, reopen) => {
  const record = state.planDetail;
  const latest = record.manual.filter(entry => entry.case === id).at(-1);
  const note = el('textarea', { class: 'case-note', rows: 2, placeholder: 'Not: ne gördün, hangi adımda', 'aria-label': 'Sonuç notu' }, latest?.note ?? '');
  const save = async result => {
    await planAction(planId, 'manual', { case: id, result, note: note.value.trim() || null });
    reopen();
  };
  const bugLine = `${id}, ${planName(record.status)} test planında kaldı (paket ${record.status.target.id}). Not: ${latest?.note ?? '—'}. Hata kaydını yaz.`;
  return el(
    'section',
    { class: 'section' },
    el('h3', {}, icon('clipboard'), 'Bu plandaki sonuç'),
    el('p', { class: 'package-sub' }, latest?.result ? `${RESULT_LOOK[latest.result].label} · ${formatTime(latest.at)}` : 'Henüz sonuç yok.'),
    note,
    el(
      'div',
      { class: 'actions' },
      ...['pass', 'fail', 'skip'].map(result =>
        el('button', { type: 'button', class: `btn ${latest?.result === result ? 'primary' : ''}`, onclick: () => save(result) }, icon(RESULT_LOOK[result].icon), RESULT_LOOK[result].label),
      ),
      latest?.result ? el('button', { type: 'button', class: 'btn small', title: 'Sonucu siler; geçmişte kayıtlı kalır', onclick: () => save(null) }, 'Sonucu kaldır') : null,
    ),
    latest?.result === 'fail'
      ? el(
          'div',
          { class: 'actions' },
          el(
            'button',
            { type: 'button', class: 'btn copy-line', title: `Claude'a yapıştır: bu senaryo için hata kaydını yazar\n\n${bugLine}`, onclick: event => copyLine(event.currentTarget, bugLine, "Hata kaydı için Claude'a ver") },
            icon('clipboard'),
            "Hata kaydı için Claude'a ver",
          ),
        )
      : null,
  );
};

// ── Detail dialog ──────────────────────────────────────────────────────────

const showDialog = (head, body) => {
  $('#detail-title').replaceChildren(...head);
  $('#detail-body').replaceChildren(...body.filter(Boolean));
  const dialog = $('#detail');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
};

const dialogHead = (status, title, chips, sub) => [
  el('span', { class: `d-icon ${status}` }, icon(status)),
  el('div', {}, el('div', { class: 'd-title' }, title, chips), el('div', { class: 'd-sub' }, sub)),
];

const reveal = async (id, name) => {
  try {
    await api('/api/reveal', name ? { id, name } : { id });
  } catch (error) {
    window.alert(error.message);
  }
};

const gallery = images =>
  el(
    'div',
    { class: 'gallery' },
    images.map(image =>
      el(
        'figure',
        {},
        el('a', { href: image.url, target: '_blank', rel: 'noopener' }, el('img', { src: image.url, alt: image.caption, loading: 'lazy' })),
        el('figcaption', {}, image.caption),
      ),
    ),
  );

// A bug report for a failed test, filled in from docs/templates/bug-report.md;
// severity and frequency stay for the tester to choose.
// The device a run used, as its target.txt says ("Android emülatörü
// "MF_QA_Pixel" (Android 16)"); a run from before the run form has none: the
// device in use now.
const deviceLine = target => {
  if (!target?.kind) {
    const sim = state.server?.devices?.iosSim;
    if (!isAndroid()) return `iOS simülatörü "MF QA iPhone 17"${sim?.os ? ` (${sim.os})` : ''}`;
    return onEmulator() ? 'Android emülatörü "MF_QA_Pixel"' : state.server?.device?.name ?? 'Android telefon';
  }
  const ios = target.platform === 'ios';
  const kind = target.kind === 'physical' ? (ios ? 'iPhone' : 'Android telefon') : ios ? 'iOS simülatörü' : 'Android emülatörü';
  return [`${kind}${target.model ? ` "${target.model}"` : ''}${target.os ? ` (${target.os})` : ''}`, target.source === 'installed' ? 'cihazdaki uygulama' : null]
    .filter(Boolean)
    .join(', ');
};

const bugReport = ({ commit, env, report, test, moment, target }) => {
  const expected = test.name.replace(/^Bilinen hata: /, '');
  const steps = test.steps?.length
    ? test.steps.map((step, index) => `${index + 1}. ${step.text}${step.failed ? ' ← test burada kaldı' : ''}`)
    : ['1. '];
  const evidence = [
    moment ? `- Hata anı: \`${decodeURIComponent(moment.url).replace(/^\//, '')}\`` : null,
    report ? `- Maestro raporu: \`${decodeURIComponent(report).replace(/^\//, '')}\`` : null,
  ].filter(Boolean);
  return [
    `# Hata kaydı: ${expected}`,
    '',
    '| | |',
    '|---|---|',
    '| Önem | Engelleyici / Yüksek / Orta / Düşük |',
    '| Öncelik | Bu sürümde / Sonraki sürümde / Uygun bir zamanda |',
    `| Paket | commit \`${commit ?? '<hash>'}\` |`,
    `| Ortam | ${env === 'prod' ? 'Canlı (api)' : 'Test (apiv3)'} |`,
    `| Cihaz | ${deviceLine(target)}; uygulama dili Türkçe |`,
    `| Dil ve hesap | Türkçe; ${test.tags?.includes('signed-in') ? `${roleNames(accountRoles(test)) || 'hasta'} (test ${accountRoles(test).length > 1 ? 'hesapları' : 'hesabı'})` : 'misafir'} |`,
    '| Sıklık | Her seferinde / Bazen / Bir kez görüldü |',
    `| İlgili test | ${test.file ? `\`${projectPath('flows')}/${test.file}\`` : '—'} |`,
    '| Linear | — |',
    '',
    '## Adımlar',
    '',
    ...steps,
    '',
    '## Beklenen',
    '',
    expected,
    '',
    '## Gerçekleşen',
    '',
    test.reason ?? '',
    '',
    '## Kanıt',
    '',
    ...evidence,
    '',
  ].join('\n');
};

const copyReport = async (button, text) => {
  try {
    await navigator.clipboard.writeText(text);
    button.replaceChildren(icon('check'), 'Kopyalandı');
    setTimeout(() => button.replaceChildren(icon('clipboard'), 'Hata kaydını kopyala'), 2000);
  } catch {
    window.prompt('Kopyalanamadı; metni buradan al:', text);
  }
};

// A run's crashes (crashes.json via /api/runs/<id>): what happened, in which
// test and when, the first lines of its log, the full log, and a line to give
// Claude for a closer look.
const crashPrompt = (detail, crash) =>
  `Bu çökmeyi incele: reports/${detail.id}/${crash.file} (${crash.label}; test: ${crash.flow ?? 'koşu sırasında'}; saat ${crash.time || '?'}; paket ${detail.package?.version ?? '?'} ${detail.package?.id ?? ''})`.replace(/ \)$/, ')');
const crashSection = detail =>
  detail.crashes?.length
    ? el(
        'section',
        { class: 'section' },
        el('h3', {}, icon('warn', 'st fail'), 'Çökmeler'),
        el('p', { class: 'section-note' }, 'Test kalmalarından ayrı: uygulamanın kendi çökmeleri, donmaları ve cihazın kopması. Tam kaydı koşunun klasöründe (crashes/); incelemem için satırını kopyalayıp bana verebilirsin.'),
        el(
          'div',
          { class: 'crash-list' },
          detail.crashes.map(crash =>
            el(
              'div',
              { class: 'crash-card' },
              el('div', { class: 'crash-head' }, el('strong', {}, crash.label), el('span', {}, [crash.flow ?? 'koşu sırasında', crash.time].filter(Boolean).join(' · '))),
              el('div', { class: 'crash-title' }, crash.title),
              crash.excerpt?.length ? el('pre', { class: 'crash-log' }, crash.excerpt.join('\n')) : null,
              el(
                'div',
                { class: 'actions small-actions' },
                el('a', { class: 'btn small-btn', href: crash.url, target: '_blank', rel: 'noopener' }, icon('doc'), 'Tam kayıt'),
                el('button', { type: 'button', class: 'btn small-btn', onclick: event => copyReport(event.currentTarget, crashPrompt(detail, crash)) }, icon('clipboard'), 'Claude için kopyala'),
              ),
            ),
          ),
        ),
      )
    : null;

// The iOS simulator's own services that crashed during the run
// (system-crashes.json): not the app, a note so that they are not taken for it.
const systemCrashSection = detail =>
  detail.systemCrashes?.length
    ? el(
        'section',
        { class: 'section' },
        el('h3', {}, icon('about'), 'Simülatörün kendi çökmeleri'),
        el('p', { class: 'section-note' }, "Uygulama çökmesi değil: iOS simülatörünün kendi servisleri koşu sırasında çöküp yeniden başladı, ya da iOS Apple'ın kendi kodunda bir yanlış kullanımı uyarı raporu olarak yazdı (o süreç kapanmadı). Testleri etkilemedikçe yok sayılabilir."),
        el(
          'ul',
          { class: 'legend-list' },
          detail.systemCrashes.map(note =>
            el('li', {}, `${note.process}: ${note.count} kez (${note.first}–${note.last}), ${note.title} · `, el('a', { href: note.url, target: '_blank', rel: 'noopener' }, 'örnek rapor')),
          ),
        ),
      )
    : null;

const openRun = async id => {
  let detail;
  try {
    detail = await api(`/api/runs/${encodeURIComponent(id)}`);
  } catch (error) {
    window.alert(error.message);
    return;
  }
  const knownBug = detail.kind === 'known-bug';
  const languages = detail.kind === 'language-tour';
  const fails = detail.tests.filter(test => test.status === 'fail');
  const passes = detail.tests.filter(test => test.status === 'pass');
  const shots = new Map(detail.groups.map(group => [group.title, group]));
  const duration = detail.result?.match(/, ([0-9hms ]+)$/)?.[1];
  const commit = detail.summary?.match(/commit `([0-9a-f]+)`/)?.[1];
  const shotCount = detail.groups.reduce((sum, group) => sum + group.images.length, 0);
  // A test's detail has a back button that reopens this run.
  const back = () => openRun(id);
  // The tests run again after Maestro lost its driver: their results are the new run's.
  const reran = new Set((detail.reruns ?? []).map(item => item.name));
  const rerunChip = name =>
    reran.has(name)
      ? el('span', { class: 'chip', title: "Maestro'nun test sürücüsü koptuğu için yeni bir oturumda yeniden koşuldu; sonuç o koşudan" }, icon('refresh'), 'yeniden koşuldu')
      : null;

  const head = dialogHead(
    detail.status,
    detail.label,
    [detail.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null, detail.single ? el('span', { class: 'chip' }, 'tek test') : null],
    `${formatTime(detail.when)} · ${shortResult(detail.kind, detail.result)}`,
  );

  const stats = detail.tests.length
    ? el(
        'div',
        { class: 'stats' },
        el('span', { class: `stat ${knownBug ? 'info' : 'pass'}` }, icon(knownBug ? 'info' : 'check'), `${passes.length} ${knownBug ? 'düzelmiş' : 'geçti'}`),
        fails.length ? el('span', { class: `stat ${knownBug ? 'warn' : 'fail'}` }, icon(knownBug ? 'bug' : 'x'), `${fails.length} ${knownBug ? 'hata sürüyor' : 'kaldı'}`) : null,
        duration ? el('span', { class: 'stat' }, icon('clock'), duration) : null,
        commit ? el('span', { class: 'stat', title: 'Test edilen paketin commit\'i' }, icon('package'), el('code', {}, commit)) : null,
        detail.crashes?.length ? el('span', { class: 'stat fail' }, icon('warn'), `${detail.crashes.length} çökme`) : null,
        reran.size ? el('span', { class: 'stat', title: "Maestro'nun test sürücüsü cihazda koptu; kestiği testler yeni bir oturumda bir kez daha koşuldu" }, icon('refresh'), `${reran.size} yeniden koşuldu`) : null,
      )
    : null;

  const actions = el(
    'div',
    { class: 'actions' },
    detail.report ? el('a', { class: 'btn primary', href: detail.report, target: '_blank', rel: 'noopener' }, icon('external'), 'Adım adım rapor') : null,
    el('button', { type: 'button', class: 'btn', onclick: () => reveal(detail.id) }, icon('folder'), 'Klasörü aç'),
    detail.log ? el('a', { class: 'btn', href: detail.log, target: '_blank', rel: 'noopener' }, icon('terminal'), 'Konsol') : null,
  );

  let failSection = null;
  if (fails.length && !languages) {
    failSection = el(
      'section',
      { class: 'section' },
      el('h3', {}, icon(knownBug ? 'bug' : 'fail', `st ${knownBug ? 'warn' : 'fail'}`), knownBug ? 'Hâlâ var olan hatalar' : 'Kalan testler'),
      el(
        'div',
        { class: 'fail-cards' },
        fails.map(test => {
          const images = shots.get(test.name)?.images ?? [];
          const moment = images.find(image => image.caption === 'Hata anı') ?? images.at(-1);
          return el(
            'div',
            { class: `fail-card ${knownBug ? 'warn' : ''}` },
            el(
              'div',
              {},
              el('button', { type: 'button', class: 'fail-name link-btn', onclick: () => openCase(detail.id, test.name, back) }, test.name),
              rerunChip(test.name),
              el('div', { class: 'fail-reason' }, test.reason ?? ''),
              el(
                'div',
                { class: 'actions small-actions' },
                el('button', { type: 'button', class: 'btn small-btn', onclick: () => openCase(detail.id, test.name, back) }, icon('steps'), 'Adımlar ve günlükler'),
                el(
                  'button',
                  {
                    type: 'button',
                    class: 'btn small-btn',
                    onclick: event => copyReport(event.currentTarget, bugReport({ commit, env: detail.env, report: detail.report, test, moment, target: detail.target })),
                  },
                  icon('clipboard'),
                  'Hata kaydını kopyala',
                ),
              ),
            ),
            moment ? el('a', { href: moment.url, target: '_blank', rel: 'noopener', title: 'Hata anı' }, el('img', { src: moment.url, alt: 'Hata anı' })) : null,
          );
        }),
      ),
    );
  }

  let passSection = null;
  if (languages && detail.tests.length) {
    passSection = el(
      'section',
      { class: 'section' },
      el('h3', {}, icon('globe'), 'Diller'),
      el(
        'div',
        { class: 'lang-grid' },
        detail.tests.map(test =>
          el('button', { type: 'button', class: 'lang', title: test.reason ?? '', onclick: () => openCase(detail.id, test.name, back) }, statusIcon(test.status), LANGUAGE_NAMES[test.name] ?? test.name),
        ),
      ),
    );
  } else if (passes.length) {
    passSection = el(
      'section',
      { class: 'section' },
      el('h3', {}, icon(knownBug ? 'info' : 'pass', `st ${knownBug ? 'info' : 'pass'}`), knownBug ? 'Düzelmiş görünenler (regression/ klasörüne taşı)' : 'Geçen testler'),
      el(
        'ul',
        { class: `pass-list ${knownBug ? 'info' : ''}` },
        passes.map(test =>
          el(
            'li',
            {},
            icon(knownBug ? 'info' : 'check'),
            el('button', { type: 'button', class: 'link-btn', onclick: () => openCase(detail.id, test.name, back) }, test.name),
            rerunChip(test.name),
            el('span', { class: 'muted' }, test.duration ?? ''),
          ),
        ),
      ),
    );
  }

  const screenshots = shotCount
    ? el(
        'details',
        { class: 'more', open: languages },
        el('summary', {}, icon('image'), `Ekran görüntüleri (${shotCount})`),
        detail.groups.map(group =>
          el('div', { class: 'shot-group' }, el('h4', {}, LANGUAGE_NAMES[group.title] ? `${LANGUAGE_NAMES[group.title]} (${group.title})` : group.title), gallery(group.images)),
        ),
      )
    : null;

  // Runs without per-test rows (the API check, interrupted runs) show the summary itself.
  const summary = detail.summary
    ? el('details', { class: 'more', open: !detail.tests.length }, el('summary', {}, icon('doc'), 'Tüm özet'), renderMarkdown(detail.summary))
    : el('p', { class: 'empty' }, 'Bu çalıştırmanın özeti yok; yarıda kalmış olabilir.');

  showDialog(head, [stats, actions, crashSection(detail), failSection, passSection, systemCrashSection(detail), screenshots, summary]);
};

const HTTP_WORDS = {
  0: 'bağlantı hatası',
  200: 'başarılı',
  201: 'oluşturuldu',
  204: 'başarılı',
  304: 'değişmedi',
  400: 'hatalı istek',
  401: 'yetkisiz',
  403: 'yasak',
  404: 'bulunamadı',
  409: 'çakışma',
  422: 'geçersiz veri',
  429: 'çok fazla istek',
  500: 'sunucu hatası',
  502: 'sunucuya ulaşılamadı',
  503: 'sunucu hizmet dışı',
  504: 'sunucu zaman aşımı',
};
const httpText = status => (status ? `${status} ${HTTP_WORDS[status] ?? (status >= 500 ? 'sunucu hatası' : status >= 400 ? 'hata' : '')}` : HTTP_WORDS[0]).trim();
const LOG_NAMES = {
  'maestro.log': 'Maestro günlüğü',
  'device-xctest.log': 'XCTest günlüğü',
  'device-simulator.log.gz': 'Simülatör günlüğü (sıkıştırılmış)',
  'device-simulator.log': 'Simülatör günlüğü',
  'device-logcat.txt.gz': 'Android günlüğü, logcat (sıkıştırılmış)',
  'device-logcat.txt': 'Android günlüğü (logcat)',
};
const seconds = ms => (ms >= 1000 ? `${(ms / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} sn` : `${ms} ms`);
const clock = ms => new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const fileSize = bytes => (bytes >= 1048576 ? `${(bytes / 1048576).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

// The steps that ran, up to the failed one, for a bug report.
const reproFromSteps = steps => {
  const ran = steps.filter(step => !step.group && !step.text.startsWith('Ekran görüntüsü') && ['COMPLETED', 'FAILED'].includes(step.status));
  const failedAt = ran.findIndex(step => step.status === 'FAILED');
  return (failedAt >= 0 ? ran.slice(0, failedAt + 1) : ran).map(step => ({ text: step.text, failed: step.status === 'FAILED' }));
};

// One test of a run: its steps with their screenshots, what the app did on
// the network, crash traces and the logs.
const openCase = async (runId, name, back) => {
  let detail;
  try {
    detail = await api(`/api/case?run=${encodeURIComponent(runId)}&name=${encodeURIComponent(name)}`);
  } catch (error) {
    window.alert(error.message);
    return;
  }
  const { run, test, steps, activity, maestroLog, logs } = detail;
  const knownBug = test.tags?.includes('known-bug') || run.kind === 'known-bug';
  let status = 'none';
  if (test.status === 'fail') status = knownBug ? 'warn' : 'fail';
  else if (test.status === 'pass') status = knownBug ? 'info' : 'pass';
  const statusWords = { pass: 'Geçti', fail: 'Kaldı', warn: 'Hata sürüyor', info: 'Düzelmiş görünüyor', none: 'Sonuç yok' };
  const failedStep = steps.find(step => step.status === 'FAILED');
  const moment = failedStep?.image ?? null;
  const totalMs = steps.filter(step => step.depth === 0).reduce((sum, step) => sum + step.ms, 0);
  const failuresAt = new Map();
  for (const failure of activity?.failures ?? []) {
    if (failure.step == null) continue;
    failuresAt.set(failure.step, [...(failuresAt.get(failure.step) ?? []), failure]);
  }

  const head = [
    back ? el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Çalıştırmaya dön', title: 'Çalıştırmaya dön', onclick: back }, icon('back')) : null,
    ...dialogHead(
      status,
      LANGUAGE_NAMES[test.name] ? `${LANGUAGE_NAMES[test.name]} (${test.name})` : test.name,
      [run.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null, targetChip(run.target)].filter(Boolean),
      `${run.label} · ${formatTime(run.when)}`,
    ),
  ].filter(Boolean);

  const stats = el(
    'div',
    { class: 'stats' },
    el('span', { class: `stat ${status}` }, icon(status), statusWords[status]),
    totalMs ? el('span', { class: 'stat', title: 'Testin toplam süresi' }, icon('clock'), seconds(totalMs)) : null,
    el('span', { class: 'stat' }, icon('steps'), `${steps.filter(step => !step.group).length} adım`),
    activity
      ? el('span', { class: `stat ${activity.failures.length ? 'warn' : ''}`, title: 'Uygulamanın ağ istekleri' }, icon('globe'), `${activity.total} istek${activity.failures.length ? ` · ${activity.failures.length} hata` : ''}`)
      : null,
    activity?.crashes.length ? el('span', { class: 'stat fail' }, icon('fail'), 'Çökme izi var') : null,
  );

  const actions = el(
    'div',
    { class: 'actions' },
    test.status === 'fail'
      ? el(
          'button',
          {
            type: 'button',
            class: 'btn primary',
            onclick: event => copyReport(event.currentTarget, bugReport({ commit: run.commit, env: run.env, report: run.report, test: { ...test, steps: reproFromSteps(steps) }, moment, target: run.target })),
          },
          icon('clipboard'),
          'Hata kaydını kopyala',
        )
      : null,
    el('button', { type: 'button', class: 'btn', onclick: () => reveal(run.id, test.name) }, icon('folder'), 'Klasörü aç'),
    run.report ? el('a', { class: 'btn', href: run.report, target: '_blank', rel: 'noopener' }, icon('external'), 'Maestro raporu') : null,
  );

  const failure = test.status === 'fail'
    ? el(
        'section',
        { class: `fail-card ${knownBug ? 'warn' : ''}` },
        el('div', {}, el('div', { class: 'fail-name' }, failedStep ? `Kaldığı adım: ${failedStep.text}` : 'Test kaldı'), el('div', { class: 'fail-reason' }, test.reason ?? '')),
        moment ? el('a', { href: moment.url, target: '_blank', rel: 'noopener', title: 'Hata anı' }, el('img', { src: moment.url, alt: 'Hata anı' })) : null,
      )
    : null;

  const crashes = activity?.crashes.length
    ? el(
        'section',
        { class: 'crash' },
        el('h3', {}, icon('fail'), 'Uygulama çöktü ya da ölümcül hata verdi'),
        el('ul', { class: 'net-list' }, activity.crashes.map(crash => el('li', {}, el('code', {}, crash.time ? clock(crash.time) : '—'), crash.text))),
      )
    : null;

  const stepList = el(
    'section',
    { class: 'section' },
    el('h3', {}, icon('steps'), 'Adımlar'),
    el(
      'ol',
      { class: 'steps' },
      steps.map((step, index) => {
        let kind = 'done';
        let mark = icon('check', 'step-icon');
        if (step.group) {
          kind = 'group';
          mark = icon('chevron', 'step-icon');
        } else if (step.status === 'FAILED') {
          kind = 'failed';
          mark = icon('x', 'step-icon');
        } else if (step.status === 'WARNED') {
          kind = 'skipped';
          mark = icon('none', 'step-icon');
        }
        return el(
          'li',
          { class: `step ${kind}`, 'data-depth': String(Math.min(step.depth, 4)) },
          mark,
          el(
            'span',
            { class: 'step-text' },
            step.text,
            step.status === 'WARNED' ? el('span', { class: 'muted' }, ' · isteğe bağlı, gerekmedi') : null,
            (failuresAt.get(index) ?? []).map(item =>
              el('span', { class: 'http', title: [clock(item.time), seconds(item.ms), item.url].filter(Boolean).join(' · ') }, httpText(item.status)),
            ),
          ),
          el('span', { class: 'step-time' }, step.ms && !step.group ? seconds(step.ms) : ''),
          step.image
            ? el('a', { class: 'step-shot', href: step.image.url, target: '_blank', rel: 'noopener', title: step.image.caption }, el('img', { src: step.image.url, alt: step.image.caption, loading: 'lazy' }))
            : null,
        );
      }),
    ),
  );

  // Android's logcat has no network calls from a release build (network: false).
  const network = activity && activity.network === false
    ? el('p', { class: 'note' }, icon('about'), "Ağ istekleri Android'de günlükte yok; çökme izleri logcat'ten okunur.")
    : activity
    ? el(
        'details',
        { class: 'more', open: activity.failures.length > 0 },
        el('summary', {}, icon('globe'), `Ağ istekleri (${activity.total})`),
        el(
          'div',
          { class: 'pills' },
          Object.entries(activity.statuses)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([code, count]) => el('span', { class: `pill ${Number(code) === 0 || Number(code) >= 400 ? 'warn' : 'pass'}` }, `${count} × ${httpText(Number(code))}`)),
        ),
        activity.failures.length
          ? el(
              'ul',
              { class: 'net-list' },
              activity.failures.map(item =>
                el(
                  'li',
                  {},
                  el('code', {}, item.time ? clock(item.time) : '—'),
                  el('span', { class: 'http' }, httpText(item.status)),
                  el('span', { class: 'muted' }, seconds(item.ms)),
                  item.step != null ? el('span', {}, `adım: ${steps[item.step]?.text ?? ''}`) : null,
                  item.url ? el('code', { class: 'url', title: item.url }, item.url.replace(/^https?:\/\//, '')) : null,
                ),
              ),
            )
          : null,
        el('p', { class: 'note' }, icon('about'), 'iOS istek adreslerini günlükte gizler; saat ve adım, isteğin hangi ekranda yapıldığını gösterir.'),
      )
    : null;

  const maestro = maestroLog.length
    ? el(
        'details',
        { class: 'more' },
        el('summary', {}, icon('terminal'), 'Maestro kaydı'),
        el('pre', { class: 'log' }, maestroLog.map(line => el('span', { class: `log-line ${line.level === 'WARN' ? 'warn' : line.level === 'ERROR' ? 'fail' : ''}` }, `${line.time}  ${line.text}\n`))),
      )
    : null;

  const rawLogs = logs.length
    ? el(
        'details',
        { class: 'more' },
        el('summary', {}, icon('doc'), 'Ham günlükler'),
        el(
          'div',
          { class: 'actions' },
          logs.map(log => el('a', { class: 'btn', href: log.url, target: '_blank', rel: 'noopener', download: log.name.endsWith('.gz') ? log.name : null }, icon('doc'), `${LOG_NAMES[log.name] ?? log.name} · ${fileSize(log.size)}`)),
        ),
      )
    : null;

  showDialog(head, [stats, actions, failure, crashes, stepList, network, maestro, rawLogs]);
};

const openArea = key => {
  const area = state.areas.find(item => item.key === key);
  if (!area) return;
  const flows = state.flows.filter(flow => flow.folder === key);
  const back = () => openArea(key);
  const runnable = areaRunCount(area);
  const status = flows.length ? areaStatus(flows) : 'none';
  const levels = Object.entries(TAG_NAMES)
    .map(([tag, name]) => [name, flows.filter(flow => flow.tags.includes(tag)).length])
    .filter(([, count]) => count);
  showDialog(
    [
      el('span', { class: `d-icon ${status}` }, icon(area.icon)),
      el('div', {}, el('div', { class: 'd-title' }, area.name), el('div', { class: 'd-sub' }, `${flows.length} otomatik test · ${area.manual} manuel senaryo`)),
    ],
    [
      levels.length ? el('div', { class: 'pills' }, levels.map(([name, count]) => el('span', { class: 'pill' }, `${name} ${count}`))) : null,
      el(
        'div',
        { class: 'actions' },
        runnable
          ? el(
              'button',
              { type: 'button', class: 'btn primary', title: 'Cihazı, paketi ve ortamı formda seç', disabled: isRunning(), onclick: () => openRunForm({ kind: 'area', area }) },
              icon('play'),
              `${runnable} testi çalıştır`,
            )
          : null,
        area.manual ? el('button', { type: 'button', class: 'btn', onclick: () => openCases(key, back) }, icon('doc'), `Manuel senaryolar (${area.manual})`) : null,
      ),
      flows.length
        ? el('section', { class: 'section' }, el('h3', {}, icon('steps'), 'Otomatik testler'), el('div', {}, flows.map(flow => testRow(flow, back))))
        : el('p', { class: 'empty' }, 'Bu alanın otomatik testi yok; şimdilik manuel senaryolarla test ediliyor.'),
    ],
  );
};

const openCases = async (key, back) => {
  let detail;
  try {
    detail = await api(`/api/cases?area=${encodeURIComponent(key)}`);
  } catch (error) {
    window.alert(error.message);
    return;
  }
  const self = () => openCases(key, back);
  showDialog(
    [
      back ? el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Alana dön', title: 'Alana dön', onclick: back }, icon('back')) : null,
      el('span', { class: 'd-icon none' }, icon('doc')),
      el('div', {}, el('div', { class: 'd-title' }, `Manuel senaryolar: ${detail.name}`), el('div', { class: 'd-sub' }, `${detail.cases.length} senaryo · ${detail.file}`)),
    ].filter(Boolean),
    [
      el('div', {}, detail.cases.map(item => caseRow(item, () => openTestCase(item.id, self), self))),
      el(
        'details',
        { class: 'more' },
        el('summary', { title: 'Dosyanın ortak ön koşulları, tabloları ve bütün senaryolar yazıldığı gibi' }, icon('doc'), 'Dosyanın tamamı'),
        renderMarkdown(detail.markdown),
      ),
    ],
  );
};

const openNightly = async id => {
  let detail;
  try {
    detail = await api(`/api/nightly/${encodeURIComponent(id)}`);
  } catch (error) {
    window.alert(error.message);
    return;
  }
  const night = state.nightly.find(item => item.id === id);
  const parts = nightlyParts(night?.headline);
  const status = !parts.length ? 'none' : parts.some(part => part.status === 'fail') ? 'fail' : 'pass';
  // The night's group runs, each opening its own report with its screenshots.
  const runs = (night?.runs ?? []).map(runId => state.runs.find(run => run.id === runId)).filter(Boolean);
  showDialog(dialogHead(status, 'Gece turu', null, night ? formatTime(night.when) : id), [
    parts.length ? nightlyPills(night.headline) : null,
    runs.length ? el('section', { class: 'section' }, el('h3', {}, icon('history'), 'Grup koşuları'), el('div', {}, runs.map(historyRow))) : null,
    el(
      'details',
      { class: 'more' },
      el('summary', { title: 'Turun tam özeti: hangi paketler test edildi, her grubun sonucu' }, icon('doc'), 'Tüm özet'),
      renderMarkdown(detail.summary),
    ),
  ]);
};

// ── Refreshing ─────────────────────────────────────────────────────────────

const renderAll = () => {
  renderTop();
  renderLive();
  renderAutomation();
  renderTiles();
  renderPackages();
  renderAccounts();
  renderGuide();
  renderPlan();
  renderHistory();
  renderAreas();
};

const loadLists = async () => {
  try {
    const [flows, runs, nightly, packages, cases, accounts] = await Promise.all([
      api('/api/flows'),
      api('/api/runs?limit=100'),
      api('/api/nightly'),
      api('/api/packages'),
      api('/api/test-cases'),
      api('/api/accounts').catch(() => ({})),
    ]);
    state.accountsMeta = { file: accounts.file, error: accounts.error };
    if (!state.doc) loadDoc(GUIDE_PATH);
    state.flows = flows.flows;
    state.areas = flows.areas;
    state.external = flows.external ?? null;
    state.runs = runs.runs;
    state.nightly = nightly.runs;
    state.packages = packages.packages;
    state.cases = cases.cases;
    state.queue = cases.queue;
    state.loaded = true;
  } catch {
    return;
  }
  renderAll();
  await loadPlans();
};

let timer = null;
const refreshState = async () => {
  clearTimeout(timer);
  try {
    state.server = await api('/api/state');
    $('#offline').hidden = true;
  } catch {
    $('#offline').hidden = false;
  }
  // The dashboard's page changed on disk (an update): load the new one, but
  // not while a window is open, which a reload would close; then after it.
  const assets = state.server?.assets;
  if (assets && state.assets && assets !== state.assets && !$('#detail').open) {
    location.reload();
    return;
  }
  state.assets ??= assets;
  const projectId = state.server?.project?.id;
  if (projectId && state.projectId && projectId !== state.projectId && !$('#detail').open) {
    location.reload();
    return;
  }
  state.projectId ??= projectId;
  const active = isRunning();
  if (state.wasActive && !active) await loadLists();
  state.wasActive = active;
  // Claude writes each step of a scan; the plan page follows it.
  const plan = state.server?.plan;
  const watch = JSON.stringify([plan?.id, plan?.state, plan?.updatedAt]);
  if (state.planWatch !== undefined && watch !== state.planWatch) loadPlans();
  state.planWatch = watch;
  // Each case Claude finishes changes the cases, the flows and the queue.
  const automation = state.server?.automation;
  const automationWatch = JSON.stringify([automation?.startedAt, automation?.done, automation?.endedAt]);
  if (state.automationWatch !== undefined && automationWatch !== state.automationWatch) await loadLists();
  state.automationWatch = automationWatch;
  // A Play build copied from the phone or downloaded joins the library when the work ends.
  const store = state.server?.store;
  const storeBusy = Boolean(store?.phoneCopy?.running || store?.play?.downloading);
  if (state.storeBusy && !storeBusy) {
    try {
      state.packages = (await api('/api/packages')).packages;
    } catch {}
  }
  state.storeBusy = storeBusy;
  renderAll();
  // An open run form follows the devices and the library (openRunForm).
  const form = state.runForm;
  if (form?.holder.isConnected && $('#detail').open && runFormKey() !== form.key) {
    form.key = runFormKey();
    form.draw();
  }
  timer = setTimeout(refreshState, active || storeBusy || automation?.active ? 2000 : 8000);
};

// ── Wiring ─────────────────────────────────────────────────────────────────

for (const holder of document.querySelectorAll('[data-icon]')) holder.append(icon(holder.dataset.icon));
$('#flow-filter').addEventListener('input', event => {
  state.filter = event.target.value;
  renderAreas();
});
$('#detail-close').addEventListener('click', () => $('#detail').close());
// Claude may have automated cases or built packages while the page was in the background.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) loadLists();
});
$('#detail').addEventListener('close', hideTip);
$('#detail').addEventListener('click', event => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

const linkedPlan = new URLSearchParams(window.location.search).get('plan');
if (/^[0-9a-f]{8}-[0-9a-f]{8}$/.test(linkedPlan ?? '')) {
  state.tab = 'plan';
  state.planId = linkedPlan;
}
renderTabs();
refreshState().then(loadLists);
