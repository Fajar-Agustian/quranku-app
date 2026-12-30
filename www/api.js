// Streak api: abu sebelum membaca hari ini, menyala sesudahnya.
import { megah } from './megah.js';
import { minggu } from './runtun.js';
import { hitung, celah, sisaJatah, JATAH } from './pulih.js';
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const TINGKAT = [[1, 'Percikan', '#f5a800', '#ffd84d'], [7, 'Nyala', '#f26a00', '#ffb02e'], [14, 'Kobar', '#e0261b', '#ff8a1f'], [30, 'Pelita', '#d81b60', '#ffb300'], [60, 'Cahaya', '#8e24aa', '#ff6ec7'], [100, 'Samudra', '#0d67d6', '#3fd6ff'], [180, 'Bintang', '#4a22c9', '#b07cff'], [365, 'Purnama', '#f59e0b', '#fde047'], [500, 'Meteor', '#ff3d00', '#ffea00'], [750, 'Komet', '#00897b', '#b2ff59'], [1000, 'Aurora', '#00bfa5', '#d500f9'], [1500, 'Nebula', '#4a148c', '#ff4081'], [2000, 'Galaksi', '#1a237e', '#7c4dff'], [3000, 'Supernova', '#d50000', '#fff176'], [4000, 'Zamrud', '#00695c', '#69f0ae'], [5000, 'Safir', '#0d47a1', '#40c4ff'], [6000, 'Yaqut', '#880e4f', '#ff5252'], [7500, 'Mutiara', '#6fa8dc', '#d6ecff'], [10000, 'Cahaya Abadi', '#ff8f00', '#ffffff']];
const daftar = k => { try { const h = JSON.parse(localStorage.getItem(k)); return Array.isArray(h) ? h : []; } catch { return []; } };
const jatah = () => { try { return JSON.parse(localStorage.getItem('jatah')); } catch { return null; } };
export const data = () => hitung(daftar('hari'), daftar('pulih'));
function pulihkan() {
  const c = celah(daftar('hari'), daftar('pulih')), sisa = sisaJatah(jatah()), d = new Date();
  if (!c.length || sisa < 1) return;
  try {
    localStorage.setItem('pulih', JSON.stringify([...daftar('pulih'), ...c]));
    localStorage.setItem('jatah', JSON.stringify({ bulan: `${d.getFullYear()}-${d.getMonth() + 1}`, pakai: JATAH - sisa + 1 }));
  } catch { return; }
  window.Capacitor?.Plugins?.Haptics?.impact({ style: 'MEDIUM' }).catch(() => {});
  halamanStreak();
}
function kartuPulih() {
  const c = celah(daftar('hari'), daftar('pulih')), sisa = sisaJatah(jatah()), k = el('section', `pulih${c.length ? ' padam' : ''}`);
  k.append(el('b', null, c.length ? 'Apimu padam' : 'Pemulihan streak'),
    el('small', null, c.length ? `${c.length} hari terlewat. Pulihkan agar streak tersambung lagi.` : `Bisa dipakai bila terlewat paling lama 3 hari.`),
    el('span', 'sisa', `${sisa} dari ${JATAH} tersisa bulan ini`));
  if (c.length) { const t = el('button', null, sisa ? 'Pulihkan streak' : 'Jatah bulan ini habis'); t.disabled = !sisa; t.onclick = pulihkan; k.append(t); }
  return k;
}
export const tingkat = n => TINGKAT.findLast(t => n >= t[0]) ?? TINGKAT[0];
// Bentuk api makin banyak lidahnya seiring tingkat.
const BENTUK = [
  'M46 8C58 26 86 52 86 80C86 101 70 114 50 114S14 101 14 80C14 56 40 40 46 8Z',
  'M44 8C54 22 62 34 63 46C70 45 74 40 77 34C80 50 88 64 88 80C88 101 71 114 50 114S12 101 12 80C12 54 40 36 44 8Z',
  'M46 6C55 20 58 32 60 44C68 40 74 34 80 28C78 46 89 62 89 80C89 101 71 114 50 114S11 101 11 80C11 62 20 52 18 34C26 40 31 47 34 50C36 34 46 24 46 6Z',
  'M50 4C56 17 55 29 59 40C64 36 66 29 68 22C74 32 72 43 74 52C78 50 82 45 84 39C86 54 90 66 90 80C90 101 72 114 50 114S10 101 10 80C10 64 17 54 15 40C21 44 24 50 28 53C28 40 30 32 30 24C37 32 39 41 41 45C43 30 52 20 50 4Z'
];
export function api([hari, , luar, dalam], mati) {
  const d = el('div', `api${mati ? ' mati' : ''}`);
  if (!mati) d.style.setProperty('--nyala', luar);
  const i = TINGKAT.findIndex(t => t[0] === hari), bentuk = BENTUK[Math.min(i, 3)];
  const percik = i < 3 ? '' : `<circle class="p1" cx="22" cy="30" r="2.4" fill="${dalam}"/><circle class="p2" cx="80" cy="18" r="1.8" fill="${dalam}"/>`;
  d.innerHTML = `<svg viewBox="0 0 100 120" aria-hidden="true">
<path class="l1" fill="${luar}" d="${bentuk}"/>
<g transform="translate(9 22) scale(.82 .8)"><path class="l2" fill="${dalam}" d="${bentuk}"/></g>
<path class="l3" fill="#fff" d="M50 62C55 76 65 83 65 95C65 105 58 110 50 110S35 105 35 95C35 83 45 76 50 62Z"/>${percik}</svg>`;
  return d;
}
export function kartu() {
  const s = data(), b = el('button', 'apikartu'), t = el('span');
  t.append(el('b', null, s.kini), el('strong', null, 'hari beruntun'), el('small', null, s.sudah ? tingkat(s.kini)[1] : 'Baca Al-Qur’an untuk menyalakan'));
  b.append(api(tingkat(s.kini), !s.sudah), t); b.onclick = () => location.hash = '#/streak';
  return b;
}
export function halamanStreak() {
  const s = data(), t = tingkat(s.kini), kembali = el('button', 'pil balik', '‹ Kembali'), lanjut = TINGKAT.find(x => x[0] > s.kini);
  kembali.onclick = () => location.hash = '#/beranda';
  const atas = el('div', 'spanggung'), api1 = api(t, !s.sudah);
  atas.style.setProperty('--w', t[2]);
  atas.append(api1, el('b', null, s.kini), el('strong', null, 'hari beruntun'),
    el('small', null, s.sudah ? t[1] : 'Baca Al-Qur’an hari ini untuk menyalakan'), minggu());
  app.replaceChildren(kembali, el('h1', null, 'Streak'), atas, kartuPulih());
  if (lanjut) { const bar = el('progress', 'sbar'); bar.max = lanjut[0]; bar.value = s.kini; app.append(el('p', 'judul', `${lanjut[0] - s.kini} hari lagi menuju ${lanjut[1]}`), bar); }
  const angka = el('div', 'angka');
  for (const [n, k] of [[s.panjang, 'Terpanjang'], [s.total, 'Hari membaca']]) { const d = el('div'); d.append(el('b', null, n), el('small', null, k)); angka.append(d); }
  const kisi = el('div', 'kisi tingkatan');
  for (const x of TINGKAT) {
    const kini = x === t && s.kini > 0, buka = s.panjang >= x[0], d = el('div', kini ? 'kini' : buka ? '' : 'kunci-api');
    d.append(api(x, false), el('b', null, x[1]), el('small', null, `${x[0]} hari`),
      el('em', null, kini ? '✓ Api kamu sekarang' : buka ? '✓ Terbuka' : `🔒 ${x[0] - s.kini} hari lagi`));
    kisi.append(d);
  }
  app.append(angka, el('p', 'judul', 'Tingkat api'), el('p', 'sket', 'Api berganti warna dan bentuk seiring streak bertambah.'), kisi);
}
