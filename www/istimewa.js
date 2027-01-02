// Sahabat Istimewa: cara lain mendekat kepada Al-Qur'an bagi yang sedang diuji.
// Teks ayat dan terjemahan selalu diambil dari data aplikasi, tidak ditulis di sini.
import { tajwid } from './tajwid.js';
import { daftar as daftarSuara, diam } from './suara.js';
import { ambil as unduhData } from './jaring.js';
import { bicara, hentiBicara } from './bicara.js';
import { waktuSholat, sebut } from './sholat.js';
import { catatBaca } from './v3.js';

const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const getar = pola => navigator.vibrate?.(pola);

/* ---------- Pengaturan akses ---------- */
export const akses = () => ({ warna: 'biasa', besar: false, kontras: false, kilat: false, arti: true, laju: 1, langsung: false, ...baca('akses', {}) });
export function terapkanAkses() {
  const a = akses(), c = document.body.classList;
  c.toggle('bw-aman', a.warna === 'aman');
  c.toggle('bw-garis', a.warna === 'garis');
  c.toggle('tombol-besar', a.besar);
  c.toggle('kontras', a.kontras);
}
const ubah = (k, v) => { simpan('akses', { ...akses(), [k]: v }); terapkanAkses(); };

/* ---------- Murottal per ayat ---------- */
const audio = new Audio();
let sesi = 0; // naik setiap kali dihentikan, supaya putaran lama tidak berlanjut
let lepasJeda = () => {};
export function hentiSemua() { sesi++; audio.pause(); hentiBicara(); lepasJeda(); getar(0); }
daftarSuara(audio, () => { sesi++; hentiBicara(); lepasJeda(); });
addEventListener('hashchange', hentiSemua);
addEventListener('pagehide', hentiSemua);

const suratAudio = new Map();
async function alamatAyat(no, a) {
  let d = suratAudio.get(no);
  if (!d) {
    const r = await unduhData(`https://equran.id/api/v2/surat/${no}`); if (!r.ok) throw new Error(r.status);
    d = (await r.json()).data.ayat; suratAudio.set(no, d);
  }
  return d[a - 1].audio[baca('qori', '05')] ?? d[a - 1].audio['05'];
}
function mainkan(src) {
  return new Promise((ok, gagal) => {
    const bersih = () => { audio.onended = audio.onerror = null; lepasJeda = () => {}; };
    audio.onended = () => { bersih(); ok(); };
    audio.onerror = () => { bersih(); gagal(new Error('audio')); };
    lepasJeda = () => { bersih(); ok(); };
    audio.src = src; audio.playbackRate = 1;
    audio.play().catch(e => { bersih(); gagal(e); });
  });
}

const kepala = (judul, kembali = '#/istimewa') => app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = kembali), el('h1', null, judul));
const posisiAwal = (meta, s, a) => {
  if (meta.surah[s - 1]) return [s, Math.min(Math.max(a || 1, 1), meta.surah[s - 1].jumlah)];
  const t = baca('akhir'); return meta.surah[t?.[0] - 1] ? [t[0], t[1]] : [1, 1];
};

/* ---------- Halaman utama ---------- */
function halamanUtama() {
  const a = akses();
  app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = '#/beranda'), el('h1', null, 'Sahabat Istimewa'),
    el('p', 'ist-salam', 'Setiap orang diuji dengan cara berbeda. Pilih cara yang paling nyaman untukmu.'));
  const pintu = (judul, ket, ke) => { const b = tombol('ist-pintu', null, () => location.hash = ke); b.append(el('b', null, judul), el('small', null, ket)); return b; };
  app.append(
    pintu('Mode Dengar', 'Untuk tunanetra dan penglihatan lemah: dengarkan ayat dan artinya', '#/istimewa/dengar'),
    pintu('Mode Lihat & Rasakan', 'Untuk tuli dan sulit mendengar: satu ayat besar, irama lewat getaran', '#/istimewa/lihat'),
    pintu('Penenang Hati', 'Ayat untuk yang sakit, berduka, cemas, atau merasa berat', '#/istimewa/hati'),
    pintu('Tasbih Besar', 'Ketuk di mana saja pada lingkaran, terasa getarannya', '#/istimewa/tasbih'));

  const grup = (judul, ...isi) => { const g = el('section', 'grup'); g.append(...isi); app.append(el('p', 'judul', judul), g); };
  const baris = (nama, isi) => { const l = el('label', 'set', nama); l.append(isi); return l; };
  const saklar = (k, lanjut) => { const i = el('input', 'saklar'); i.type = 'checkbox'; i.checked = a[k]; i.onchange = () => { ubah(k, i.checked); lanjut?.(i.checked); }; return i; };

  const pilih = el('select'); for (const [v, t] of [['biasa', 'Warna biasa'], ['aman', 'Warna aman + garis'], ['garis', 'Garis saja, tanpa warna']]) pilih.append(new Option(t, v));
  pilih.value = a.warna;
  const contoh = el('div', 'ist-legenda');
  for (const [k, n] of HUKUM) { const b = el('span'); b.append(el('span', k, 'ـبـ'), el('small', null, n)); contoh.append(b); }
  pilih.onchange = () => ubah('warna', pilih.value);
  grup('Buta warna: tanda tajwid', baris('Cara menandai', pilih), contoh);

  grup('Penglihatan dan gerak tangan',
    baris('Tombol besar', saklar('besar')),
    baris('Kontras tinggi', saklar('kontras')),
    baris('Huruf sangat besar', (() => {
      const i = el('input', 'saklar'); i.type = 'checkbox'; i.checked = baca('atur', {}).skala >= 2;
      i.onchange = () => document.dispatchEvent(new CustomEvent('ist-skala', { detail: i.checked ? 2 : 1 }));
      return i;
    })()),
    baris('Buka langsung Mode Dengar', saklar('langsung')));

  grup('Tuli: tanda waktu sholat',
    baris('Layar berkedip dan getar', saklar('kilat')),
    baris('Coba tandanya', tombol('pil', 'Coba', () => tandaSholat('Contoh'))),
    el('p', 'ist-catatan', 'Berfungsi saat aplikasi sedang terbuka. Saat tertutup, nyalakan "Notifikasi waktu sholat" di Pengaturan dan getar di HP.'));

  const tautan = el('a', 'ist-tautan', 'Pedoman Mushaf Al-Qur’an Isyarat (Kemenag)');
  tautan.href = 'https://quran.kemenag.go.id/assets/files/Pedoman-Membaca-Mushaf-Al-Quran-Isyarat.pdf'; tautan.target = '_blank'; tautan.rel = 'noopener';
  grup('Belajar isyarat', tautan, el('p', 'ist-catatan', 'Panduan resmi membaca Al-Qur’an dengan isyarat. Perlu internet.'));

  grup('Keringanan dalam ibadah',
    el('p', 'ist-catatan', 'Sholat boleh sambil duduk bila tidak mampu berdiri, dan sambil berbaring bila tidak mampu duduk (HR. Bukhari no. 1117). Bila tidak bisa memakai air karena sakit, ada tayamum (QS. Al-Ma’idah: 6). Allah tidak membebani di luar kesanggupan (QS. Al-Baqarah: 286). Untuk keadaanmu, tanyakan kepada ustaz yang kamu percaya.'));
}

/* ---------- Mode Dengar ---------- */
function halamanDengar({ meta, muat }, noAwal, ayatAwal) {
  let [s, a] = posisiAwal(meta, noAwal, ayatAwal), jalan = false, menyusul = false;
  kepala('Mode Dengar');
  const info = el('p', 'ist-posisi'), arti = el('p', 'ist-arti'), status = el('p', 'ist-catatan');
  status.setAttribute('role', 'status');
  const utama = tombol('ist-utama', 'Putar', () => jalan ? jeda() : putar());
  const nama = () => `Surah ${meta.surah[s - 1].nama}, ayat ${a}`;

  async function tampil() {
    const d = await muat(s);
    info.textContent = nama(); arti.textContent = d.ayat[a - 1][1];
    simpan('akhir', [s, a]);
    return d;
  }
  function jeda() { jalan = false; menyusul = false; hentiSemua(); utama.textContent = 'Putar'; }
  async function putar() {
    hentiSemua(); diam(audio); jalan = true; utama.textContent = 'Jeda'; status.textContent = '';
    const kini = sesi, masih = () => kini === sesi && info.isConnected;
    try {
      while (masih()) {
        const d = await tampil(); if (!masih()) return;
        catatBaca(true);
        let adaSuara = true;
        try {
          const src = await alamatAyat(s, a); if (!masih()) return;
          await mainkan(src);
        } catch { adaSuara = false; }
        if (!masih()) return;
        if (!adaSuara) status.textContent = 'Murottal butuh internet. Hanya artinya yang dibacakan.';
        if (akses().arti || !adaSuara) {
          const ok = await bicara(`${adaSuara ? '' : `${nama()}. `}${d.ayat[a - 1][1]}`, akses().laju);
          if (!masih()) return;
          if (!ok) { status.textContent = 'Suara terjemahan tidak tersedia. Pasang suara Bahasa Indonesia di pengaturan "Text-to-speech" HP.'; if (!adaSuara) break; }
        }
        if (a < meta.surah[s - 1].jumlah) a++;
        else if (s < 114) { s++; a = 1; await bicara(`Lanjut ke surah ${meta.surah[s - 1].nama}`, akses().laju); }
        else break;
      }
    } catch { status.textContent = 'Ayat tidak bisa dimuat.'; }
    if (masih()) jeda();
  }
  async function pindah(ds, da) {
    const lanjut = jalan || menyusul; jeda(); menyusul = lanjut;
    if (ds) { s = Math.min(Math.max(s + ds, 1), 114); a = 1; }
    else {
      a += da;
      if (a < 1) { if (s > 1) { s--; a = meta.surah[s - 1].jumlah; } else a = 1; }
      else if (a > meta.surah[s - 1].jumlah) { if (s < 114) { s++; a = 1; } else a = meta.surah[s - 1].jumlah; }
    }
    const kini = sesi;
    await tampil();
    await bicara(nama(), akses().laju);
    if (lanjut && kini === sesi && info.isConnected) putar();
  }

  const dua = (...isi) => { const d = el('div', 'ist-dua'); d.append(...isi); return d; };
  const saklarArti = tombol('ist-kecil', '', () => { ubah('arti', !akses().arti); label(); bicara(akses().arti ? 'Arti dibacakan' : 'Arti tidak dibacakan'); });
  const lambat = tombol('ist-kecil', '', () => { ubah('laju', akses().laju < 1 ? 1 : .75); label(); bicara(akses().laju < 1 ? 'Suara arti diperlambat' : 'Suara arti biasa', akses().laju); });
  const label = () => { saklarArti.textContent = `Bacakan arti: ${akses().arti ? 'ya' : 'tidak'}`; lambat.textContent = `Suara arti: ${akses().laju < 1 ? 'lambat' : 'biasa'}`; };
  label();
  app.append(info, utama,
    dua(tombol('ist-tombol', 'Ayat sebelumnya', () => pindah(0, -1)), tombol('ist-tombol', 'Ayat berikutnya', () => pindah(0, 1))),
    dua(tombol('ist-tombol', 'Surah sebelumnya', () => pindah(-1, 0)), tombol('ist-tombol', 'Surah berikutnya', () => pindah(1, 0))),
    dua(saklarArti, lambat),
    tombol('ist-kecil lebar', 'Dengarkan petunjuk', () => { jeda(); bicara('Tombol besar paling atas untuk putar atau jeda. Di bawahnya ayat sebelumnya di kiri dan ayat berikutnya di kanan. Di bawahnya lagi surah sebelumnya di kiri dan surah berikutnya di kanan.', akses().laju); }),
    status, arti);
  // Sapaan suara hanya bila masih di halaman ini dan belum mulai memutar.
  const awal = sesi;
  tampil().then(() => setTimeout(() => { if (awal === sesi && info.isConnected) bicara(`Mode dengar. ${nama()}. Tombol putar ada di bagian atas.`, akses().laju); }, 400))
    .catch(() => status.textContent = 'Data ayat belum ada.');
}

/* ---------- Mode Lihat & Rasakan ---------- */
const HUKUM = [['ghunnah', 'Ghunnah'], ['bighunnah', 'Idgham bighunnah'], ['bila', 'Idgham bilaghunnah'], ['mimi', 'Idgham mimi'], ['iqlab', 'Iqlab'], ['ikhfa', 'Ikhfa'], ['syafawi', 'Ikhfa syafawi'], ['qalqalah', 'Qalqalah']];
async function halamanLihat({ meta, muat }, noAwal, ayatAwal) {
  const [s, a] = posisiAwal(meta, noAwal, ayatAwal), surah = meta.surah[s - 1];
  const d = await muat(s);
  if (location.hash.split('/')[2] !== 'lihat') return;
  kepala(`${surah.nama} : ${a}`);
  simpan('akhir', [s, a]); catatBaca();
  const [arab, arti] = d.ayat[a - 1];
  const p = el('p', 'arab ist-ayat'); p.lang = 'ar';
  // Kelompokkan per kata (pecah hanya di spasi, teks tidak diubah).
  let kata = el('span', 'kata'); const semuaKata = [];
  const tutupKata = () => { if (kata.textContent) { p.append(kata, ' '); semuaKata.push(kata); kata = el('span', 'kata'); } };
  const ada = new Set();
  for (const b of tajwid(arab)) {
    if (b.k) ada.add(b.k);
    for (const t of b.t.split(/( )/)) { if (t === ' ') tutupKata(); else if (t) kata.append(el('span', b.k, t)); }
  }
  tutupKata();
  const legenda = el('div', 'ist-legenda');
  for (const [k, n] of HUKUM) if (ada.has(k)) { const x = el('span'); x.append(el('span', k, 'ـبـ'), el('small', null, n)); legenda.append(x); }

  const rasa = tombol('ist-utama', 'Rasakan irama', async () => {
    if (rasa.dataset.jalan) { hentiSemua(); selesai(); return; }
    hentiSemua(); const kini = sesi; rasa.dataset.jalan = '1'; rasa.textContent = 'Berhenti';
    for (const k of semuaKata) {
      if (kini !== sesi || !p.isConnected) return;
      const t = k.textContent;
      if (!/\p{L}/u.test(t)) continue;
      // Perkiraan panjang: jumlah huruf, mad dan tasydid lebih lama.
      const lama = 260 + t.replace(/\p{M}/gu, '').length * 130 + (t.match(/[\u0653\u0670\u06E4]/g)?.length ?? 0) * 450 + (t.match(/\u0651/g)?.length ?? 0) * 200;
      k.classList.add('nyala'); k.scrollIntoView({ block: 'nearest' }); getar(lama - 140);
      await new Promise(r => setTimeout(r, lama));
      k.classList.remove('nyala');
    }
    if (kini === sesi) selesai();
  });
  const selesai = () => { delete rasa.dataset.jalan; rasa.textContent = 'Rasakan irama'; semuaKata.forEach(k => k.classList.remove('nyala')); };

  const ke = (ns, na) => location.hash = `#/istimewa/lihat/${ns}/${na}`;
  const nav = el('div', 'ist-dua');
  const sebelum = tombol('ist-tombol', '‹ Sebelumnya', () => a > 1 ? ke(s, a - 1) : ke(s - 1, meta.surah[s - 2].jumlah));
  const sesudah = tombol('ist-tombol', 'Berikutnya ›', () => a < surah.jumlah ? ke(s, a + 1) : ke(s + 1, 1));
  sebelum.disabled = s === 1 && a === 1; sesudah.disabled = s === 114 && a === surah.jumlah;
  nav.append(sebelum, sesudah);
  const lompat = tombol('ist-kecil lebar', 'Pilih surah dan ayat', () => {
    const n = parseInt(prompt('Nomor surah (1-114)', s), 10); if (!meta.surah[n - 1]) return;
    const x = parseInt(prompt(`Ayat (1-${meta.surah[n - 1].jumlah})`, 1), 10); ke(n, x >= 1 && x <= meta.surah[n - 1].jumlah ? x : 1);
  });
  app.append(p, el('p', 'ist-arti', arti), legenda, rasa,
    el('p', 'ist-catatan', 'Getaran mengikuti perkiraan panjang tiap kata untuk membantu merasakan irama. Ini bukan ukuran tajwid yang pasti.'), nav, lompat);
  app.scrollTo(0, 0);
}

/* ---------- Penenang Hati ---------- */
// judul, daftar [surah, dari, sampai]
const HATI = [
  ['Sedang sakit', [[26, 80, 80], [21, 83, 84]]],
  ['Berduka atau kehilangan', [[2, 155, 157], [12, 86, 86], [93, 3, 5]]],
  ['Cemas dan takut', [[13, 28, 28], [9, 40, 40], [3, 173, 173]]],
  ['Merasa sangat berat', [[94, 5, 6], [2, 286, 286], [2, 153, 153]]],
  ['Sulit rezeki', [[65, 2, 3], [11, 6, 6]]],
  ['Merasa banyak dosa', [[39, 53, 53], [4, 110, 110]]],
  ['Diuji pada penglihatan atau tubuh', [[80, 1, 10], [48, 17, 17], [22, 46, 46], [49, 13, 13]]],
];
function halamanHati({ meta, muat }, pilihan) {
  if (!HATI[pilihan]) {
    kepala('Penenang Hati');
    app.append(el('p', 'ist-salam', 'Apa yang sedang kamu rasakan?'), ...HATI.map(([j], i) => tombol('ist-pintu', j, () => location.hash = `#/istimewa/hati/${i}`)),
      el('p', 'ist-catatan', 'Bila beban terasa terlalu berat atau muncul keinginan menyakiti diri, jangan sendirian. Segera beri tahu orang terdekat, atau hubungi layanan 119 ekstensi 8 (healing119.id). Dalam keadaan darurat, datangi IGD terdekat.'));
    return;
  }
  const [judul, daftar] = HATI[pilihan];
  kepala(judul, '#/istimewa/hati');
  for (const [s, dari, sampai] of daftar) {
    const kotak = el('section', 'ist-kartu'); kotak.append(el('b', null, `${meta.surah[s - 1].nama} : ${dari}${sampai > dari ? `-${sampai}` : ''}`)); app.append(kotak);
    muat(s).then(d => {
      for (let a = dari; a <= sampai; a++) { const p = el('p', 'arab', d.ayat[a - 1][0]); p.lang = 'ar'; kotak.append(p, el('p', 'ist-arti', d.ayat[a - 1][1])); }
      const aksi = el('div', 'ist-dua');
      aksi.append(tombol('ist-tombol', 'Dengarkan', () => location.hash = `#/istimewa/dengar/${s}/${dari}`), tombol('ist-tombol', 'Lihat per ayat', () => location.hash = `#/istimewa/lihat/${s}/${dari}`));
      kotak.append(aksi);
    }).catch(() => kotak.append(el('p', 'ist-catatan', 'Data ayat belum ada.')));
  }
}

/* ---------- Tasbih ---------- */
function halamanTasbih() {
  kepala('Tasbih Besar');
  let n = Number(baca('tasbih', 0)) || 0;
  const angka = el('b', null, n), bulat = tombol('ist-tasbih', null, () => {
    angka.textContent = ++n; simpan('tasbih', n);
    bulat.ariaLabel = `Hitung. Sekarang ${n}`;
    if (n % 33 === 0) { getar([300, 150, 300]); bicara(`${n}`); } else getar(40);
  });
  bulat.ariaLabel = `Hitung. Sekarang ${n}`; bulat.append(angka, el('small', null, 'Ketuk untuk menghitung'));
  app.append(bulat, el('p', 'ist-catatan', 'Setiap 33 hitungan, getarnya lebih panjang dan angkanya disebutkan.'),
    tombol('ist-kecil lebar', 'Mulai dari nol', () => { if (confirm('Hapus hitungan?')) { simpan('tasbih', 0); halamanTasbih(); } }));
}

export async function istimewa(ctx) {
  hentiSemua();
  const [, menu, x, y] = location.hash.slice(2).split('/');
  if (menu === 'dengar') halamanDengar(ctx, Number(x), Number(y));
  else if (menu === 'lihat') await halamanLihat(ctx, Number(x), Number(y));
  else if (menu === 'hati') halamanHati(ctx, x === undefined ? -1 : Number(x));
  else if (menu === 'tasbih') halamanTasbih();
  else halamanUtama();
}

/* ---------- Tanda waktu sholat untuk yang tidak mendengar ---------- */
function tandaSholat(nama) {
  if (document.querySelector('.ist-kilat')) return;
  const layar = el('div', 'ist-kilat'); layar.setAttribute('role', 'alertdialog');
  const tutup = tombol('', 'Tutup', () => { getar(0); layar.remove(); });
  layar.append(el('b', null, 'Waktu sholat'), el('strong', null, nama), tutup); document.body.append(layar);
  getar([800, 300, 800, 300, 800, 300, 800]);
}
function cekTanda() {
  if (document.hidden || !akses().kilat) return;
  const l = baca('lokasi', { lat: -6.2, lng: 106.82 }), kini = Date.now();
  for (const [n, w] of waktuSholat(new Date(), l.lat, l.lng)) {
    const tanda = `${n}-${w.toDateString()}`;
    if (n !== 'Terbit' && kini >= w && kini - w < 120000 && baca('tandaKilat', '') !== tanda) { simpan('tandaKilat', tanda); tandaSholat(sebut(n, w)); }
  }
}
setInterval(cekTanda, 15000);
