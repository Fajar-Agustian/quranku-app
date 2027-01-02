// Menu dzikir dan mode fokus: satu bacaan per layar. Hitungan kembali nol tiap ganti hari.
import { KUMPULAN } from './dzikir-data.js';
const app = document.getElementById('app');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const muat = async n => { const r = await fetch(`data/${n}.json`); if (!r.ok) throw new Error(n); return r.json(); };
const hariIni = () => new Date().toDateString();
const baca = () => { try { return JSON.parse(localStorage.getItem('dzikir')) ?? {}; } catch { return {}; } };

const tersimpan = id => { const s = baca().urut?.[id]; return s?.hari === hariIni() ? s.hitung : {}; };
// Satu kumpulan dipecah menjadi langkah-langkah, satu bacaan tiap langkah.
const langkah = k => k.daftar.flatMap((d, no) => d.bagian.map((x, i) => ({ ...x, kunci: `${no}.${i}`, no, judul: d.judul, doa: d.doa, catatan: d.catatan, ke: i + 1, dari: d.bagian.length })));
const kemajuan = id => { const h = tersimpan(id), l = langkah(KUMPULAN[id]); return { selesai: l.filter(x => (h[x.kunci] || 0) >= x.kali).length, total: l.length }; };
const cincin = (selesai, total) => { const c = el('i', 'dzcincin', selesai === total ? '✓' : ''); c.style.setProperty('--p', `${selesai / total * 100}%`); return c; };
const saran = () => { const j = new Date().getHours(); return j >= 4 && j < 11 ? 'pagi' : j >= 15 && j < 19 ? 'petang' : 'sholat'; };

export function menuKumpulan() {
  const menu = el('div', 'dzmenu'), utama = saran();
  for (const id of [utama, ...Object.keys(KUMPULAN).filter(x => x !== utama)]) {
    const k = KUMPULAN[id], { selesai, total } = kemajuan(id), tombol = el('button', id === utama ? 'dzutama' : 'dzkecil');
    tombol.style.setProperty('--w', k.warna);
    const i = el('i', 'dzikon', k.ikon); i.setAttribute('aria-hidden', 'true');
    const ket = selesai === total ? 'Selesai hari ini' : selesai ? `${selesai} dari ${total} selesai` : `${total} bacaan`;
    tombol.append(i, el('b', null, k.judul), el('small', null, ket));
    if (id === utama) tombol.append(el('span', 'dzmulai', selesai === total ? 'Baca lagi' : selesai ? 'Lanjutkan' : 'Mulai'), cincin(selesai, total));
    tombol.onclick = () => location.hash = `#/dzikir/${id}`; menu.append(tombol);
  }
  return menu;
}

export function bacaKumpulan(id) {
  const k = KUMPULAN[id], daftar = langkah(k), hitung = tersimpan(id);
  // Data lain di kunci "dzikir" (penghitung dan dzikir buatan sendiri) ikut dipertahankan.
  const tulis = () => {
    const data = baca();
    try { localStorage.setItem('dzikir', JSON.stringify({ ...data, urut: { ...data.urut, [id]: { hari: hariIni(), hitung } } })); } catch {}
  };
  const n = x => Number(hitung[x.kunci]) || 0, penuh = x => n(x) >= x.kali;
  const tombol = (c, teks, label, aksi) => { const t = el('button', c, teks); if (label) t.ariaLabel = label; t.onclick = aksi; return t; };

  const layar = el('div', 'dzfokus'), atas = el('header'), judul = el('div'), posisi = el('small'), garis = el('progress'), isi = el('div', 'dzisi'), bawah = el('footer');
  layar.style.setProperty('--w', k.warna);
  judul.append(el('b', null, k.judul), posisi);
  const ulang = () => { if (!confirm('Ulangi dari awal?')) return; for (const key of Object.keys(hitung)) delete hitung[key]; tulis(); tampil(0); };
  atas.append(tombol('dzbulat', '‹', 'Kembali', () => location.hash = '#/dzikir'), judul, tombol('dzbulat', '↺', 'Ulang dari awal', ulang));
  const hitungan = tombol('dzbesar', null, null, () => {
    const x = daftar[kini];
    if (penuh(x)) return maju();
    hitung[x.kunci] = n(x) + 1; tulis(); gambar();
    if (!penuh(x)) return;
    if (x.kali > 1) window.Capacitor?.Plugins?.Haptics?.impact({ style: 'HEAVY' }).catch(() => {});
    const saatIni = kini;
    setTimeout(() => { if (layar.isConnected && kini === saatIni) maju(); }, 550);
  });
  const sebelum = tombol('dzbulat', '‹', 'Bacaan sebelumnya', () => tampil(kini - 1));
  const sesudah = tombol('dzbulat', '›', 'Bacaan berikutnya', () => tampil(kini + 1));
  bawah.append(sebelum, hitungan, sesudah);
  // Tampilan bacaan: ukuran huruf, latin, arti, dan lompat ke doa.
  const atur = { skala: 1, latin: true, arti: true, ...baca().tampilan };
  const pakai = () => {
    layar.style.setProperty('--dz', atur.skala);
    layar.classList.toggle('tanpa-latin', !atur.latin); layar.classList.toggle('tanpa-arti', !atur.arti);
    try { localStorage.setItem('dzikir', JSON.stringify({ ...baca(), tampilan: atur })); } catch {}
  };
  const alat = el('div', 'dzalat');
  const huruf = n => { atur.skala = Math.min(1.6, Math.max(.8, +(atur.skala + n).toFixed(1))); pakai(); };
  const sakelar = (teks, k) => { const t = tombol('', teks, null, () => { atur[k] = !atur[k]; t.ariaPressed = atur[k]; pakai(); }); t.ariaPressed = atur[k]; return t; };
  alat.append(tombol('', 'A−', 'Perkecil huruf', () => huruf(-.2)), tombol('', 'A+', 'Perbesar huruf', () => huruf(.2)), sakelar('Latin', 'latin'), sakelar('Arti', 'arti'));
  const awalDoa = daftar.findIndex(x => x.doa);
  if (awalDoa >= 0) alat.append(tombol('', 'Ke doa', null, () => tampil(awalDoa)));
  pakai();
  layar.append(atas, garis, alat, isi, bawah);
  // Layar tetap menyala selama membaca (bila HP mendukung).
  let kunci;
  const jaga = async () => { try { kunci = await navigator.wakeLock?.request('screen'); } catch {} };
  const lihat = () => { if (!document.hidden && layar.isConnected) jaga(); };
  jaga(); document.addEventListener('visibilitychange', lihat);
  addEventListener('hashchange', () => { document.removeEventListener('visibilitychange', lihat); kunci?.release().catch(() => {}); }, { once: true });
  app.replaceChildren(layar);

  let kini = 0;
  const maju = () => {
    if (kini < daftar.length - 1) return tampil(kini + 1);
    const sisa = daftar.findIndex(x => !penuh(x));
    sisa < 0 ? tamat() : tampil(sisa);
  };
  const gambar = () => {
    const x = daftar[kini], selesai = daftar.filter(penuh).length;
    garis.max = daftar.length; garis.value = selesai;
    hitungan.style.setProperty('--p', `${n(x) / x.kali * 100}%`);
    hitungan.classList.toggle('penuh', penuh(x));
    hitungan.replaceChildren(el('b', null, penuh(x) ? '✓' : x.kali > 1 ? n(x) : 'Baca'), el('small', null, penuh(x) ? 'Lanjut' : x.kali > 1 ? `dari ${x.kali}` : 'ketuk selesai'));
  };
  const tampil = i => {
    kini = Math.min(Math.max(i, 0), daftar.length - 1);
    const x = daftar[kini], ar = el('p', 'arab', x.ar ?? '…'), arti = el('p', 'dzarti', x.arti), chip = el('div', 'dzchip');
    ar.lang = 'ar'; ar.dir = 'rtl';
    chip.append(el('span', null, x.judul ?? `Dzikir ${x.no + 1}${x.dari > 1 ? ` · ${x.ke} dari ${x.dari}` : ''}`), el('span', null, `${x.kali}×`));
    const kotak = el('div');
    kotak.append(chip);
    if (x.catatan) kotak.append(el('p', 'dzcatatan', x.catatan));
    kotak.append(ar, el('p', 'dzlatin', x.latin), arti);
    isi.replaceChildren(kotak); isi.scrollTop = 0;
    posisi.textContent = `${kini + 1} dari ${daftar.length}`;
    sebelum.disabled = kini === 0; sesudah.disabled = kini === daftar.length - 1;
    bawah.hidden = false;
    gambar();
    if (x.surah) isiSurah(x, ar, arti);
  };
  const tamat = () => {
    const kotak = el('div', 'dztamat');
    kotak.append(el('i', null, '✓'), el('h2', null, 'Alhamdulillah'), el('p', null, `${k.judul} selesai dibaca.`), tombol('dzutamabtn', 'Selesai', null, () => location.hash = '#/dzikir'));
    isi.replaceChildren(kotak); bawah.hidden = true; posisi.textContent = 'Selesai'; garis.value = garis.max = daftar.length;
  };
  const awal = daftar.findIndex(x => !penuh(x));
  tampil(Math.max(awal, 0));
  if (awal < 0) tamat();
}

// Teks ayat dan terjemahan selalu dari data aplikasi, tidak diketik ulang.
async function isiSurah(x, ar, arti) {
  try {
    const s = await muat(x.surah);
    let ayat = x.ayat ? [s.ayat[x.ayat - 1]] : s.ayat;
    if (x.potong) ayat = ayat.map(([a, t]) => [a.split(' ').slice(...x.potong).join(' '), `Arti ayat lengkap: ${t}`]);
    const nomor = i => String(x.ayat ?? i + 1).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    const basmalah = x.ayat ? '' : `${(await muat(1)).ayat[0][0]}\n`;
    ar.textContent = basmalah + ayat.map(([a], i) => x.potong ? a : `${a} ﴿${nomor(i)}﴾`).join(' ');
    arti.textContent = ayat.map(([, t]) => t).join(' ');
  } catch { ar.textContent = ''; arti.textContent = 'Teks ayat belum tersedia. Jalankan "npm run data" lalu buka lagi.'; }
}
