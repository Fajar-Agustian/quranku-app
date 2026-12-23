// Kunci waktu sholat: aplikasi pilihan ditahan sampai sholat ditandai.
import { sebut, waktuSholat } from './sholat.js';
import { centang } from './ceklis.js';
import { oc } from './oc.js';
const app = document.getElementById('app');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const K = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.Kunci : null;
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const data = () => baca('kunci', { aktif: false, apps: [], selesai: 0, tunda: 0, sudah: 0, lewat: 0 });
export async function sinkron(ubah = {}) {
  const d = { ...data(), ...ubah };
  try { localStorage.setItem('kunci', JSON.stringify(d)); } catch {}
  const l = baca('lokasi', { lat: -6.2, lng: 106.82 });
  const semua = Array.from({ length: 32 }, (_, i) => waktuSholat(new Date(Date.now() + (i - 1) * 864e5), l.lat, l.lng)).flat();
  const jadwal = semua.slice(0, -1).map(([nama, t], i) => ({ nama, mulai: t.getTime(), akhir: semua[i + 1][1].getTime() })).filter(w => w.nama !== 'Terbit');
  await K()?.simpan({ data: JSON.stringify({ ...d, jadwal }) });
}
export async function cekKunci() {
  const P = K(); if (!P) return;
  const s = await P.status(), lama = document.querySelector('.kunci');
  if (lama && s.nama) return;
  lama?.remove();
  if (!s.nama) return;
  const layar = el('div', 'kunci baru'), kotak = el('div');
  const pilih = async ubah => { await sinkron(ubah); layar.remove(); };
  kotak.append(oc('mungil', false, 'doa'), el('h2', null, `Waktunya sholat ${sebut(s.nama, new Date(s.mulai))}`), el('p', null, 'Aplikasi pilihanmu ditahan dulu sampai kamu sholat.'),
    tombol('lanjutkan', 'Sudah sholat', () => (centang(s.nama, true), pilih({ selesai: s.mulai, sudah: data().sudah + 1 }))),
    tombol('pil', 'Ingatkan 10 menit lagi', () => pilih({ tunda: Date.now() + 6e5 })),
    tombol('', 'Lewati darurat', () => confirm('Lewati kunci kali ini? Akan dicatat sebagai dilewati.') && pilih({ selesai: s.mulai, lewat: data().lewat + 1 })));
  layar.append(kotak); document.body.append(layar);
}
export async function halamanKunci() {
  const P = K(), d = data();
  const hal = el('div', 'hkunci'), balik = tombol('bundar', '‹', () => history.back()); balik.ariaLabel = 'Kembali';
  const angka = el('div', 'dua');
  for (const [n, t] of [[d.sudah, 'Ditandai sholat'], [d.lewat, 'Dilewati']]) { const x = el('div'); x.append(el('b', null, n), el('small', null, t)); angka.append(x); }
  hal.append(balik, el('h1', null, 'Kunci Sholat'), el('p', 'ket', 'Aplikasi ditahan saat waktu sholat, sampai kamu menandainya.'));
  app.replaceChildren(hal);
  if (!P) return hal.append(angka, el('p', 'galat', 'Fitur ini hanya berjalan di APK Android.'));
  const { izin } = await P.status(), { apps } = await P.daftarApp();
  if (location.hash !== '#/kunci') return;
  const saklar = (teks, nilai, ubah) => { const l = el('label', 'set', teks), c = el('input', 'saklar'); c.type = 'checkbox'; c.checked = nilai; c.onchange = () => ubah(c.checked); l.append(c); return l; };
  const utama = el('section', 'grup');
  utama.append(saklar('Aktifkan kunci', d.aktif, v => sinkron({ aktif: v })));
  if (!izin) utama.append(tombol('beri', 'Beri izin Aksesibilitas', () => {
    if (confirm('Quranku hanya melihat nama aplikasi yang dibuka, tidak membaca isi layar. Buka pengaturan Aksesibilitas, lalu nyalakan "Kunci Sholat Quranku".')) P.bukaIzin();
  }));
  const pilih = new Set(d.apps), daftar = el('section', 'grup'), cari = el('input', 'cari'), bagian = el('div'), mode = el('div', 'segmen'), jumlah = el('p', 'judul');
  const hitung = () => { jumlah.textContent = `${pilih.size} aplikasi dipilih`; };
  cari.type = 'search'; cari.placeholder = 'Cari aplikasi';
  const urut = Object.entries(apps).sort((a, b) => pilih.has(b[0]) - pilih.has(a[0]) || a[1].localeCompare(b[1]));
  for (const [id, nama] of urut) daftar.append(saklar(nama, pilih.has(id), v => { v ? pilih.add(id) : pilih.delete(id); hitung(); sinkron({ apps: [...pilih] }); }));
  cari.oninput = () => { for (const l of daftar.children) l.hidden = !l.textContent.toLowerCase().includes(cari.value.toLowerCase()); };
  bagian.append(jumlah, cari, daftar); hitung();
  const atur = semua => { bagian.hidden = semua; [...mode.children].forEach((b, i) => b.classList.toggle('aktif', (i === 0) === semua)); };
  for (const [teks, semua] of [['Semua aplikasi', true], ['Pilih sendiri', false]]) mode.append(tombol('', teks, () => { atur(semua); sinkron({ semua }); }));
  atur(!!d.semua);
  hal.append(utama, angka, el('p', 'judul', 'Yang dikunci'), mode, bagian, el('p', 'ket', 'Telepon, pesan, pengaturan, dan layar utama tetap bisa dibuka. Sedang haid atau berhalangan? Matikan kuncinya.'));
}
