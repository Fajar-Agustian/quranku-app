// Panggung api: makin tinggi tingkat, makin banyak lapisan cahaya.
import { api, tingkat } from './api.js';
const BATAS = [1, 7, 14, 30, 60, 100, 180, 365, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 7500, 10000];
const i = c => { const e = document.createElement('i'); e.className = c; return e; };
export const level = n => Math.max(0, BATAS.findLastIndex(b => n >= b));
export function megah(n) {
  const t = tingkat(n), p = document.createElement('div');
  p.className = 'megah';
  p.style.setProperty('--a', t[2]); p.style.setProperty('--b', t[3]);
  p.append(i('halo'), api(t));
  return p;
}
// Tanpa konfeti: warnanya saja yang jadi bintang.
export const hujan = () => i('hujan');
