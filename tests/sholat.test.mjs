import test from 'node:test';
import assert from 'node:assert/strict';
import { waktuSholat } from '../www/sholat.js';
test('urutan dan kisaran Jakarta', () => {
  const w = waktuSholat(new Date(2026, 11, 22), -6.2, 106.82).map(([, t]) => t.getTime());
  assert.deepEqual(w, [...w].sort((a, b) => a - b));
  const dzuhur = new Date(w[2]);
  assert.equal(dzuhur.getUTCHours(), 4); // 11.xx WIB
});
