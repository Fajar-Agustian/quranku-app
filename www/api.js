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
// Satu siluet yang tenang. Tingkat tinggi menambah paling banyak dua lidah samping dan lingkar cahaya.
const UTAMA = 'M52 6C50 28 62 38 72 52C80 63 84 73 84 83C84 102 69 114 50 114S16 102 16 83C16 66 27 55 37 43C46 32 53 21 52 6Z';
const KIRI = 'M20 44C19 58 30 64 34 76C38 90 32 102 30 104C18 98 12 88 13 76C14 62 23 57 20 44Z';
const KANAN = 'M81 34C80 49 70 57 67 70C64 84 68 98 70 105C82 99 89 88 88 74C87 58 78 51 81 34Z';
let urut = 0;
export function api([hari, , luar, dalam], mati) {
  const d = el('div', `api${mati ? ' mati' : ''}`);
  if (!mati) d.style.setProperty('--nyala', luar);
  const i = TINGKAT.findIndex(t => t[0] === hari), g = `ga${++urut}`;
  const lingkar = i < 7 ? '' : `<circle cx="50" cy="70" r="48" fill="none" stroke="${luar}" style="stroke:${luar}" stroke-width="1.5" opacity=".45"/>`;
  d.innerHTML = `<svg viewBox="0 0 100 120" aria-hidden="true">
<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${luar}"/><stop offset="1" stop-color="${dalam}"/></linearGradient></defs>${lingkar}
${i > 1 ? `<path class="l1" fill="${luar}" d="${KANAN}"/>` : ''}${i > 3 ? `<path class="l1" fill="${luar}" d="${KIRI}"/>` : ''}
<path class="l1" fill="url(#${g})" d="${UTAMA}"/>
<g transform="translate(19 43) scale(.62)"><path class="l2" fill="${dalam}" d="${UTAMA}"/></g>
<g transform="translate(32.5 73.5) scale(.35)"><path class="l3" fill="#fff6d8" d="${UTAMA}"/></g></svg>`;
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
