import test from 'node:test';
import assert from 'node:assert/strict';
import { KUMPULAN } from '../www/dzikir-data.js';
test('urutan dzikir setelah sholat', () => {
  const s = KUMPULAN.sholat.daftar;
  assert.equal(s.length, 10);
  assert.deepEqual(s.slice(4, 8).map(d => d.judul), ['Surah Al-Ikhlas', 'Surah Al-Falaq', 'Surah An-Nas', 'Ayat Kursi']);
  assert.deepEqual(s[3].bagian.map(b => b.kali), [33, 33, 33, 1]);
  assert.equal(s[8].bagian[0].kali, 10);
});
test('setiap bacaan lengkap', () => {
  for (const k of Object.values(KUMPULAN)) for (const d of k.daftar) for (const b of d.bagian) {
    assert.ok(b.latin && b.kali >= 1);
    assert.ok(b.surah || (b.ar && b.arti));
  }
});
