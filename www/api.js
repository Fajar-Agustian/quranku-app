// Streak api: abu sebelum membaca hari ini, menyala sesudahnya.
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const TINGKAT = [[1, 'Percikan', '#f5a800', '#ffd84d'], [7, 'Nyala', '#f26a00', '#ffb02e'], [14, 'Kobar', '#e0261b', '#ff8a1f'], [30, 'Pelita', '#d81b60', '#ffb300'], [60, 'Cahaya', '#8e24aa', '#ff6ec7'], [100, 'Samudra', '#0d67d6', '#3fd6ff'], [180, 'Bintang', '#4a22c9', '#b07cff'], [365, 'Purnama', '#b8860b', '#ffe27a'], [500, 'Meteor', '#ff3d00', '#ffea00'], [750, 'Komet', '#00897b', '#b2ff59'], [1000, 'Aurora', '#00bfa5', '#d500f9'], [1500, 'Nebula', '#4a148c', '#ff4081'], [2000, 'Galaksi', '#1a237e', '#7c4dff'], [3000, 'Supernova', '#d50000', '#fff176'], [4000, 'Zamrud', '#00695c', '#69f0ae'], [5000, 'Safir', '#0d47a1', '#40c4ff'], [6000, 'Yaqut', '#880e4f', '#ff5252'], [7500, 'Mutiara', '#90a4ae', '#ffffff'], [10000, 'Cahaya Abadi', '#ff8f00', '#ffffff']];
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
const tingkat = n => TINGKAT.findLast(t => n >= t[0]) ?? TINGKAT[0];
export function api([, , luar, dalam], mati) {
  const d = el('div', `api${mati ? ' mati' : ''}`);
  if (!mati && luar) d.dataset.luar = luar;
  d.innerHTML = `<svg viewBox="0 0 100 120" aria-hidden="true">
<path class="l1" fill="${luar}" d="M50 6C58 28 84 42 82 76C80 101 66 112 50 112S20 101 18 76C17 58 27 48 33 36C36 48 41 52 45 54C40 36 43 20 50 6Z"/>
<path class="l2" fill="${dalam}" d="M52 42C58 58 72 66 70 85C68 101 60 108 50 108S31 101 30 86C30 72 39 66 43 57C45 66 49 69 52 70C49 60 49 52 52 42Z"/>
<path class="l3" fill="#fff6d5" d="M50 72C55 83 62 87 61 96C60 103 55 106 50 106S40 103 39 96C39 87 46 82 50 72Z"/>
<circle class="p1" cx="28" cy="40" r="2.5" fill="${dalam}"/><circle class="p2" cx="74" cy="34" r="2" fill="${dalam}"/></svg>`;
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
  app.replaceChildren(kembali, el('h1', null, 'Streak'), kartu());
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
