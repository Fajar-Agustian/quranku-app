// Uji memakai rangkaian huruf buatan, bukan kutipan ayat.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tajwid } from '../www/tajwid.js';
const warna = s => tajwid(s).filter(p => p.k).map(p => p.k);
const utuh = s => tajwid(s).map(p => p.t).join('');
for (const [nama, s, hasil] of [
  ['qalqalah', 'يَقْعَ', ['qalqalah']],
  ['bilaghunnah', 'تٌ رَّ', ['bila']],
  ['bighunnah', 'ءً مُّ', ['bighunnah']],
  ['iqlab', 'مُنْبَ', ['iqlab']],
  ['ikhfa', 'مِنْ كَ', ['ikhfa']],
  ['izhar', 'مِنْ عَ', []],
  ['tanwin akhir', 'بَةٌ', []],
]) test(nama, () => { assert.deepEqual([...new Set(warna(s))], hasil); assert.equal(utuh(s), s); });
