import test from 'node:test';
import assert from 'node:assert/strict';

const vars = new Map();
let gelap = false;
globalThis.localStorage = { getItem: k => (k === 'warna' ? globalThis._w : null), setItem: (k, v) => { if (k === 'warna') globalThis._w = v; } };
globalThis.document = { body: { style: { setProperty: (k, v) => vars.set(k, v), removeProperty: k => vars.delete(k) }, classList: { contains: k => k === 'gelap' && gelap } } };
globalThis.MutationObserver = class { observe() {} };

const { PALET, pilihWarna, terapkan, warna } = await import('../www/warna.js');

test('warna bawaan mengikuti CSS saat terang', () => {
  pilihWarna(PALET[0][1]);
  assert.equal(vars.size, 0);
  assert.equal(warna(), PALET[0][1]);
});

test('warna terang digelapkan agar teks putih terbaca', () => {
  pilihWarna('#ffffff');
  const [r, g, b] = [1, 3, 5].map(i => parseInt(vars.get('--aksen').slice(i, i + 2), 16));
  assert.ok(r * .299 + g * .587 + b * .114 <= 150);
});

test('mode gelap memakai warna lembut gelap walau palet bawaan', () => {
  pilihWarna(PALET[0][1]);
  gelap = true; terapkan();
  assert.ok(vars.has('--chip'));
  assert.ok(vars.has('--hijautua'));
  gelap = false; terapkan();
  assert.equal(vars.size, 0);
});
