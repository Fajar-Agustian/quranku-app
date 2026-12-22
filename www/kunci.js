// Kunci waktu sholat: aplikasi pilihan ditahan sampai sholat ditandai.
import { waktuSholat } from './sholat.js';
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
  kotak.append(oc('mungil', false, 'doa'), el('h2', null, `Waktunya sholat ${s.nama} 🕌`), el('p', null, 'Aplikasi pilihanmu ditahan dulu sampai kamu sholat.'),
    tombol('lanjutkan', 'Sudah sholat', () => (centang(s.nama, true), pilih({ selesai: s.mulai, sudah: data().sudah + 1 }))),
    tombol('pil', 'Ingatkan 10 menit lagi', () => pilih({ tunda: Date.now() + 6e5 })),
    tombol('', 'Lewati darurat', () => confirm('Lewati kunci kali ini? Akan dicatat sebagai dilewati.') && pilih({ selesai: s.mulai, lewat: data().lewat + 1 })));
  layar.append(kotak); document.body.append(layar);
}
export async function halamanKunci() {
  const P = K(), d = data();
  app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = '#/atur'), el('h1', null, 'Kunci Waktu Sholat'),
    el('p', 'sub', `Ditandai sholat: ${d.sudah} · Dilewati: ${d.lewat}`));
  if (!P) return app.append(el('p', 'galat', 'Fitur ini hanya berjalan di APK Android.'));
  const { izin } = await P.status(), { apps } = await P.daftarApp();
  if (location.hash !== '#/kunci') return;
  const nyala = el('label', 'set', 'Aktifkan kunci'), c = el('input', 'saklar'); c.type = 'checkbox'; c.checked = d.aktif;
  c.onchange = () => sinkron({ aktif: c.checked }); nyala.append(c);
  const tombolIzin = tombol('pil', izin ? 'Izin aktif ✓' : 'Beri izin Aksesibilitas', () => {
    if (confirm('Quranku hanya melihat nama aplikasi yang dibuka, tidak membaca isi layar. Buka pengaturan Aksesibilitas, lalu nyalakan "Kunci Sholat Quranku".')) P.bukaIzin();
  });
  const semua = el('label', 'set', 'Kunci semua aplikasi'), sk = el('input', 'saklar'); sk.type = 'checkbox'; sk.checked = !!d.semua;
  sk.onchange = () => sinkron({ semua: sk.checked }); semua.append(sk);
  app.append(nyala, semua, el('p', 'sub', 'Telepon, pesan, pengaturan, dan layar utama tetap bisa dibuka untuk keadaan darurat.'), tombolIzin, el('p', 'sub', 'Sedang haid atau berhalangan? Matikan dulu saklarnya.'), el('p', 'judul', 'Atau pilih aplikasi tertentu'));
  const pilih = new Set(d.apps);
  for (const [id, nama] of Object.entries(apps).sort((a, b) => a[1].localeCompare(b[1]))) {
    const l = el('label', 'set', nama), k = el('input'); k.type = 'checkbox'; k.checked = pilih.has(id);
    k.onchange = () => { k.checked ? pilih.add(id) : pilih.delete(id); sinkron({ apps: [...pilih] }); };
    l.append(k); app.append(l);
  }
}
