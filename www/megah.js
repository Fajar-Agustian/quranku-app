// Panggung api: satu api besar dengan pendar lembut sesuai warna tingkat.
import { api, tingkat } from './api.js';
export function megah(n) {
  const t = tingkat(n), p = document.createElement('div');
  p.className = 'megah'; p.append(api(t));
  return p;
}
