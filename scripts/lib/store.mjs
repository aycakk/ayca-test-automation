// The developers' own store builds, for the dashboard's Paketler page: Google
// Play's internal testing track (its releases, and the APKs of one to put in
// the package library) and TestFlight (its builds only: App Store Connect
// offers no way to download one, and a TestFlight build runs only on a device,
// through the TestFlight app). Node, no dependencies.
//
// The keys are files the tester keeps outside the repo; .env names them
// (.env.example), and nothing here prints them or the tokens made from them:
// - Google Play Developer API: a service account's JSON key
//   (PLAY_SERVICE_ACCOUNT_JSON), the account invited in Play Console > Users and
//   permissions with access to MediFinder.
// - App Store Connect API: a team key, its .p8 file (ASC_KEY_FILE), key ID
//   (ASC_KEY_ID) and issuer ID (ASC_ISSUER_ID).

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { envValue } from './platform.mjs';
import { projectOf } from './projects.mjs';

export const PLAY_PACKAGE = 'com.yeshan.medifinder';
export const PLAY_TRACK = 'internal';
export const IOS_BUNDLE_ID = 'com.medifinder.dev';
const PLAY_API = 'https://androidpublisher.googleapis.com/androidpublisher/v3';
const PLAY_SCOPE = 'https://www.googleapis.com/auth/androidpublisher';
const GOOGLE_TOKEN = 'https://oauth2.googleapis.com/token';
const ASC_API = 'https://api.appstoreconnect.apple.com';
const LIST_TIMEOUT = 30_000;
const DOWNLOAD_TIMEOUT = 15 * 60_000;

// A failure the dashboard shows as it is: short, Turkish, without keys or tokens.
export class StoreError extends Error {}

const homePath = value => (value ? value.replace(/^~(?=\/|$)/, os.homedir()) : null);

// storeConfig(root, project): the stores' settings from <root>/.env, for the
// project's apps (default: the project in use; MediFinder's are PLAY_PACKAGE
// and IOS_BUNDLE_ID). A project without that platform has no app id there.
export const storeConfig = (root, project = projectOf(root)) => ({
  play: { keyFile: homePath(envValue(root, 'PLAY_SERVICE_ACCOUNT_JSON')), packageName: project.platforms.android?.appId ?? null, track: PLAY_TRACK },
  testflight: {
    issuerId: envValue(root, 'ASC_ISSUER_ID') || null,
    keyId: envValue(root, 'ASC_KEY_ID') || null,
    keyFile: homePath(envValue(root, 'ASC_KEY_FILE')),
    bundleId: project.platforms.ios?.appId ?? null,
  },
});

// What a store still needs, in the page's words; null when it is ready.
export const playMissing = config => {
  if (config.packageName === null) return 'bu projenin Android uygulaması tanımlı değil';
  if (!config.keyFile) return ".env'de PLAY_SERVICE_ACCOUNT_JSON boş";
  return fs.existsSync(config.keyFile) ? null : 'PLAY_SERVICE_ACCOUNT_JSON dosyası bulunamadı';
};
export const testflightMissing = config => {
  if (config.bundleId === null) return 'bu projenin iOS uygulaması tanımlı değil';
  const empty = Object.entries({ ASC_ISSUER_ID: config.issuerId, ASC_KEY_ID: config.keyId, ASC_KEY_FILE: config.keyFile })
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (empty.length) return `.env'de ${empty.join(', ')} boş`;
  return fs.existsSync(config.keyFile) ? null : 'ASC_KEY_FILE dosyası bulunamadı';
};

// jwt(header, claims, sign): a JSON Web Token; sign signs its first two parts.
const jwt = (header, claims, sign) => {
  const input = `${Buffer.from(JSON.stringify(header)).toString('base64url')}.${Buffer.from(JSON.stringify(claims)).toString('base64url')}`;
  return `${input}.${sign(Buffer.from(input)).toString('base64url')}`;
};

// googleAssertion(key): the service account's signed request (RS256) for an
// access token to the Play Developer API, valid for an hour.
export const googleAssertion = (key, now = Date.now()) => {
  const iat = Math.floor(now / 1000);
  return jwt(
    { alg: 'RS256', typ: 'JWT', kid: key.private_key_id },
    { iss: key.client_email, scope: PLAY_SCOPE, aud: key.token_uri || GOOGLE_TOKEN, iat, exp: iat + 3600 },
    input => crypto.sign('sha256', input, key.private_key),
  );
};

// ascToken(config): App Store Connect's bearer token, signed with the team key
// (ES256); Apple accepts at most 20 minutes.
export const ascToken = (config, now = Date.now()) => {
  const iat = Math.floor(now / 1000);
  const key = fs.readFileSync(config.keyFile, 'utf8');
  return jwt(
    { alg: 'ES256', kid: config.keyId, typ: 'JWT' },
    { iss: config.issuerId, iat, exp: iat + 1200, aud: 'appstoreconnect-v1' },
    input => crypto.sign('sha256', input, { key, dsaEncoding: 'ieee-p1363' }),
  );
};

// refused(store, response): why a store said no, from its status and error
// code only (the body may echo the request).
const refused = async (store, response) => {
  let code = '';
  try {
    const body = await response.json();
    code = body.error?.status || body.errors?.[0]?.code || (typeof body.error === 'string' ? body.error : '');
  } catch {}
  const reason = { 400: 'istek geçersiz', 401: 'anahtar kabul edilmedi', 403: 'yetki yok', 404: 'bulunamadı', 429: 'çok fazla istek, biraz sonra' }[response.status] ?? `HTTP ${response.status}`;
  return new StoreError(`${store}: ${reason}${code ? ` (${code})` : ''}.`);
};

const request = async (store, url, options) => {
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new StoreError(`${store}: bağlanılamadı (${error.name === 'TimeoutError' ? 'zaman aşımı' : 'ağ'}).`);
  }
  if (!response.ok) throw await refused(store, response);
  return response;
};

// ── Google Play ──────────────────────────────────────────────────────────

const tokens = new Map();
const googleToken = async keyFile => {
  const cached = tokens.get(keyFile);
  if (cached && cached.until > Date.now() + 60_000) return cached.token;
  let key;
  let assertion;
  try {
    key = JSON.parse(fs.readFileSync(keyFile, 'utf8'));
    if (key.type !== 'service_account' || !key.client_email || !key.private_key) throw new Error();
    assertion = googleAssertion(key);
  } catch {
    throw new StoreError('Google Play: dosya bir servis hesabı anahtarı değil ya da okunamadı.');
  }
  const response = await request('Google Play', key.token_uri || GOOGLE_TOKEN, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
    signal: AbortSignal.timeout(LIST_TIMEOUT),
  });
  const body = await response.json();
  tokens.set(keyFile, { token: body.access_token, until: Date.now() + (Number(body.expires_in) || 3600) * 1000 });
  return body.access_token;
};

const playGet = async (config, url, timeout = LIST_TIMEOUT) =>
  request('Google Play', url, { headers: { authorization: `Bearer ${await googleToken(config.keyFile)}` }, signal: AbortSignal.timeout(timeout) });

const playBase = (config, api) => `${api}/applications/${encodeURIComponent(config.packageName)}`;

// releaseRows(body): the releases of applications.tracks.releases.list: name,
// version codes and lifecycle state (DRAFT, IN_REVIEW, PUBLISHED…).
export const releaseRows = body =>
  (body.releases ?? []).map(release => ({
    name: release.releaseName ?? null,
    versionCodes: (release.activeArtifacts ?? []).map(artifact => Number(artifact.versionCode)).filter(Number.isInteger),
    state: String(release.releaseLifecycleState ?? '').replace(/^RELEASE_LIFECYCLE_STATE_/, '') || null,
  }));

// playReleases(config): the releases on the internal testing track; Play lists
// at most 20 and leaves out obsolete ones.
export const playReleases = async (config, { api = PLAY_API } = {}) =>
  releaseRows(await (await playGet(config, `${playBase(config, api)}/tracks/${encodeURIComponent(config.track)}/releases`)).json());

// The configuration splits the test emulator needs (MF_QA_Pixel, a Pixel 7:
// arm64, xxhdpi; the app in Turkish, English as its fallback).
const EMULATOR_SPLITS = ['config.arm64_v8a', 'config.xxhdpi', 'config.tr', 'config.en'];

// pickApks(list): what to download for the emulator from generatedapks.list.
// With Play's automatic protection on, every APK Play delivers is protected and
// does not open unless Play installed it, so the unprotected split APKs are
// taken: the base module's master split (no splitId) and the configuration
// splits the emulator needs, from the newest variant. Without protection,
// Play's universal APK, which installs on any device.
export const pickApks = list => {
  for (const set of list.generatedApks ?? []) {
    const base = (set.unprotectedGeneratedSplitApks ?? []).filter(apk => (apk.moduleName || 'base') === 'base' && apk.downloadId);
    if (!base.length) continue;
    const variant = Math.max(...base.map(apk => Number(apk.variantId) || 0));
    const ofVariant = base.filter(apk => (Number(apk.variantId) || 0) === variant);
    const master = ofVariant.find(apk => !apk.splitId);
    if (master) return { base: master, splits: ofVariant.filter(apk => EMULATOR_SPLITS.includes(apk.splitId)) };
  }
  const universal = (list.generatedApks ?? []).map(set => set.generatedUniversalApk).find(apk => apk?.downloadId);
  return universal ? { base: universal, splits: [] } : null;
};

// playDownload(config, versionCode, dir): that version's APKs for the emulator
// (pickApks), signed with Play's key, saved into dir; answers their paths,
// { base, splits }. Each file is written beside its name first.
export const playDownload = async (config, versionCode, dir, { api = PLAY_API } = {}) => {
  const base = `${playBase(config, api)}/generatedApks/${versionCode}`;
  const choice = pickApks(await (await playGet(config, base)).json());
  if (!choice) throw new StoreError(`Google Play: ${versionCode} için indirilecek APK yok.`);
  const save = async (apk, name) => {
    const dest = path.join(dir, name);
    const partial = `${dest}.partial`;
    const response = await playGet(config, `${base}/downloads/${encodeURIComponent(apk.downloadId)}:download?alt=media`, DOWNLOAD_TIMEOUT);
    try {
      await pipeline(Readable.fromWeb(response.body), fs.createWriteStream(partial));
      fs.renameSync(partial, dest);
    } catch {
      fs.rmSync(partial, { force: true });
      throw new StoreError('Google Play: indirme yarıda kaldı.');
    }
    return dest;
  };
  const file = await save(choice.base, 'base.apk');
  const splits = [];
  for (const apk of choice.splits) splits.push(await save(apk, `split_${String(apk.splitId).replace(/[^\w.-]/g, '_')}.apk`));
  return { base: file, splits };
};

// ── TestFlight ───────────────────────────────────────────────────────────

const ascGet = async (config, url) => {
  let token;
  try {
    token = ascToken(config);
  } catch {
    throw new StoreError('App Store Connect: .p8 anahtar dosyası okunamadı.');
  }
  return (await request('App Store Connect', url, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(LIST_TIMEOUT) })).json();
};

// buildRows(body): the builds of GET /v1/builds with their pre-release version
// (the marketing version, e.g. 1.6.5) and TestFlight details included.
export const buildRows = body => {
  const included = new Map((body.included ?? []).map(item => [`${item.type}/${item.id}`, item.attributes ?? {}]));
  const related = (build, name) => {
    const ref = build.relationships?.[name]?.data;
    return (ref && included.get(`${ref.type}/${ref.id}`)) || {};
  };
  return (body.data ?? []).map(build => {
    const attributes = build.attributes ?? {};
    return {
      version: related(build, 'preReleaseVersion').version ?? null,
      build: attributes.version ?? null,
      uploadedDate: attributes.uploadedDate ?? null,
      expirationDate: attributes.expirationDate ?? null,
      expired: Boolean(attributes.expired),
      processingState: attributes.processingState ?? null,
      internalState: related(build, 'buildBetaDetail').internalBuildState ?? null,
    };
  });
};

// testflightBuilds(config): the app's newest builds, newest first.
export const testflightBuilds = async (config, { api = ASC_API, limit = 15 } = {}) => {
  const apps = await ascGet(config, `${api}/v1/apps?${new URLSearchParams({ 'filter[bundleId]': config.bundleId, 'fields[apps]': 'bundleId', limit: '1' })}`);
  const app = apps.data?.[0];
  if (!app) throw new StoreError(`App Store Connect: ${config.bundleId} bu anahtarla görünmüyor.`);
  const query = new URLSearchParams({
    'filter[app]': app.id,
    sort: '-uploadedDate',
    limit: String(limit),
    include: 'preReleaseVersion,buildBetaDetail',
    'fields[builds]': 'version,uploadedDate,expirationDate,expired,processingState,preReleaseVersion,buildBetaDetail',
    'fields[preReleaseVersions]': 'version',
    'fields[buildBetaDetails]': 'internalBuildState',
  });
  return buildRows(await ascGet(config, `${api}/v1/builds?${query}`));
};
