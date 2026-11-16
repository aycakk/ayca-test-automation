// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {
  StoreError,
  ascToken,
  buildRows,
  googleAssertion,
  pickApks,
  playDownload,
  playMissing,
  playReleases,
  releaseRows,
  testflightBuilds,
  testflightMissing,
} from '../lib/store.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'store-test-'));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

const rsa = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const ec = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
const p8 = path.join(tmp, 'AuthKey_TEST.p8');
fs.writeFileSync(p8, ec.privateKey.export({ type: 'pkcs8', format: 'pem' }));

const parts = token => token.split('.').map((part, i) => (i < 2 ? JSON.parse(Buffer.from(part, 'base64url')) : part));
const signed = token => Buffer.from(token.split('.').slice(0, 2).join('.'));

test('googleAssertion is an RS256 JWT for the Play scope, signed by the service account', () => {
  const key = { client_email: 'qa@example.iam.gserviceaccount.com', private_key: rsa.privateKey.export({ type: 'pkcs8', format: 'pem' }), private_key_id: 'k1' };
  const token = googleAssertion(key, 1_700_000_000_000);
  const [header, claims, signature] = parts(token);
  assert.deepEqual(header, { alg: 'RS256', typ: 'JWT', kid: 'k1' });
  assert.equal(claims.iss, key.client_email);
  assert.equal(claims.scope, 'https://www.googleapis.com/auth/androidpublisher');
  assert.equal(claims.aud, 'https://oauth2.googleapis.com/token');
  assert.equal(claims.exp - claims.iat, 3600);
  assert.ok(crypto.verify('sha256', signed(token), rsa.publicKey, Buffer.from(signature, 'base64url')));
});

test('ascToken is an ES256 JWT for App Store Connect, at most 20 minutes long', () => {
  const token = ascToken({ issuerId: 'issuer', keyId: 'KEY123', keyFile: p8 }, 1_700_000_000_000);
  const [header, claims, signature] = parts(token);
  assert.deepEqual(header, { alg: 'ES256', kid: 'KEY123', typ: 'JWT' });
  assert.deepEqual(claims, { iss: 'issuer', iat: 1_700_000_000, exp: 1_700_001_200, aud: 'appstoreconnect-v1' });
  assert.ok(crypto.verify('sha256', signed(token), { key: ec.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(signature, 'base64url')));
});

test('releaseRows and buildRows keep what the page shows', () => {
  assert.deepEqual(
    releaseRows({
      releases: [
        { releaseName: '245 (1.6.5)', track: 'internal', activeArtifacts: [{ versionCode: 245 }], releaseLifecycleState: 'RELEASE_LIFECYCLE_STATE_PUBLISHED' },
        { releaseName: 'taslak', activeArtifacts: [], releaseLifecycleState: 'RELEASE_LIFECYCLE_STATE_DRAFT' },
      ],
    }),
    [
      { name: '245 (1.6.5)', versionCodes: [245], state: 'PUBLISHED' },
      { name: 'taslak', versionCodes: [], state: 'DRAFT' },
    ],
  );
  assert.deepEqual(releaseRows({}), []);

  assert.deepEqual(
    buildRows({
      data: [
        {
          type: 'builds',
          id: 'b1',
          attributes: { version: '33', uploadedDate: '2026-10-28T09:00:00-07:00', expirationDate: '2027-01-26T09:00:00-08:00', expired: false, processingState: 'VALID' },
          relationships: { preReleaseVersion: { data: { type: 'preReleaseVersions', id: 'p1' } }, buildBetaDetail: { data: { type: 'buildBetaDetails', id: 'd1' } } },
        },
      ],
      included: [
        { type: 'preReleaseVersions', id: 'p1', attributes: { version: '1.6.5' } },
        { type: 'buildBetaDetails', id: 'd1', attributes: { internalBuildState: 'IN_BETA_TESTING' } },
      ],
    }),
    [
      {
        version: '1.6.5',
        build: '33',
        uploadedDate: '2026-10-28T09:00:00-07:00',
        expirationDate: '2027-01-26T09:00:00-08:00',
        expired: false,
        processingState: 'VALID',
        internalState: 'IN_BETA_TESTING',
      },
    ],
  );
});

test('pickApks takes the unprotected splits the emulator needs, else the universal APK', () => {
  const split = (variantId, splitId) => ({ moduleName: 'base', variantId, splitId, downloadId: `${variantId}:${splitId || 'master'}` });
  const universal = { downloadId: 'universal' };
  // Automatic protection on: the newest variant's master split and the emulator's configuration.
  const picked = pickApks({
    generatedApks: [
      {
        generatedUniversalApk: universal,
        unprotectedGeneratedSplitApks: [
          split(1, ''),
          split(1, 'config.arm64_v8a'),
          split(2, ''),
          split(2, 'config.arm64_v8a'),
          split(2, 'config.x86_64'),
          split(2, 'config.xxhdpi'),
          split(2, 'config.mdpi'),
          split(2, 'config.tr'),
          split(2, 'config.fr'),
          { moduleName: 'feature', variantId: 2, splitId: '', downloadId: 'feature' },
        ],
      },
    ],
  });
  assert.equal(picked.base.downloadId, '2:master');
  assert.deepEqual(picked.splits.map(apk => apk.splitId), ['config.arm64_v8a', 'config.xxhdpi', 'config.tr']);
  // No protection: Play's universal APK.
  assert.deepEqual(pickApks({ generatedApks: [{ generatedUniversalApk: universal }] }), { base: universal, splits: [] });
  assert.equal(pickApks({ generatedApks: [{ generatedSplitApks: [split(1, '')] }] }), null);
});

test('a store without its keys says what is missing', () => {
  assert.equal(playMissing({ keyFile: null }), ".env'de PLAY_SERVICE_ACCOUNT_JSON boş");
  assert.equal(playMissing({ keyFile: path.join(tmp, 'yok.json') }), 'PLAY_SERVICE_ACCOUNT_JSON dosyası bulunamadı');
  assert.equal(testflightMissing({ issuerId: 'i', keyId: null, keyFile: null }), ".env'de ASC_KEY_ID, ASC_KEY_FILE boş");
  assert.equal(testflightMissing({ issuerId: 'i', keyId: 'k', keyFile: p8 }), null);
  // A project without that platform's app.
  assert.equal(playMissing({ keyFile: null, packageName: null }), 'bu projenin Android uygulaması tanımlı değil');
  assert.equal(testflightMissing({ issuerId: 'i', keyId: 'k', keyFile: p8, bundleId: null }), 'bu projenin iOS uygulaması tanımlı değil');
});

// A stand-in for Google's and Apple's servers: the requests the client makes, in order.
test('the clients list releases and builds and download a version', async t => {
  const apk = crypto.randomBytes(300_000);
  const splitApk = crypto.randomBytes(1000);
  const seen = [];
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://local');
    seen.push(`${req.method} ${url.pathname}`);
    const json = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (url.pathname === '/token') {
      let body = '';
      req.on('data', chunk => (body += chunk));
      req.on('end', () => {
        const form = new URLSearchParams(body);
        assert.equal(form.get('grant_type'), 'urn:ietf:params:oauth:grant-type:jwt-bearer');
        json(200, { access_token: 'play-token', expires_in: 3600 });
      });
      return;
    }
    if (url.pathname.startsWith('/play/')) {
      if (req.headers.authorization !== 'Bearer play-token') return json(401, {});
      const app = '/play/applications/com.yeshan.medifinder';
      if (url.pathname === `${app}/tracks/internal/releases`) {
        return json(200, { releases: [{ releaseName: '245 (1.6.5)', activeArtifacts: [{ versionCode: 245 }], releaseLifecycleState: 'RELEASE_LIFECYCLE_STATE_PUBLISHED' }] });
      }
      if (url.pathname === `${app}/generatedApks/245`) {
        return json(200, {
          generatedApks: [
            {
              certificateSha256Hash: 'aa',
              generatedUniversalApk: { downloadId: 'protected-universal' },
              unprotectedGeneratedSplitApks: [
                { moduleName: 'base', variantId: 3, splitId: '', downloadId: 'id/with+chars' },
                { moduleName: 'base', variantId: 3, splitId: 'config.arm64_v8a', downloadId: 'arm64' },
              ],
            },
          ],
        });
      }
      const download = `${app}/generatedApks/245/downloads/`;
      if (url.pathname.startsWith(download) && url.pathname.endsWith(':download') && url.searchParams.get('alt') === 'media') {
        const id = decodeURIComponent(url.pathname.slice(download.length, -':download'.length));
        if (id === 'id/with+chars' || id === 'arm64') {
          res.writeHead(200, { 'content-type': 'application/octet-stream' });
          return res.end(id === 'arm64' ? splitApk : apk);
        }
      }
      if (url.pathname === `${app}/generatedApks/246`) return json(200, { generatedApks: [{ generatedSplitApks: [] }] });
      return json(403, { error: { code: 403, status: 'PERMISSION_DENIED', message: 'echo of the request' } });
    }
    if (url.pathname.startsWith('/asc/')) {
      if (!String(req.headers.authorization).startsWith('Bearer ')) return json(401, {});
      if (url.pathname === '/asc/v1/apps') {
        assert.equal(url.searchParams.get('filter[bundleId]'), 'com.medifinder.dev');
        return json(200, { data: [{ type: 'apps', id: 'app1' }] });
      }
      if (url.pathname === '/asc/v1/builds' && url.searchParams.get('filter[app]') === 'app1') {
        assert.equal(url.searchParams.get('sort'), '-uploadedDate');
        return json(200, { data: [{ type: 'builds', id: 'b1', attributes: { version: '33', processingState: 'VALID' } }] });
      }
    }
    json(404, {});
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;

  const keyFile = path.join(tmp, 'service-account.json');
  fs.writeFileSync(
    keyFile,
    JSON.stringify({ type: 'service_account', client_email: 'qa@example.iam.gserviceaccount.com', private_key: rsa.privateKey.export({ type: 'pkcs8', format: 'pem' }), token_uri: `${base}/token` }),
  );
  const play = { keyFile, packageName: 'com.yeshan.medifinder', track: 'internal' };

  assert.deepEqual(await playReleases(play, { api: `${base}/play` }), [{ name: '245 (1.6.5)', versionCodes: [245], state: 'PUBLISHED' }]);

  const dir = fs.mkdtempSync(path.join(tmp, 'play-245-'));
  const files = await playDownload(play, 245, dir, { api: `${base}/play` });
  assert.deepEqual(files, { base: path.join(dir, 'base.apk'), splits: [path.join(dir, 'split_config.arm64_v8a.apk')] });
  assert.ok(fs.readFileSync(files.base).equals(apk));
  assert.ok(fs.readFileSync(files.splits[0]).equals(splitApk));
  assert.deepEqual(fs.readdirSync(dir).sort(), ['base.apk', 'split_config.arm64_v8a.apk']);
  await assert.rejects(playDownload(play, 246, dir, { api: `${base}/play` }), new StoreError('Google Play: 246 için indirilecek APK yok.'));
  await assert.rejects(playReleases({ ...play, track: 'beta' }, { api: `${base}/play` }), new StoreError('Google Play: yetki yok (PERMISSION_DENIED).'));
  // One token for all of the above.
  assert.equal(seen.filter(line => line === 'POST /token').length, 1);

  const builds = await testflightBuilds({ issuerId: 'issuer', keyId: 'KEY123', keyFile: p8, bundleId: 'com.medifinder.dev' }, { api: `${base}/asc` });
  assert.deepEqual(builds.map(build => [build.build, build.processingState]), [['33', 'VALID']]);
});
