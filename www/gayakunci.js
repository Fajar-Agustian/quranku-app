// Lima gaya layar kunci. Mode ketat hanya menyisakan tombol sumpah.
import { sebut, waktuSholat } from './sholat.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
export const GAYA = { klasik: 'Klasik', tasbih: 'Tasbih', mundur: 'Hitung mundur', jadwal: 'Jadwal hari ini', ayat: 'Ayat pengingat' };
// Ayat pilihan tentang sholat, sabar, dan dzikir (diacak, ganti tiap 10 detik).
const AYAT = [[2, 43], [2, 45], [2, 152], [2, 153], [2, 186], [2, 238], [2, 286], [4, 103], [11, 114], [13, 28], [14, 40], [17, 78], [17, 79], [20, 14], [20, 132], [29, 45], [31, 17], [39, 53], [62, 9], [62, 10], [65, 3], [94, 5], [94, 6]];
const acak = () => AYAT.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const jam = t => t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
export function layarKunci({ gaya, ketat, nama, mulai, sudah, nanti, darurat }) {
  let lok = { lat: -6.2, lng: 106.82 };
  try { lok = JSON.parse(localStorage.getItem('lokasi')) ?? lok; } catch {}
  const awal = new Date(mulai), akhir = [0, 1].flatMap(i => waktuSholat(new Date(mulai + i * 864e5), lok.lat, lok.lng)).find(w => w[1] > mulai + 6e4)[1];
  const layar = el('div', 'kunci gk'), isi = el('div', 'gkisi'), aksi = el('div', 'gkaksi');
  const merek = el('div', 'gkmerek');
  merek.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 7C9 5 6 5 3 6v13c3-1 6-1 9 1 3-2 6-2 9-1V6c-3-1-6-1-9 1zm0 0v13"/></svg>'; merek.append('Quranku');
  const judul = el('div', 'gkjudul'); judul.append(el('span', 'gkchip', `Waktu sholat • ${jam(waktuSholat(awal, lok.lat, lok.lng).find(w => w[0] === nama)?.[1] ?? awal)}`), el('h2', null, sebut(nama, awal)));
  layar.dataset.gaya = gaya ?? 'klasik';
  const sisa = el('b', 'gkjam'), cincin = el('div', 'gkcincin');
  const detak = () => {
    const s = Math.max(Math.floor((akhir - Date.now()) / 1000), 0), dua = n => String(n).padStart(2, '0');
    sisa.textContent = `${Math.floor(s / 3600)}:${dua(Math.floor(s / 60) % 60)}:${dua(s % 60)}`;
    cincin.style.setProperty('--p', `${Math.min(Math.max((Date.now() - mulai) / (akhir - mulai), 0), 1) * 100}%`);
    if (layar.isConnected) setTimeout(detak, 1000);
  };
  const bulat = () => { const d = el('div'); d.append(el('small', null, 'Sisa waktu'), sisa, el('small', null, `sampai ${jam(akhir)}`)); cincin.append(d); return cincin; };
  if (gaya === 'mundur') isi.append(bulat());
  else if (gaya === 'tasbih') {
    const dzikir = ['Astaghfirullah', 'Subhanallah', 'Alhamdulillah', 'Allahu akbar'];
    const b = el('button', 'gktasbih'), teks = el('span'), angka = el('b'); let n = 0;
    const tulis = () => { const k = Math.min(Math.floor(n / 3), 3); b.style.setProperty('--p', `${n / 12 * 100}%`); teks.textContent = dzikir[k]; angka.textContent = n >= 12 ? 'Selesai' : n % 3; };
    b.onclick = () => { if (n < 12) { n++; navigator.vibrate?.(15); tulis(); } };
    tulis(); b.append(teks, angka, el('small', null, 'Ketuk untuk menghitung')); isi.append(b);
  } else if (gaya === 'jadwal') {
    const d = el('div', 'gkdaftar');
    for (const [n, t] of waktuSholat(awal, lok.lat, lok.lng)) if (n !== 'Terbit') {
      const r = el('div', n === nama ? 'kini' : ''); r.append(el('span', null, sebut(n, awal)), el('span', null, jam(t))); d.append(r);
    }
    isi.append(d);
  } else if (gaya === 'ayat') {
    const kartu = el('div', 'gkayat'); let antre = [];
    isi.append(kartu);
    // Teks ayat diambil dari data aplikasi, tidak diketik di sini.
    const ganti = async () => {
      if (!antre.length) antre = acak();
      const [s, a] = antre.pop();
      try {
        const d = await (await fetch(`data/${s}.json`)).json();
        const p = el('p', 'arab', d.ayat[a - 1][0]); p.lang = 'ar';
        kartu.replaceChildren(p, el('p', null, d.ayat[a - 1][1]), el('small', null, `QS ${d.nama} ${s}:${a}`));
        kartu.scrollTop = 0;
      } catch { kartu.replaceChildren(el('p', null, 'Data ayat belum tersedia.')); }
      // Berhenti sendiri saat layar kunci ditutup.
      setTimeout(() => layar.isConnected && ganti(), 10000);
    };
    ganti();
  } else {
    const k = el('div', 'gkkartu'); k.append(el('b', null, 'Berhenti sejenak'), el('p', null, 'Aplikasi pilihanmu menunggu. Sholat dulu, lalu lanjutkan.'), el('small', null, 'Sisa waktu'), sisa);
    isi.append(k);
  }
  const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; aksi.append(b); };
  tombol('gkutama', ketat ? 'Wallahi, saya sudah sholat' : 'Saya sudah sholat', sudah);
  if (ketat) aksi.append(el('small', null, 'Ini sumpah atas nama Allah. Tekan hanya jika benar sudah sholat.'));
  else { tombol('gknanti', 'Ingatkan 10 menit lagi', nanti); tombol('', 'Lewati darurat', darurat); }
  layar.append(merek, judul, isi, aksi); setTimeout(detak);
  return layar;
}
