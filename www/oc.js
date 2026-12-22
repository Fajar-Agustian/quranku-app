// Teman: api menyala, pengganti maskot.
import { api, tingkat } from './api.js';
export function oc(kelas = '') {
  const d = document.createElement('div'); d.className = `oc ${kelas}`; d.append(api(tingkat(1))); return d;
}
