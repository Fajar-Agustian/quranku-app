import { test } from 'node:test';
import assert from 'node:assert';
import { hitung, celah, sisaJatah } from '../www/pulih.js';
import { jarakWaqaf } from '../www/waqaf.js';
const kini = new Date(2027, 0, 2, 12), hari = ['2026-12-29', '2026-12-30', '2026-12-31'];
test('streak padam bisa dipulihkan lintas tahun', () => {
  assert.equal(hitung(hari, [], kini).kini, 0);
  const c = celah(hari, [], kini);
  assert.deepEqual(c, ['2027-1-1']);
  assert.equal(hitung(hari, c, kini).kini, 3);
  assert.equal(hitung(hari, c, kini).total, 3);
});
test('terlalu lama tidak bisa dipulihkan', () => assert.deepEqual(celah(['2026-12-20'], [], kini), []));
test('jatah 5 per bulan, reset bulan baru', () => {
  assert.equal(sisaJatah({ bulan: '2027-1', pakai: 5 }, kini), 0);
  assert.equal(sisaJatah({ bulan: '2026-12', pakai: 5 }, kini), 5);
});
test('jarak waqaf tidak mengubah huruf/harakat', () => {
  const a = '\u0646\u0650\u06D7', b = jarakWaqaf(a);
  assert.equal(b, '\u0646\u0650\u00a0\u06D7');
  assert.equal(jarakWaqaf(b), b);
});
