// Streak api: abu sebelum membaca hari ini, menyala sesudahnya.
import { megah } from './megah.js';
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const TINGKAT = [[1, 'Percikan', '#f5a800', '#ffd84d'], [7, 'Nyala', '#f26a00', '#ffb02e'], [14, 'Kobar', '#e0261b', '#ff8a1f'], [30, 'Pelita', '#d81b60', '#ffb300'], [60, 'Cahaya', '#8e24aa', '#ff6ec7'], [100, 'Samudra', '#0d67d6', '#3fd6ff'], [180, 'Bintang', '#4a22c9', '#b07cff'], [365, 'Purnama', '#f59e0b', '#fde047'], [500, 'Meteor', '#ff3d00', '#ffea00'], [750, 'Komet', '#00897b', '#b2ff59'], [1000, 'Aurora', '#00bfa5', '#d500f9'], [1500, 'Nebula', '#4a148c', '#ff4081'], [2000, 'Galaksi', '#1a237e', '#7c4dff'], [3000, 'Supernova', '#d50000', '#fff176'], [4000, 'Zamrud', '#00695c', '#69f0ae'], [5000, 'Safir', '#0d47a1', '#40c4ff'], [6000, 'Yaqut', '#880e4f', '#ff5252'], [7500, 'Mutiara', '#6fa8dc', '#d6ecff'], [10000, 'Cahaya Abadi', '#ff8f00', '#ffffff']];
const hariDari = () => { try { const h = JSON.parse(localStorage.getItem('hari')); return Array.isArray(h) ? h : []; } catch { return []; } };
const kunci = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function data() {
  const h = new Set(hariDari()), d = new Date(), sudah = h.has(kunci(d));
  if (!sudah) d.setDate(d.getDate() - 1);
  let kini = 0; while (h.has(kunci(d))) { kini++; d.setDate(d.getDate() - 1); }
  const waktu = [...h].map(s => { const [y, m, t] = String(s).split('-').map(Number); return Date.UTC(y, m - 1, t) / 864e5; }).sort((a, b) => a - b);
  let panjang = 0, n = 0; waktu.forEach((w, i) => { n = i && w - waktu[i - 1] === 1 ? n + 1 : 1; panjang = Math.max(panjang, n); });
  return { kini, sudah, panjang, total: h.size };
}
export const tingkat = n => TINGKAT.findLast(t => n >= t[0]) ?? TINGKAT[0];
let urut = 0;
export function api([, , luar, dalam], mati) {
  const d = el('div', `api${mati ? ' mati' : ''}`);
  if (!mati && luar) d.style.setProperty('--nyala', luar);
  const g = `ga${++urut}`;
  d.innerHTML = `<svg viewBox="0 0 100 120" aria-hidden="true">
<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${luar}"/><stop offset=".55" stop-color="${luar}"/><stop offset="1" stop-color="${dalam}"/></linearGradient></defs>
<path class="l1" fill="${mati ? luar : `url(#${g})`}" d="M54 4C58 22 70 30 76 43C78 39 79 35 78 30C89 43 93 59 91 74C88 99 72 114 50 114S11 98 10 75C9 60 16 47 24 39C24 47 27 53 32 55C28 34 42 22 54 4Z"/>
<path class="l2" fill="${dalam}" d="M51 40C55 55 73 65 73 86C73 101 63 111 50 111S27 101 27 87C27 76 32 69 39 63C39 70 42 74 46 75C42 62 45 50 51 40Z"/>
<path class="l3" fill="#fffbe8" d="M50 70C54 82 64 88 63 98C62 106 57 110 50 110S38 106 37 98C37 89 46 81 50 70Z"/></svg>`;
  return d;
}
export function kartu() {
  const s = data(), b = el('button', 'apikartu'), t = el('span');
  t.append(el('b', null, s.kini), el('strong', null, 'hari beruntun'), el('small', null, s.sudah ? tingkat(s.kini)[1] : 'Baca Al-Qur’an untuk menyalakan'));
  b.append(api(tingkat(s.kini), !s.sudah), t); b.onclick = () => location.hash = '#/streak';
  return b;
}
export function halamanStreak() {
  const s = data(), kembali = el('button', 'pil balik', '‹ Kembali'), lanjut = TINGKAT.find(t => t[0] > s.kini);
  kembali.onclick = () => location.hash = '#/beranda';
  app.replaceChildren(kembali, el('h1', null, 'Streak'), megah(Math.max(s.kini, 1)), kartu());
  if (lanjut) { const bar = el('progress'); bar.max = lanjut[0]; bar.value = s.kini; app.append(el('p', 'judul', `${lanjut[0] - s.kini} hari lagi menuju ${lanjut[1]}`), bar); }
  const angka = el('div', 'angka');
  for (const [n, k] of [[s.panjang, 'Terpanjang'], [s.total, 'Hari membaca']]) { const d = el('div'); d.append(el('b', null, n), el('small', null, k)); angka.append(d); }
  const kisi = el('div', 'kisi');
  for (const t of TINGKAT) {
    const d = el('div', t === tingkat(s.kini) && s.kini ? 'kini' : ''), buka = s.panjang >= t[0];
    d.append(api(t, !buka), el('b', null, t[1]), el('small', null, buka ? `${t[0]} hari · terbuka` : `${t[0]} hari · terkunci`)); kisi.append(d);
  }
  app.append(angka, el('p', 'judul', 'Tingkat api'), kisi);
}
