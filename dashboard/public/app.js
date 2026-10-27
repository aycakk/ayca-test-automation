// MediFinder test dashboard, page side. Everything comes from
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
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
};

// The test groups shown as tiles. kind/env find their latest report.
const SUITES = [
  { key: 'smoke', kind: 'smoke', env: 'test', title: 'Smoke', icon: 'zap', minutes: 3, tip: 'Paket test edilmeye değer mi? Temel ekranlar.' },
  { key: 'regression', kind: 'regression', env: 'test', title: 'Regresyon', icon: 'shield', minutes: 9, tip: 'Riskli alanlar: arama, profil, giriş, bağlantılar, topluluk.' },
  { key: 'known-bug', kind: 'known-bug', env: 'test', title: 'Bilinen hatalar', icon: 'bug', minutes: 2, tip: 'Açık hatalar hâlâ var mı? Bu testlerin kalması beklenir.' },
  { key: 'prod', kind: 'prod-safe', env: 'prod', title: 'Canlı okuma', icon: 'radio', minutes: 3, prod: true, tip: 'Veri yazmayan testler, canlı sunucuda.' },
  { key: 'language-tour', kind: 'language-tour', env: 'test', title: 'Dil turu', icon: 'globe', minutes: 6, tip: '16 dilde karşılama ve ana sayfa.' },
  { key: 'api-readiness', kind: 'api-readiness', env: null, title: 'Sunucu', icon: 'server', minutes: 2, tip: 'Uygulamanın çağırdığı API uçları test ve canlı sunucuda var mı?' },
  { key: 'signed-in', kind: 'signed-in', env: 'test', title: 'Girişli', icon: 'user', minutes: 2, needsAccount: true, tip: 'Test hesabıyla giriş yapan testler.' },
  { key: 'nightly', kind: 'nightly', env: null, title: 'Hepsi', icon: 'layers', minutes: 30, confirm: true, tip: 'Gece turunun aynısı: yeni kod, gerekirse derleme, bütün gruplar.' },
];
// The pages in the sidebar; each shows the element #tab-<key>.
const TABS = [
  { key: 'overview', title: 'Genel bakış', icon: 'activity' },
  { key: 'areas', title: 'Alanlar', icon: 'grid' },
  { key: 'tests', title: 'Testler', icon: 'list' },
  { key: 'history', title: 'Geçmiş', icon: 'history' },
  { key: 'nightly', title: 'Gece turu', icon: 'moon' },
];
// How a test's tags read in the area view.
const TAG_NAMES = {
  smoke: 'Smoke',
  regression: 'Regresyon',
  'known-bug': 'Bilinen hata',
  'signed-in': 'Girişli',
  'prod-safe': 'Canlıda da',
  deeplink: 'Bağlantı',
  'as-patient': 'Hasta hesabı',
  'as-practitioner': 'Hekim hesabı',
  'as-provider-admin': 'Kurum yöneticisi hesabı',
  'as-provider-member': 'Kurum üyesi hesabı',
};
// The roles of the test accounts (scripts/accounts.sh), as a signed-in flow names them in its as-<role> tag.
const ROLE_NAMES = { patient: 'hasta', practitioner: 'hekim', 'provider-admin': 'kurum yöneticisi', 'provider-member': 'kurum üyesi' };
// Nightly summary lines name their groups like this.
const NIGHTLY_KINDS = { Smoke: 'smoke', Regresyon: 'regression', 'Bilinen hatalar': 'known-bug', Girişli: 'signed-in', 'Dil turu': 'language-tour', Canlı: 'prod-safe', API: 'api-readiness' };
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
  filter: '',
  openGroups: new Set(),
  logOpen: false,
  dismissed: storage.get('dismissedRun'),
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
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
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
};

const api = async (path, body) => {
  const options = body === undefined
    ? {}
    : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-MF-Panel': '1' }, body: JSON.stringify(body) };
  const response = await fetch(path, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`);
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
      return { label, kind, result, status: statusOf(kind, result) };
    });

const testStatus = flow => {
  if (!flow.last) return 'none';
  // A known-bug test failing means the bug is still there, as expected.
  if (flow.tags.includes('known-bug')) return flow.last.status === 'fail' ? 'warn' : 'info';
  return flow.last.status;
};

const isRunning = () => Boolean(state.server?.run?.active);
const hasAccount = () => Boolean(state.server?.accounts?.length);
const accountRoles = flow => flow.tags?.filter(tag => tag.startsWith('as-')).map(tag => tag.slice(3)) ?? [];
const roleNames = roles => roles.map(role => ROLE_NAMES[role] ?? role).join(' ve ');
// Whether a flow can run: guest flows always, signed-in ones once the accounts of all their roles are saved.
const missingRoles = flow => {
  if (!flow.tags.includes('signed-in')) return [];
  const roles = accountRoles(flow);
  if (!roles.length) return hasAccount() ? [] : ['patient'];
  return roles.filter(role => !state.server?.accounts?.includes(role));
};
const accountReady = flow => missingRoles(flow).length === 0;
const accountHint = flow =>
  `Önce ${roleNames(missingRoles(flow))} test hesabı gerekir: Terminal'de ${missingRoles(flow).map(role => `scripts/accounts.sh set ${role}`).join(', ')}`;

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

const inline = text => {
  const out = [];
  const pattern = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((https?:[^)\s]+)\)/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    if (match[1] !== undefined) out.push(el('strong', {}, inline(match[1])));
    else if (match[2] !== undefined) out.push(el('code', {}, match[2]));
    else out.push(el('a', { href: match[4], target: '_blank', rel: 'noopener' }, match[3]));
    last = pattern.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
};

const markdownTable = rows => {
  const cells = row => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
  const isSeparator = row => /^\|[\s|:-]+\|$/.test(row.trim());
  const head = cells(rows[0]);
  const table = el('table');
  if (head.some(Boolean)) table.append(el('thead', {}, el('tr', {}, head.map(cell => el('th', {}, inline(cell))))));
  const body = rows.slice(1).filter(row => !isSeparator(row));
  table.append(el('tbody', {}, body.map(row => el('tr', {}, cells(row).map(cell => el('td', {}, inline(cell)))))));
  return el('div', { class: 'table-wrap' }, table);
};

const renderMarkdown = markdown => {
  const root = el('div', { class: 'md' });
  const lines = markdown.replace(/\r/g, '').split('\n');
  const structural = /^(#{1,6}\s|\||\s*[-*] |\s*\d+\. )/;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      root.append(el(`h${Math.min(heading[1].length + 2, 6)}`, {}, inline(heading[2])));
      i++;
    } else if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      root.append(markdownTable(rows));
    } else if (/^\s*([-*]|\d+\.) /.test(line)) {
      const list = el(/^\s*\d+\. /.test(line) ? 'ol' : 'ul');
      while (i < lines.length && /^\s*([-*]|\d+\.) /.test(lines[i])) {
        list.append(el('li', {}, inline(lines[i++].replace(/^\s*([-*]|\d+\.) /, ''))));
      }
      root.append(list);
    } else {
      const paragraph = [];
      while (i < lines.length && lines[i].trim() && !structural.test(lines[i])) paragraph.push(lines[i++]);
      root.append(el('p', {}, inline(paragraph.join(' '))));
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

const startSuite = suite => {
  let question = suite.confirm ? `${suite.title} yaklaşık ${suite.minutes} dakika sürer. Başlatılsın mı?` : null;
  if (simulatorBusy()) question = BUSY_QUESTION;
  start({ action: suite.key }, question);
};

const simulatorBusy = () => Boolean(state.server?.busy.simulator || state.server?.busy.nightly || state.server?.busy.build);
const BUSY_QUESTION = 'Simülatör şu an başka bir çalıştırmada (gece turu ya da Terminal). Sıraya girip o bitince başlasın mı?';

// The flows an area run includes: known bugs never, signed-in ones only with an account.
const runnableIn = (area, env) =>
  state.flows.filter(
    flow =>
      flow.folder === area.key &&
      (env === 'prod'
        ? flow.tags.includes('prod-safe')
        : !flow.tags.includes('known-bug') && accountReady(flow)),
  );

const startArea = (area, env) => {
  const count = runnableIn(area, env).length;
  const question = simulatorBusy() ? BUSY_QUESTION : env === 'prod' ? `${area.name}: ${count} test canlı sunucuda (yalnızca veri yazmayanlar) çalışsın mı?` : null;
  start({ action: 'area', area: area.key, env }, question);
};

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

const renderTop = () => {
  const server = state.server;
  if (!server) return;
  const test = server.builds.test;
  const busy = server.busy.simulator || server.busy.nightly || server.busy.build;
  redraw('top', [isRunning(), busy, test?.commit], () => {
    const simulator = isRunning()
      ? el('span', { class: 'top-chip running' }, icon('spinner', 'spin'), 'Test çalışıyor')
      : busy
        ? el('span', { class: 'top-chip busy', title: 'Gece turu ya da Terminal\'den başlatılan bir çalıştırma sürüyor' }, icon('phone'), 'Simülatör meşgul')
        : el('span', { class: 'top-chip' }, el('span', { class: 'dot' }), 'Hazır');
    const build = test
      ? el('span', { class: 'top-chip', title: `Test paketi, kod tarihi ${formatTime(test.commitDate)}` }, icon('package'), el('code', {}, test.commit))
      : null;
    $('#top-chips').replaceChildren(...[simulator, build].filter(Boolean));
  });
};

// ── Live run ──────────────────────────────────────────────────────────────

const renderLive = () => {
  const box = $('#live');
  const run = state.server?.run;
  const stale = run && !run.active && Date.now() - run.finishedAt > 60 * 60 * 1000;
  if (!run || stale || state.dismissed === run.id) {
    box.hidden = true;
    document.title = 'MediFinder Test Paneli';
    return;
  }
  box.hidden = false;
  const done = run.passed + run.failed;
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
    run.passed ? el('span', { class: 'count pass', title: 'Geçen' }, icon('check'), run.passed) : null,
    run.failed ? el('span', { class: 'count fail', title: 'Kalan' }, icon('x'), run.failed) : null,
    run.total ? el('span', { class: 'count', title: 'Biten / toplam' }, `${done}/${run.total}`) : null,
    run.languages ? el('span', { class: 'count', title: 'Biten dil' }, icon('globe'), run.languages) : null,
  );

  const actions = el(
    'div',
    { class: 'live-actions' },
    run.active ? el('button', { type: 'button', class: 'btn danger', onclick: stop }, icon('stop'), 'Durdur') : null,
    !run.active && run.reportId ? el('button', { type: 'button', class: 'btn primary', onclick: () => openRun(run.reportId) }, 'Sonucu gör') : null,
    !run.active && run.nightlyId ? el('button', { type: 'button', class: 'btn primary', onclick: () => openNightly(run.nightlyId) }, 'Özeti gör') : null,
    !run.active
      ? el(
          'button',
          {
            type: 'button',
            class: 'icon-btn',
            'aria-label': 'Kapat',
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
    el('summary', {}, icon('terminal'), 'Konsol'),
    el('pre', {}, run.log.join('\n') || '…'),
  );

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
      consoleBox,
    ].filter(Boolean),
  );
  document.title = run.active ? `▶ ${run.label}${run.total ? ` ${done}/${run.total}` : ''} · Test Paneli` : 'MediFinder Test Paneli';
};

// ── Tiles ─────────────────────────────────────────────────────────────────

const renderTiles = () => {
  const runningKey = isRunning() ? state.server.run.key : null;
  const latest = SUITES.map(latestFor);
  redraw('tiles', [latest, runningKey, hasAccount(), Boolean(state.server), Math.floor(Date.now() / 60000)], () => {
    $('#tiles').replaceChildren(
      ...SUITES.map((suite, index) => {
        const last = latest[index];
        const noAccount = suite.needsAccount && !hasAccount();
        const running = runningKey === suite.key;
        const status = running ? 'running' : noAccount ? 'none' : last?.status ?? 'none';
        let statusText = 'henüz yok';
        if (running) statusText = 'çalışıyor';
        else if (noAccount) statusText = 'hesap yok';
        else if (last) statusText = last.short;
        return el(
          'article',
          { class: `tile ${status} ${running ? 'running' : ''} ${suite.prod ? 'prod' : ''}`, title: suite.tip },
          el(
            'button',
            {
              type: 'button',
              class: 'tile-main',
              disabled: !last,
              onclick: () => (last.nightly ? openNightly(last.id) : openRun(last.id)),
            },
            el('span', { class: 'tile-icon' }, icon(suite.icon)),
            el('span', { class: 'tile-title' }, suite.title, suite.prod ? el('span', { class: 'chip prod' }, 'CANLI') : null),
            el('span', { class: 'tile-status' }, statusIcon(status), statusText),
            el('span', { class: 'tile-when' }, running ? 'şu an' : noAccount ? 'önce test hesabı gerekir' : last ? ago(last.when) : `yaklaşık ${suite.minutes} dk`),
          ),
          el(
            'button',
            {
              type: 'button',
              class: 'play',
              'aria-label': `${suite.title} çalıştır`,
              title: noAccount ? 'Önce bir test hesabı gerekir: Terminal\'de scripts/accounts.sh set patient (hekim için practitioner)' : `Çalıştır · yaklaşık ${suite.minutes} dk`,
              disabled: !state.server || isRunning() || noAccount,
              onclick: () => startSuite(suite),
            },
            icon('play'),
          ),
        );
      }),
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
          onclick: () => {
            state.tab = tab.key;
            storage.set('tab', tab.key);
            renderTabs();
            window.scrollTo({ top: 0 });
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

const renderHistory = () => {
  redraw('history', [state.runs, state.historyLimit, state.loaded, Math.floor(Date.now() / 60000)], () => {
    const box = $('#tab-history');
    if (!state.runs.length) {
      box.replaceChildren(el('p', { class: 'empty' }, state.loaded ? 'Henüz sonuç yok.' : 'Yükleniyor…'));
      return;
    }
    const rows = state.runs.slice(0, state.historyLimit).map(run =>
      el(
        'button',
        { type: 'button', class: 'row', onclick: () => openRun(run.id) },
        statusIcon(run.status),
        el(
          'span',
          { class: 'row-main' },
          el('span', { class: 'row-title' }, run.label),
          run.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null,
          run.single ? el('span', { class: 'chip' }, 'tek test') : null,
        ),
        el('span', { class: 'row-result' }, shortResult(run.kind, run.result)),
        el('span', { class: 'row-when', title: formatTime(run.when) }, ago(run.when)),
      ),
    );
    const more = state.runs.length > state.historyLimit
      ? el('button', { type: 'button', class: 'btn more-btn', onclick: () => { state.historyLimit += 20; renderHistory(); } }, 'Daha fazla')
      : null;
    box.replaceChildren(...rows, ...(more ? [more] : []));
  });
};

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
    flow.tags.includes('known-bug') ? el('span', { class: 'mini', title: 'Bilinen hata: düzelene kadar kalması beklenir' }, icon('bug')) : null,
    needsAccount
      ? el('span', { class: 'mini', title: `${accountRoles(flow).length > 1 ? 'Test hesaplarıyla' : 'Test hesabıyla'} çalışır (${roleNames(accountRoles(flow)) || 'hasta'})` }, icon('user'))
      : null,
    prodSafe
      ? el(
          'button',
          {
            type: 'button',
            class: 'icon-btn prod',
            title: 'Canlıda çalıştır (veri yazmaz)',
            'aria-label': `${flow.name}: canlıda çalıştır`,
            disabled: isRunning(),
            onclick: () => start({ action: 'flow', env: 'prod', file: flow.file }),
          },
          icon('radio'),
        )
      : null,
    el(
      'button',
      {
        type: 'button',
        class: 'icon-btn go',
        title: accountReady(flow) ? 'Çalıştır (test ortamı)' : accountHint(flow),
        'aria-label': `${flow.name}: çalıştır`,
        disabled: isRunning() || !accountReady(flow),
        onclick: () => start({ action: 'flow', env: 'test', file: flow.file }),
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

const renderFlows = () => {
  redraw('flows', [state.flows, state.areas, state.filter, isRunning(), String(state.server?.accounts ?? ''), state.loaded], () => {
    const box = $('#flows');
    const query = state.filter.toLocaleLowerCase('tr');
    const shown = state.flows.filter(flow => !query || `${flow.name} ${flow.file}`.toLocaleLowerCase('tr').includes(query));
    const areas = state.areas.filter(area => shown.some(flow => flow.folder === area.key));
    if (!areas.length) {
      box.replaceChildren(el('p', { class: 'empty' }, state.loaded ? 'Aramaya uyan test yok.' : 'Yükleniyor…'));
      return;
    }
    box.replaceChildren(
      ...areas.map(area => {
        const flows = shown.filter(flow => flow.folder === area.key);
        const failing = flows.filter(flow => testStatus(flow) === 'fail').length;
        const runnable = runnableIn(area, 'test').length;
        return el(
          'details',
          {
            class: 'group',
            open: Boolean(query) || state.openGroups.has(area.key),
            ontoggle: event => {
              if (query) return;
              if (event.currentTarget.open) state.openGroups.add(area.key);
              else state.openGroups.delete(area.key);
            },
          },
          el(
            'summary',
            {},
            icon('chevron', 'chev'),
            el('span', { class: 'group-icon' }, icon(area.icon)),
            area.name,
            el('span', { class: 'group-count' }, flows.length),
            failing ? el('span', { class: 'group-fail', title: 'Son çalıştırmada kalan test' }, icon('x'), failing) : null,
            el('span', { class: 'group-space' }),
            runnable
              ? el(
                  'button',
                  {
                    type: 'button',
                    class: 'icon-btn go',
                    title: `${area.name}: ${runnable} testi çalıştır`,
                    'aria-label': `${area.name} testlerini çalıştır`,
                    disabled: isRunning(),
                    onclick: event => {
                      event.preventDefault();
                      event.stopPropagation();
                      startArea(area, 'test');
                    },
                  },
                  icon('play'),
                )
              : null,
          ),
          flows.map(flow => testRow(flow)),
        );
      }),
    );
  });
};

// One card per area: the latest result of each of its tests as a dot, how
// many automated tests and written manual cases it has, and a run button.
const renderAreas = () => {
  redraw('areas', [state.flows, state.areas, isRunning(), String(state.server?.accounts ?? ''), state.loaded, state.server?.run?.key], () => {
    const box = $('#tab-areas');
    if (!state.areas.length) {
      box.replaceChildren(el('p', { class: 'empty' }, state.loaded ? 'Alan yok.' : 'Yükleniyor…'));
      return;
    }
    const cards = state.areas.map(area => {
      const flows = state.flows.filter(flow => flow.folder === area.key);
      const runnable = runnableIn(area, 'test').length;
      const status = areaStatus(flows);
      return el(
        'article',
        { class: `tile area ${flows.length ? status : 'empty-area'}` },
        el(
          'button',
          { type: 'button', class: 'tile-main', onclick: () => openArea(area.key) },
          el('span', { class: 'tile-icon' }, icon(area.icon)),
          el('span', { class: 'tile-title' }, area.name),
          flows.length
            ? el(
                'span',
                { class: 'dots' },
                flows.map(flow => el('span', { class: `dot-test ${testStatus(flow)}`, title: `${flow.name}: ${STATUS_WORDS[testStatus(flow)]}` })),
              )
            : el('span', { class: 'no-auto' }, icon('warn'), 'Otomatik test yok'),
          el(
            'span',
            { class: 'area-meta' },
            el('span', { title: 'Otomatik test' }, icon('steps'), flows.length),
            el('span', { title: 'Elle senaryo' }, icon('doc'), area.manual),
          ),
        ),
        el(
          'button',
          {
            type: 'button',
            class: 'play',
            'aria-label': `${area.name} testlerini çalıştır`,
            title: runnable ? `${runnable} testi çalıştır` : 'Bu alanda çalıştırılacak otomatik test yok',
            disabled: !state.server || isRunning() || !runnable,
            onclick: () => startArea(area, 'test'),
          },
          icon('play'),
        ),
      );
    });
    box.replaceChildren(el('p', { class: 'note' }, icon('about'), 'Her nokta bir otomatik test, rengi son sonucu. Karta tıkla: testler ve elle senaryolar.'), el('div', { class: 'tiles areas' }, cards));
  });
};

const nightlyPills = headline =>
  el(
    'span',
    { class: 'pills' },
    nightlyParts(headline).map(part =>
      el('span', { class: `pill ${part.status}`, title: part.result }, icon(part.status), `${part.label} ${shortResult(part.kind, part.result)}`),
    ),
  );

const renderNightly = () => {
  redraw('nightly', [state.nightly, state.loaded, Math.floor(Date.now() / 60000)], () => {
    const box = $('#tab-nightly');
    const note = el('p', { class: 'note' }, icon('clock'), 'Her gece 03:00\'te kendiliğinden çalışır.');
    if (!state.nightly.length) {
      box.replaceChildren(note, el('p', { class: 'empty' }, state.loaded ? 'Henüz gece turu yok.' : 'Yükleniyor…'));
      return;
    }
    box.replaceChildren(
      note,
      ...state.nightly.map(night =>
        el(
          'button',
          { type: 'button', class: 'row', onclick: () => openNightly(night.id) },
          el('span', { class: 'row-icon' }, icon('moon')),
          el('span', { class: 'nightly-main' }, el('span', { class: 'row-title' }, formatTime(night.when)), nightlyPills(night.headline)),
          el('span', { class: 'row-when' }, ago(night.when)),
        ),
      ),
    );
  });
};

// ── New package ─────────────────────────────────────────────────────────────

// scripts/prepare-package.sh writes each step's state into the package.
const STEP_WORDS = {
  build: { pending: 'Derleme sırada', running: 'Derleniyor', done: 'Derlendi', skipped: 'Zaten derliydi', failed: 'Derlenemedi' },
  smoke: { pending: 'Smoke sırada', running: 'Smoke çalışıyor', passed: 'Smoke geçti', failed: 'Smoke kaldı' },
};
const STEP_STATUS = { pending: 'none', running: 'running', done: 'pass', skipped: 'pass', passed: 'pass', failed: 'fail' };
const SIZE_STATUS = { none: 'none', small: 'pass', medium: 'warn', large: 'fail' };

const preparePackage = input => {
  const commit = input.value.trim();
  if (!commit) {
    input.focus();
    return;
  }
  const question = simulatorBusy()
    ? BUSY_QUESTION
    : `${commit} için paket hazırlansın mı? Önce değişen alanlar bulunur, sonra paket derlenir (15–25 dk) ve smoke çalışır.`;
  start({ action: 'package', commit }, question);
};

const copyLine = async (button, text) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    window.prompt('Kopyalanamadı; satırı buradan al:', text);
    return;
  }
  button.replaceChildren(icon('check'), 'Kopyalandı');
  setTimeout(() => button.replaceChildren(icon('clipboard'), el('code', {}, text)), 2000);
};

// The two simulator builds the tests install: the test package (apiv3, what
// TestFlight builds use) and the live one (api, what the App Store build uses).
const packageBuilds = (server, pkg) => {
  // Before an App Store submission the live package is built from the package under test.
  const target = pkg?.commit.full ?? null;
  const card = env => {
    const info = server.builds[env];
    const live = env === 'prod';
    const current = Boolean(target && info?.commit && target.startsWith(info.commit));
    return el(
      'div',
      { class: 'build-mini', title: info ? `Kod tarihi ${formatTime(info.commitDate)} · ${info.xcode ?? ''}` : null },
      el('span', { class: 'build-mini-name' }, live ? 'Canlı paketi' : 'Test paketi', el('span', { class: `chip ${live ? 'prod' : ''}` }, live ? 'api' : 'apiv3')),
      el('code', {}, info?.commit ?? '—'),
      el('span', { class: 'package-sub' }, info ? `derlendi ${formatTime(info.builtAt)}` : 'henüz derlenmedi'),
      live && target
        ? el(
            'button',
            {
              type: 'button',
              class: 'btn small',
              disabled: isRunning() || current,
              title: current
                ? "Canlı paketi zaten bu paketin commit'inde"
                : 'Mağazaya göndermeden önce: bu paketi canlı sunucu için derler, sonra "Canlı okuma"yı çalıştır',
              onclick: () =>
                start(
                  { action: 'build-prod', commit: target },
                  `Canlı paketi ${target.slice(0, 8)} için derlensin mi? Yaklaşık 15–25 dakika sürer; bitince "Canlı okuma"yı çalıştır.`,
                ),
            },
            icon(current ? 'check' : 'hammer'),
            current ? 'Canlı paketi güncel' : 'Canlı için derle',
          )
        : null,
    );
  };
  const which = el('select', { 'aria-label': 'Derlenecek paket' }, el('option', { value: 'test' }, 'Test paketi'), el('option', { value: 'prod' }, 'Canlı paketi'));
  const commit = el('input', { type: 'text', placeholder: 'commit ya da dal', 'aria-label': 'Derlenecek commit' });
  const manual = el(
    'details',
    { class: 'manual-build', open: state.manualBuildOpen, ontoggle: event => { state.manualBuildOpen = event.currentTarget.open; } },
    el('summary', {}, icon('hammer'), 'Elle derle'),
    el(
      'div',
      { class: 'package-form' },
      which,
      commit,
      el(
        'button',
        {
          type: 'button',
          class: 'btn',
          disabled: isRunning(),
          onclick: () => {
            const name = which.value === 'prod' ? 'Canlı' : 'Test';
            const value = commit.value.trim();
            start({ action: `build-${which.value}`, commit: value }, `${name} paketi ${value || 'en son çekilen kod'} için derlensin mi? Yaklaşık 15–25 dakika sürer.`);
          },
        },
        icon('hammer'),
        'Derle',
      ),
    ),
    el('p', { class: 'package-sub' }, 'Yalnızca derler: alanlar eşlenmez, smoke çalışmaz. Commit boşsa en son çekilen kod derlenir.'),
  );
  return el('div', { class: 'package-builds' }, card('test'), card('prod'), manual);
};

const packageStep = (kind, info, preparing) => {
  // A step left "running" by a stopped preparation never finishes.
  const stale = !preparing && ['pending', 'running'].includes(info?.status);
  const status = stale ? 'warn' : STEP_STATUS[info?.status] ?? 'none';
  const label = stale ? `${kind === 'build' ? 'Derleme' : 'Smoke'} yarıda kaldı` : STEP_WORDS[kind][info?.status] ?? STEP_WORDS[kind].pending;
  const glyph = icon(status === 'running' ? 'spinner' : status === 'none' ? 'clock' : status, status === 'running' ? 'spin' : '');
  if (info?.report) {
    return el('button', { type: 'button', class: `pill pill-btn ${status}`, title: 'Smoke raporunu aç', onclick: () => openRun(info.report) }, glyph, label);
  }
  return el('span', { class: `pill ${status === 'running' ? 'info' : status}` }, glyph, label);
};

const renderPackage = () => {
  const box = $('#package');
  const server = state.server;
  // Keep a half-typed commit while the page refreshes.
  if (!server || (box.contains(document.activeElement) && ['INPUT', 'SELECT'].includes(document.activeElement.tagName))) return;
  const pkg = server.package;
  const preparing = Boolean(pkg?.active);
  redraw('package', [pkg, server.builds, isRunning(), preparing, state.flows, state.areas, String(server.accounts ?? '')], () => {
    const input = el('input', {
      type: 'text',
      placeholder: 'commit',
      'aria-label': "Yeni paketin commit'i",
      onkeydown: event => event.key === 'Enter' && preparePackage(input),
    });
    const form = el(
      'div',
      { class: 'package-form' },
      input,
      el('button', { type: 'button', class: 'btn primary', disabled: isRunning(), onclick: () => preparePackage(input) }, icon('package'), 'Hazırla'),
    );
    if (!pkg) {
      box.replaceChildren(
        el(
          'div',
          { class: 'package-head' },
          el('span', { class: 'row-icon' }, icon('package')),
          el('div', { class: 'package-title' }, el('strong', {}, 'Yeni paket'), el('span', { class: 'package-sub' }, "Geliştiricinin gönderdiği commit'i yaz: değişen alanlar bulunur, paket derlenir, smoke çalışır.")),
          form,
        ),
        packageBuilds(server, null),
      );
      return;
    }

    const areaChips = pkg.areas.map(item => {
      const area = state.areas.find(entry => entry.key === item.key);
      const auto = area ? runnableIn(area, 'test').length : 0;
      const more = item.files > item.samples.length ? '\n…' : '';
      return el(
        'button',
        { type: 'button', class: 'area-chip', title: `${item.files} dosya değişti:\n${item.samples.join('\n')}${more}`, onclick: () => area && openArea(item.key) },
        area ? icon(area.icon) : null,
        item.name,
        el('span', { class: 'count' }, item.files),
        auto
          ? el('span', { class: 'mark auto', title: `${auto} otomatik test` }, icon('play'), auto)
          : el('span', { class: 'mark', title: 'Otomatik testi yok: elle senaryolar' }, icon('doc')),
      );
    });
    const runnable = pkg.areas.reduce((sum, item) => {
      const area = state.areas.find(entry => entry.key === item.key);
      return sum + (area ? runnableIn(area, 'test').length : 0);
    }, 0);
    const shared = pkg.shared.map(item =>
      el('span', { class: 'pill', title: `${item.files} dosya:\n${item.samples.join('\n')}${item.files > item.samples.length ? '\n…' : ''}` }, `${item.name} ${item.files}`),
    );
    const built = server.builds.test?.commit;
    const moved = ['done', 'skipped'].includes(pkg.build?.status) && built && !pkg.commit.full.startsWith(built);
    const line = `/release-report ${pkg.previous.commit} ${pkg.commit.commit}`;

    // replaceChildren would write a null as the text "null".
    const parts = [
      el(
        'div',
        { class: 'package-head' },
        el('span', { class: 'row-icon' }, icon('package')),
        el(
          'div',
          { class: 'package-title' },
          el(
            'span',
            { class: 'package-line' },
            el('strong', {}, 'Paket'),
            el('code', { title: pkg.commit.subject }, pkg.commit.commit),
            pkg.previous.commit !== pkg.commit.commit ? el('span', { class: 'package-prev', title: `Değişiklikler bu paketten bu yana sayıldı: ${pkg.previous.subject}` }, `← ${pkg.previous.commit}`) : null,
            el('span', { class: `size ${SIZE_STATUS[pkg.size.level]}`, title: pkg.size.reasons.join(', ') }, pkg.size.name),
          ),
          el('span', { class: 'package-sub' }, `${pkg.commits} commit · ${pkg.files} dosya · hazırlandı ${formatTime(pkg.preparedAt)}`),
        ),
        form,
      ),
      el('div', { class: 'pills' }, packageStep('build', pkg.build, preparing), packageStep('smoke', pkg.smoke, preparing)),
      moved ? el('p', { class: 'package-warn' }, icon('warn'), `Test paketi şimdi ${built} (gece turu yeniden derlemiş olabilir). Bu paketi test etmek için yeniden hazırla.`) : null,
      pkg.ancestor ? null : el('p', { class: 'package-warn' }, icon('warn'), 'Önceki commit yenisinin geçmişinde yok; liste yalnızca iki kodun farkı.'),
      areaChips.length
        ? el('div', { class: 'package-areas' }, el('span', { class: 'package-label' }, 'Etkilenen alanlar'), el('div', { class: 'chips' }, areaChips))
        : el('p', { class: 'package-sub' }, 'Hiçbir alanın kodu değişmedi.'),
      shared.length ? el('div', { class: 'package-areas' }, el('span', { class: 'package-label' }, 'Ortak kod'), el('div', { class: 'pills' }, shared)) : null,
      el('p', { class: 'package-plan' }, icon('about'), pkg.size.plan),
      el(
        'div',
        { class: 'actions' },
        el(
          'button',
          {
            type: 'button',
            class: 'btn primary',
            disabled: isRunning() || !runnable,
            title: runnable ? 'Etkilenen alanların otomatik testleri, tek çalıştırmada' : 'Etkilenen alanlarda otomatik test yok',
            onclick: () => start({ action: 'package-areas' }, simulatorBusy() ? BUSY_QUESTION : null),
          },
          icon('play'),
          `Etkilenen alanları çalıştır · ${runnable} test`,
        ),
        // The first package has nothing to be compared with.
        pkg.previous.commit === pkg.commit.commit
          ? null
          : el(
              'button',
              {
                type: 'button',
                class: 'btn copy-line',
                title: "Claude'a yapıştır: elle koşulacak senaryoları ve yeni senaryo taslaklarını çıkarır",
                onclick: event => copyLine(event.currentTarget, line),
              },
              icon('clipboard'),
              el('code', {}, line),
            ),
      ),
      packageBuilds(server, pkg),
    ];
    box.replaceChildren(...parts.filter(Boolean));
  });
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
const bugReport = ({ commit, env, report, test, moment }) => {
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
    '| Cihaz | Simülatör "MF QA iPhone 17" (iOS 26.3) |',
    `| Dil ve hesap | Türkçe; ${test.tags?.includes('signed-in') ? `${roleNames(accountRoles(test)) || 'hasta'} (test ${accountRoles(test).length > 1 ? 'hesapları' : 'hesabı'})` : 'misafir'} |`,
    '| Sıklık | Her seferinde / Bazen / Bir kez görüldü |',
    `| İlgili test | ${test.file ? `\`maestro/flows/${test.file}\`` : '—'} |`,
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
                    onclick: event => copyReport(event.currentTarget, bugReport({ commit, env: detail.env, report: detail.report, test, moment })),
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

  showDialog(head, [stats, actions, failSection, passSection, screenshots, summary]);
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
      run.env === 'prod' ? el('span', { class: 'chip prod' }, 'CANLI') : null,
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
            onclick: event => copyReport(event.currentTarget, bugReport({ commit: run.commit, env: run.env, report: run.report, test: { ...test, steps: reproFromSteps(steps) }, moment })),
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

  const network = activity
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
  const runnable = runnableIn(area, 'test').length;
  const readOnly = runnableIn(area, 'prod').length;
  const status = flows.length ? areaStatus(flows) : 'none';
  const levels = Object.entries(TAG_NAMES)
    .map(([tag, name]) => [name, flows.filter(flow => flow.tags.includes(tag)).length])
    .filter(([, count]) => count);
  showDialog(
    [
      el('span', { class: `d-icon ${status}` }, icon(area.icon)),
      el('div', {}, el('div', { class: 'd-title' }, area.name), el('div', { class: 'd-sub' }, `${flows.length} otomatik test · ${area.manual} elle senaryo`)),
    ],
    [
      levels.length ? el('div', { class: 'pills' }, levels.map(([name, count]) => el('span', { class: 'pill' }, `${name} ${count}`))) : null,
      el(
        'div',
        { class: 'actions' },
        runnable ? el('button', { type: 'button', class: 'btn primary', disabled: isRunning(), onclick: () => startArea(area, 'test') }, icon('play'), `${runnable} testi çalıştır`) : null,
        readOnly ? el('button', { type: 'button', class: 'btn', disabled: isRunning(), onclick: () => startArea(area, 'prod') }, icon('radio'), `Canlıda çalıştır (${readOnly})`) : null,
        area.manual ? el('button', { type: 'button', class: 'btn', onclick: () => openCases(key, back) }, icon('doc'), `Elle senaryolar (${area.manual})`) : null,
      ),
      flows.length
        ? el('section', { class: 'section' }, el('h3', {}, icon('steps'), 'Otomatik testler'), el('div', {}, flows.map(flow => testRow(flow, back))))
        : el('p', { class: 'empty' }, 'Bu alanın otomatik testi yok; şimdilik elle senaryolarla test ediliyor.'),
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
  const area = state.areas.find(item => item.key === key);
  showDialog(
    [
      back ? el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Alana dön', title: 'Alana dön', onclick: back }, icon('back')) : null,
      el('span', { class: 'd-icon none' }, icon('doc')),
      el('div', {}, el('div', { class: 'd-title' }, `Elle senaryolar: ${detail.name}`), el('div', { class: 'd-sub' }, `${area?.manual ?? ''} senaryo · ${detail.file}`)),
    ].filter(Boolean),
    [renderMarkdown(detail.markdown)],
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
  showDialog(dialogHead(status, 'Gece turu', null, night ? formatTime(night.when) : id), [
    parts.length ? nightlyPills(night.headline) : null,
    el('p', { class: 'note' }, icon('history'), 'Her grubun ekran görüntüleri Geçmiş sekmesinde, aynı saatteki satırlarda.'),
    el('details', { class: 'more' }, el('summary', {}, icon('doc'), 'Tüm özet'), renderMarkdown(detail.summary)),
  ]);
};

// ── Refreshing ─────────────────────────────────────────────────────────────

const renderAll = () => {
  renderTop();
  renderLive();
  renderPackage();
  renderTiles();
  renderHistory();
  renderAreas();
  renderFlows();
  renderNightly();
};

const loadLists = async () => {
  try {
    const [flows, runs, nightly] = await Promise.all([api('/api/flows'), api('/api/runs?limit=100'), api('/api/nightly')]);
    state.flows = flows.flows;
    state.areas = flows.areas;
    state.runs = runs.runs;
    state.nightly = nightly.runs;
    state.loaded = true;
  } catch {
    return;
  }
  renderAll();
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
  const active = isRunning();
  if (state.wasActive && !active) await loadLists();
  state.wasActive = active;
  renderAll();
  timer = setTimeout(refreshState, active ? 2000 : 8000);
};

// ── Wiring ─────────────────────────────────────────────────────────────────

for (const holder of document.querySelectorAll('[data-icon]')) holder.append(icon(holder.dataset.icon));
$('#flow-filter').addEventListener('input', event => {
  state.filter = event.target.value;
  renderFlows();
});
$('#detail-close').addEventListener('click', () => $('#detail').close());
$('#detail').addEventListener('click', event => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

renderTabs();
refreshState().then(loadLists);
