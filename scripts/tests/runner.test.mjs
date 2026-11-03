// node --test scripts/tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { duration, maestroLines, reason } from '../lib/runner.mjs';

test('maestro-runner results read as the lines Maestro prints', () => {
  const report = {
    flows: [
      { name: 'Misafirin ana sayfası ilk görünümde tüm bölümleri sırayla gösteriyor', status: 'passed', duration: 40213 },
      {
        name: 'Misafirde Hızlı erişimdeki Mesajlar giriş penceresini açıyor',
        status: 'failed',
        duration: 43874,
        error: 'Element not visible: text="Medifinder.a Hoş Geldiniz": element not found (cause: text="Medifinder.a Hoş Geldiniz": element not found)',
      },
    ],
  };
  assert.deepEqual(maestroLines(report), [
    '[Passed] Misafirin ana sayfası ilk görünümde tüm bölümleri sırayla gösteriyor (40s)',
    '[Failed] Misafirde Hızlı erişimdeki Mesajlar giriş penceresini açıyor (44s) (Assertion is false: "Medifinder.a Hoş Geldiniz" is visible)',
    '1/2 Flows Failed',
  ]);
  assert.deepEqual(maestroLines({ flows: [report.flows[0]] }).at(-1), '1/1 Flow Passed in 40s');
  assert.deepEqual(maestroLines(null), []);
});

test('durations and reasons keep to the summary\'s patterns', () => {
  assert.equal(duration(65400), '1m 5s');
  assert.equal(duration(undefined), '0s');
  assert.equal(reason('agent did not start:\n the iPhone is locked'), 'agent did not start: the iPhone is locked');
  assert.equal(reason('x'.repeat(400)).length, 300);
});
