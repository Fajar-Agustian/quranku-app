// Streak api: abu sebelum membaca hari ini, menyala sesudahnya.
import { megah } from './megah.js';
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const TINGKAT = [[1, 'Percikan', '#ff7a00', '#ffd23f'], [7, 'Nyala', '#ff4e00', '#ffb000'], [14, 'Kobar', '#e5162f', '#ff7a3d'], [30, 'Pelita', '#c9126b', '#ff7d9c'], [60, 'Cahaya', '#7b1fd1', '#f26bff'], [100, 'Samudra', '#0757d8', '#2ee6ff'], [180, 'Bintang', '#3b1cb8', '#9b8cff'], [365, 'Purnama', '#b97800', '#ffe66b'], [500, 'Meteor', '#d9003d', '#ff9a00'], [750, 'Komet', '#00806f', '#4dffb5'], [1000, 'Aurora', '#0077a8', '#5dffc9'], [1500, 'Nebula', '#4a0fa8', '#ff5fd2'], [2000, 'Galaksi', '#14127a', '#4fa8ff'], [3000, 'Supernova', '#a30026', '#ffc23c'], [4000, 'Zamrud', '#00614a', '#7dff9a'], [5000, 'Safir', '#06308f', '#58c4ff'], [6000, 'Yaqut', '#7a0038', '#ff4f81'], [7500, 'Mutiara', '#5f7fa6', '#e8f6ff'], [10000, 'Cahaya Abadi', '#ff6a00', '#fff1a8']];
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
  if (!mati && luar) d.dataset.luar = luar;
  const g = `ga${++urut}`;
  d.innerHTML = `<svg viewBox="0 0 100 120" aria-hidden="true">
<defs><linearGradient id="${g}" x1="0" y1="1" x2="0" y2="0"><stop offset=".15" stop-color="${luar}"/><stop offset=".95" stop-color="${dalam}"/></linearGradient><linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dalam}"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
<path class="l1" fill="${mati ? luar : `url(#${g})`}" d="M50 6C58 28 84 42 82 76C80 101 66 112 50 112S20 101 18 76C17 58 27 48 33 36C36 48 41 52 45 54C40 36 43 20 50 6Z"/>
<path class="l2" fill="url(#${g}b)" d="M52 42C58 58 72 66 70 85C68 101 60 108 50 108S31 101 30 86C30 72 39 66 43 57C45 66 49 69 52 70C49 60 49 52 52 42Z"/>
<path class="l3" fill="#fff6d5" d="M50 72C55 83 62 87 61 96C60 103 55 106 50 106S40 103 39 96C39 87 46 82 50 72Z"/></svg>`;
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
