import { cekVersi } from './pembaruan.js';
import { performa } from './performa.js';
import { halamanKunci, cekKunci, sinkron } from './kunci.js';
import * as ibadah from './ibadah.js';
import { halamanPanduan, terapkanTajwid } from './panduan.js';
import { perKata } from './perkata.js';
import './waqaf.js';
import { tajwid } from './tajwid.js';
import * as v2 from './v2.js';
import { pasangIkuti } from './ikuti.js';
import { sambut } from './sambutan.js';
import * as v3 from './v3.js';
import * as v4 from './v4.js';
import * as hafalan from './hafalan.js';
import { halamanStreak } from './api.js';
import { halamanHadits } from './hadits.js';
import * as daftarPutar from './playlist.js';
import { halamanAlat, kartuAlat } from './alat.js';
import { istimewa, akses, terapkanAkses } from './istimewa.js';
const app = document.getElementById('app'), lembar = document.getElementById('lembar');
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const atur = baca('atur', { skala: 1, tajwid: true, arti: true, gelap: false });
const tandai = new Set(baca('tandai', []));
let meta, saring = 'Semua';

const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const ikon = (d, label, aksi) => { const b = tombol('ikon', null, aksi); b.ariaLabel = label; b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`; return b; };
const angkaArab = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const posisi = (daftar, s, a) => daftar.filter(([x, y]) => x < s || (x === s && y <= a)).length;
const muat = async f => { const r = await fetch(`data/${f}.json`); if (!r.ok) throw new Error(f); return r.json(); };

function terapkan() {
  document.documentElement.style.setProperty('--skala', atur.skala);
  document.body.classList.toggle('polos', !atur.tajwid);
  document.body.classList.toggle('tanpa-arti', !atur.arti);
  document.body.classList.toggle('gelap', atur.gelap);
  simpan('atur', atur);
  performa(atur.performa);
}

function halamanDaftar() {
  const cari = el('input', 'cari'); cari.placeholder = 'Cari surah, arti, atau juz';
  const isi = el('div');
  const semua = {};
  const cariArti = async q => {
    const kotak = el('div'); kotak.append(el('p', 'judul', 'Mencari di terjemahan…')); isi.append(kotak);
    const hasil = []; let jumlah = 0;
    for (const s of meta.surah) {
      const d = semua[s.no] ??= await muat(s.no);
      if (!kotak.isConnected) return;
      d.ayat.forEach(([, arti], i) => { if (arti.toLowerCase().includes(q) && ++jumlah <= 50) hasil.push([s, i + 1, arti]); });
    }
    kotak.replaceChildren(el('p', 'judul', `Terjemahan: ${jumlah} ayat${jumlah > 50 ? ' (50 pertama)' : ''}`), ...hasil.map(([s, a, arti]) => {
      const b = tombol('baris hasil', null, () => location.hash = `#/${s.no}/${a}`), t = el('span', null, `${s.nama} : ${a}`);
      t.append(el('small', null, arti)); b.append(t); return b;
    }));
  };
  let tunda;
  const gambar = () => {
    clearTimeout(tunda);
    const teks = cari.value.trim().toLowerCase(), juz = teks.match(/^juz\s*(\d*)$/);
    if (juz || saring === '30 Juz') {
      const n = juz ? juz[1] : teks;
      isi.replaceChildren(...meta.juz.map(([s, a], i) => {
        const b = tombol('baris', null, () => location.hash = `#/${s}/${a}`), t = el('span', null, `Juz ${i + 1}`);
        t.append(el('small', null, `Mulai ${meta.surah[s - 1].nama} ayat ${a}`)); b.append(el('span', null, i + 1), t); return b;
      }).filter((_, i) => !n || String(i + 1) === n));
      return;
    }
    const q = cari.value.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (saring === 'Penanda') {
      const t = [...tandai].map(k => k.split(':').map(Number)).filter(([s, a]) => meta.surah[s - 1] && a).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
      isi.replaceChildren(...(t.length ? t.map(([s, a]) => tombol('baris', `${meta.surah[s - 1].nama} · ayat ${a}`, () => location.hash = `#/${s}/${a}`))
        : [el('p', 'galat', 'Belum ada penanda. Ketuk nomor ayat untuk menandai.')]));
      return;
    }
    isi.replaceChildren(...meta.surah.filter(s => saring === 'Semua' || (/mek|mak/i.test(s.turun) === (saring === 'Makkiyah'))).filter(s => String(s.no) === q || s.nama.toLowerCase().replace(/[^a-z0-9]/g, '').includes(q)).map(s => {
      const b = tombol('baris', null, () => location.hash = `#/${s.no}`);
      const t = el('span', null, s.nama); t.append(el('small', null, `${s.arti} · ${s.jumlah} ayat`));
      b.append(el('span', null, s.no), t, el('b', 'a', s.arab));
      return b;
    }));
    if (teks.length >= 3) tunda = setTimeout(() => cariArti(teks).catch(() => {}), 300);
  };
  cari.oninput = () => { gambar(); v2.animasikan(); };
  let akhir = baca('akhir');
  if (!meta.surah[akhir?.[0] - 1]) akhir = null;
  const saringan = el('div', 'chips saring');
  for (const n of ['Semua', '30 Juz', 'Makkiyah', 'Madaniyah', 'Penanda']) saringan.append(tombol(n === saring ? 'aktif' : '', n, e => {
    saring = n; saringan.querySelector('.aktif').classList.remove('aktif'); e.currentTarget.classList.add('aktif'); gambar(); v2.animasikan();
  }));
  app.replaceChildren(el('h1', null, "Al-Qur'an"), cari, saringan);
  if (akhir) app.append(tombol('baris lanjut', `Lanjutkan: ${meta.surah[akhir[0] - 1].nama} ayat ${akhir[1]}`, () => location.hash = `#/${akhir[0]}/${akhir[1]}`));
  app.append(isi); gambar(); app.scrollTo(0, 0);
}

async function halamanSurah(no, keAyat) {
  const s = await muat(no);
  v3.catatBaca();
  const basmalah = (await muat(1)).ayat[0][0];
  const bar = el('div', 'bar');
  const kembali = ikon('M15 5l-7 7 7 7', 'Kembali', () => location.hash = '#/');
  kembali.className = 'kembali';
  bar.append(kembali,
    ikon('M10 6a6 6 0 1 0 0 12h2M9 15l3 3-3 3M14 6h6M14 12h6', 'Lompat ke ayat', () => {
      const n = Number(prompt(`Ke ayat berapa? (1-${s.jumlah})`));
      if (n >= 1 && n <= s.jumlah) document.getElementById(`a${n}`).scrollIntoView();
    }),
    ikon('M6 5l6 6 6-6M6 13l6 6 6-6', 'Gulir otomatis', v2.gulirOtomatis),
    ikon('M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14', 'Tampilkan terjemahan', () => { atur.arti = !atur.arti; terapkan(); }),
    ikon('M3 7h7v10H3zM14 7h7v10h-7z', 'Arti per kata', () => { atur.kata = !atur.kata; simpan('atur', atur); halamanSurah(no); }),
    ikon('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', 'Pengaturan', bukaAtur));
  const sub = el('div', 'sub');
  const info = a => sub.textContent = `Halaman ${posisi(meta.halaman, no, a)}  ·  Juz ${posisi(meta.juz, no, a)}`;
  info(1);
  const chips = el('div', 'chips');
  // urutan kanan ke kiri seperti mushaf: berikutnya di kiri
  for (const n of [no + 1, no, no - 1]) if (meta.surah[n - 1])
    chips.append(tombol(n === no ? 'aktif' : '', `${n}. ${meta.surah[n - 1].nama}`, () => location.hash = `#/${n}`));
  const kepala = el('div', 'kepala');
  kepala.append(el('small', null, /mek|mak/i.test(s.turun) ? 'Makkiyah' : 'Madaniyah'), el('small', null, `${s.jumlah} Ayat`), el('div', null, s.arab));
  if (no !== 1 && no !== 9) kepala.append(el('div', null, basmalah));
  app.replaceChildren(bar, el('h1', null, s.nama), sub, chips, kepala);

  const pantau = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const a = Number(e.target.id.slice(1)); info(a); simpan('akhir', [no, a]);
  }), { rootMargin: '-25% 0px -70% 0px' });

  s.ayat.forEach(([arab, arti], i) => {
    const a = i + 1, kunci = `${no}:${a}`;
    const baris = el('div', 'ayat'); baris.id = `a${a}`;
    const nomor = tombol('no' + (tandai.has(kunci) ? ' tandai' : ''), a, () => {
      tandai.has(kunci) ? tandai.delete(kunci) : tandai.add(kunci);
      nomor.classList.toggle('tandai'); simpan('tandai', [...tandai]);
    });
    const labelNomor = () => { nomor.ariaLabel = `Ayat ${a}. ${tandai.has(kunci) ? 'Sudah ditandai' : 'Ketuk untuk menandai'}`; };
    labelNomor(); nomor.addEventListener('click', labelNomor);
    const p = el('p', 'arab'); p.lang = 'ar';
    for (const bagian of tajwid(arab)) p.append(el('span', bagian.k, bagian.t));
    p.append(' ', el('span', 'akhir', angkaArab(a)));
    baris.append(nomor, p, el('p', 'arti', arti));
    app.append(baris); pantau.observe(baris);
  });
  pasangKhatam(no, s.jumlah);
  pasangIkuti(no, app);
  if (atur.kata) perKata(no, app);
  keAyat ? document.getElementById(`a${keAyat}`)?.scrollIntoView() : app.scrollTo(0, 0);
}

// Mode per ayat: tombol "Selesai halaman" di akhir halaman yang sedang jadi giliran target khatam.
function pasangKhatam(no, jumlah) {
  app.querySelectorAll('.selesai-hal, .pantau').forEach(e => e.remove());
  const info = hafalan.infoKhatam(), giliran = baca('khatam', null)?.selesai + 1;
  if (!info) return;
  app.querySelector('.kepala').after(el('p', 'pantau', info));
  for (let a = 1; a <= jumlah; a++) {
    const hal = posisi(meta.halaman, no, a);
    const akhirHalaman = posisi(meta.halaman, a < jumlah ? no : no + 1, a < jumlah ? a + 1 : 1) !== hal || (no === 114 && a === jumlah);
    if (hal !== giliran || !akhirHalaman) continue;
    document.getElementById(`a${a}`).after(tombol('pil selesai-hal', `✓ Selesai halaman ${hal}`, () => {
      hafalan.majuKhatam(hal, () => {});
      pasangKhatam(no, jumlah);
    }));
  }
}

const bukaAtur = () => location.hash = '#/atur';
let lewatiMushaf = false;
const putar = s => { lewatiMushaf = true; location.hash = `#/${s.no}`; setTimeout(() => v2.murottal(s), 500); };

async function rute() {
  const diminta = location.hash;
  await gambarRute();
  if (location.hash !== diminta) await rute(); // ketukan cepat: halaman lama jangan menimpa yang baru
}
async function gambarRute() {
  v2.stopGulir(); lembar.hidden = true;
  const [no, ayat] = location.hash.slice(2).split('/').map(Number);
  try {
    meta ??= await muat('daftar');
    const bagian = location.hash.slice(2).split('/')[0];
    const ctx = { meta, muat, posisi, atur, terapkan, putar };
    if (atur.mode === 'mushaf' && !lewatiMushaf && meta.surah[no - 1]) return location.replace(`#/m/${posisi(meta.halaman, no, ayat || 1)}`);
    if (meta.surah[no - 1]) lewatiMushaf = false;
    if (bagian === 'm' && atur.mode !== 'mushaf') {
      const [s, a] = meta.halaman[Math.min(Math.max(ayat || 1, 1), meta.halaman.length) - 1];
      return location.replace(`#/${s}/${a}`);
    }
    if (bagian === 'm') await v3.mushaf(ayat, ctx);
    else if (bagian === 'tajwid') halamanPanduan(muat);
    else if (bagian === 'kunci') await halamanKunci();
    else if (bagian === 'atur') v3.pengaturan(ctx);
    else if (bagian === 'istimewa') await istimewa(ctx);
    else if (bagian === 'beranda') { v3.beranda(ctx); hafalan.kartuBeranda(app); kartuAlat(app); }
    else if (bagian === 'alat') halamanAlat(app);
    else if (bagian === 'hafalan') hafalan.halaman(app, meta, muat);
    else if (bagian === 'khatam') hafalan.khatam(app, meta);
    else if (bagian === 'streak') halamanStreak();
    else if (bagian === 'dzikir') ibadah.dzikir(location.hash.split('/')[2]);
    else if (bagian === 'doa') await ibadah.doa(Number.isNaN(ayat) ? null : ayat);
    else if (bagian === 'playlist') daftarPutar.halaman(meta);
    else if (bagian === 'profil') v3.halamanProfil();
    else if (bagian === 'sholat') v2.halamanSholat();
    else if (bagian === 'hadits') await halamanHadits(location.hash.slice(2).split('/').slice(1), v2.animasikan);
    else Number.isInteger(no) && meta.surah[no - 1] ? await halamanSurah(no, ayat) : halamanDaftar();
    v2.animasikan();
    v2.tab(bagian);
  } catch (e) {
    app.replaceChildren(el('p', 'galat', `Data belum ada atau rusak (${e.message}). Jalankan "npm run data" lalu buka lagi.`));
  }
}
window.Capacitor?.Plugins?.App?.addListener('backButton', () => {
  if (!lembar.hidden) lembar.hidden = true;
  else if (['#/atur', '#/kunci', '#/tajwid'].includes(location.hash)) history.back();
  else if (/^#\/istimewa\/(lihat|dengar)/.test(location.hash)) location.hash = '#/istimewa';
  else if (location.hash.split('/').length > 2) location.hash = location.hash.split('/').slice(0, -1).join('/');
  else if (location.hash.length > 2) location.hash = '#/';
  else window.Capacitor.Plugins.App.exitApp();
});
addEventListener('hashchange', () => {
  rute();
});
document.addEventListener('ist-skala', e => { atur.skala = e.detail; terapkan(); });
terapkanTajwid(); terapkanAkses(); terapkan();
const langsung = akses().langsung && ['', '#/', '#/beranda'].includes(location.hash);
if (langsung) history.replaceState(null, '', '#/istimewa/dengar'); else if (!location.hash) history.replaceState(null, '', '#/beranda');
rute().then(() => langsung || sambut()); v3.jadwalkan(false);
const segar = () => { if (!document.hidden) sinkron().then(cekKunci).catch(() => {}); };
segar(); addEventListener('visibilitychange', segar); setInterval(() => cekKunci().catch(() => {}), 30000);
if (localStorage.getItem('beritahu') !== 'false') cekVersi(true);
