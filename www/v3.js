import { pilihIkon } from './ikon.js';
import { potong } from './potong.js';
import { PILIHAN, ketPerforma } from './performa.js';
import { majuKhatam, infoKhatam } from './hafalan.js';
// Mushaf, pengaturan, beranda, profil, pengingat.
import { tajwid } from './tajwid.js';
import { kartuQori, mulaiNanti } from './playlist.js';
import { sambut } from './sambutan.js';
import { sebut, waktuSholat } from './sholat.js';
import { ekspor, impor } from './v4.js';
import { kartu as kartuApi } from './api.js';
import { rayakan, minggu } from './runtun.js';
import { api, tingkat, data } from './api.js';
import { cekVersi, infoUpdate } from './pembaruan.js';
import { PALET, warna, pilihWarna } from './warna.js';
function kotakWarna() {
  const kotak = document.createElement('div'), lain = document.createElement('input'), teks = document.createElement('label');
  kotak.className = 'palet';
  const tandai = () => { for (const b of kotak.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.w === warna()); lain.value = warna().toLowerCase(); const k = kotak.querySelector('.kodewarna'); if (k && document.activeElement !== k) k.value = warna(); };
  for (const [nama, w] of PALET) {
    const b = document.createElement('button'); b.dataset.w = w; b.style.background = w; b.setAttribute('aria-label', nama);
    b.onclick = () => { pilihWarna(w); tandai(); }; kotak.append(b);
  }
  lain.type = 'color'; lain.oninput = () => { pilihWarna(lain.value); tandai(); };
  teks.append('Racik sendiri', lain); kotak.append(teks);
  const kode = document.createElement('input'); kode.className = 'kodewarna'; kode.placeholder = 'Kode warna, mis. #BE285F'; kode.maxLength = 7; kode.setAttribute('aria-label', 'Kode warna');
  kode.oninput = () => { const v = '#' + kode.value.replace(/[^0-9a-f]/gi, ''); if (v.length === 7) { pilihWarna(v); tandai(); } };
  kotak.append(kode); tandai();
  return kotak;
}
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const isian = (tipe, nilai, ubah) => { const i = el('input'); i.type = tipe; if (tipe === 'checkbox') i.checked = nilai; else i.value = nilai; i.onchange = () => ubah(tipe === 'checkbox' ? i.checked : i.value); return i; };
const opsi = (daftar, nilai, ubah) => { const s = el('select'); for (const [v, t] of daftar) s.append(new Option(t, v)); s.value = nilai; s.onchange = () => ubah(s.value); return s; };
const baris = (nama, isi) => { const l = el('label', 'set', nama); l.append(isi); return l; };

const hari = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function catatBaca(tanpaPerayaan) { const h = baca('hari', []); if (!h.includes(hari())) { if (simpan('hari', [...h.slice(-11000), hari()])) if (!tanpaPerayaan) rayakan(); } }
export function streak() {
  const h = new Set(baca('hari', [])), d = new Date(); let n = 0;
  if (!h.has(hari(d))) d.setDate(d.getDate() - 1);
  while (h.has(hari(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export async function mushaf(no, { meta, muat, posisi }) {
  no = Math.min(Math.max(no || 1, 1), meta.halaman.length);
  const [s0, a0] = meta.halaman[no - 1], akhir = meta.halaman[no] ?? [115, 1];
  const basmalah = (await muat(1)).ayat[0][0], kepala = el('div', 'mbar'), isi = el('div', 'mushaf');
  const buka = n => { if (n >= 1 && n <= meta.halaman.length) location.hash = `#/m/${n}`; };
  const pindah = n => n === no + 1 ? majuKhatam(no, () => buka(n)) : buka(n);
  const logo = el('img'); logo.src = 'ikon.png'; logo.alt = '';
  const ikon = (label, d, aksi) => { const b = tombol('', '', aksi); b.ariaLabel = label; b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`; return b; };
  kepala.append(ikon('Kembali', 'M15 5l-7 7 7 7', () => location.hash = '#/'), logo, el('b', null, `Halaman ${no}`),
    ikon('Lompat halaman', 'M5 12h12m-4-5 5 5-5 5M4 5v14', () => { const n = parseInt(prompt(`Halaman 1–${meta.halaman.length}`), 10); if (n) pindah(n); }),
    ikon('Daftar surah', 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', () => location.hash = '#/'),
    ikon('Pengaturan', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2', () => location.hash = '#/atur'));
  const sub = el('div', 'msub'); sub.append(el('span', null, `Surah ${s0}: ${meta.surah[s0 - 1].nama}`), el('span', null, `Juz ${posisi(meta.juz, s0, a0)}`));
  for (let s = s0; s <= Math.min(akhir[0], 114); s++) {
    const d = await muat(s), dari = s === s0 ? a0 : 1, sampai = s === akhir[0] ? akhir[1] - 1 : d.ayat.length;
    if (sampai < dari) continue;
    if (dari === 1) {
      const k = el('div', 'msurah'); k.append(el('small', null, /mek|mak/i.test(d.turun) ? 'Mekah' : 'Madinah'), el('b', null, d.arab), el('small', null, `${d.jumlah} Ayat`)); isi.append(k);
      if (s !== 1 && s !== 9) isi.append(el('p', 'arab tengah', basmalah));
    }
    const p = el('p', 'arab alir'); p.lang = 'ar';
    for (let a = dari; a <= sampai; a++) {
      for (const b of tajwid(d.ayat[a - 1][0])) p.append(el('span', b.k, b.t));
      p.append(' ', el('span', 'akhir', String(a).replace(/\d/g, x => '٠١٢٣٤٥٦٧٨٩'[x])), ' ');
    }
    isi.append(p);
  }
  const nav = el('div', 'mnav'); nav.append(tombol('pil', '‹ Berikutnya', () => pindah(no + 1)), tombol('pil', 'Sebelumnya ›', () => pindah(no - 1)));
  let x, y;
  isi.ontouchstart = e => ({ clientX: x, clientY: y } = e.touches[0]);
  isi.ontouchend = e => { const t = e.changedTouches[0], dx = t.clientX - x; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(t.clientY - y)) pindah(no + (dx > 0 ? 1 : -1)); };
  app.replaceChildren(kepala, sub, isi, nav); app.scrollTo(0, 0);
  const pantauan = infoKhatam(); if (pantauan) nav.before(el('p', 'pantau', pantauan));
  simpan('akhir', [s0, a0]); catatBaca();
}

// kunci, label, jam bawaan, judul, isi, halaman tujuan, hari (6 = Jumat)
const INGAT = [
  ['baca', 'Baca harian', '18:00', 'Waktunya mengaji', 'Lanjutkan bacaanmu hari ini, walau satu ayat.', '#/beranda'],
  ['hadits', 'Hadits harian', '07:00', 'Hadits hari ini', 'Luangkan sebentar untuk membaca satu hadits.', '#/hadits'],
  ['mulk', 'Al-Mulk sebelum tidur', '21:00', 'Al-Mulk sebelum tidur', 'Baca Surah Al-Mulk sebelum beristirahat.', '#/67'],
  ['kahfi', 'Al-Kahfi hari Jumat', '08:00', 'Jumat: Al-Kahfi', 'Sempatkan membaca Surah Al-Kahfi hari ini.', '#/18', 6],
  ['pagi', 'Dzikir pagi', '05:30', 'Dzikir pagi', 'Awali hari dengan dzikir.', '#/dzikir/pagi'],
  ['petang', 'Dzikir petang', '16:30', 'Dzikir petang', 'Saatnya dzikir petang.', '#/dzikir/petang'],
];
window.Capacitor?.Plugins?.LocalNotifications?.addListener('localNotificationActionPerformed', e => { const ke = e.notification.extra?.ke; if (ke) location.hash = ke; });
export function pengaturan({ atur, terapkan, }) {
  const set = k => v => { atur[k] = v; terapkan(); };
  const geser = isian('range', atur.skala, v => set('skala')(Number(v))); geser.min = .8; geser.max = 2.4; geser.step = .1; geser.value = atur.skala;
  const p = baca('ingat', {}), ubah = k => async v => { p[k] = v; simpan('ingat', p); status.textContent = await jadwalkan(true); };
  const status = el('p', 'sub');
  const ket = el('p', 'sub', ketPerforma());
  const grup = (judul, ...isi) => { const g = el('section', 'grup'); g.append(...isi); return [el('p', 'judul', judul), g]; };
  const saklar = (nilai, ubah) => { const i = isian('checkbox', nilai, ubah); i.className = 'saklar'; return i; };
  app.replaceChildren(tombol('pil balik', '‹ Kembali', () => history.back()), el('h1', null, 'Pengaturan'),
    ...grup('Performa', baris('Tingkat performa', opsi(PILIHAN, atur.performa ?? 'auto', v => { set('performa')(v); ket.textContent = ketPerforma(); }))),
    ket,
    ...grup('Tampilan',
      baris('Mode baca', opsi([['arti', 'Per ayat + terjemah'], ['mushaf', 'Mushaf']], atur.mode ?? 'arti', set('mode'))),
      baris('Ukuran huruf', geser),
      baris('Getar saat tombol ditekan', saklar(atur.getar !== false, set('getar'))),
      ...[['tajwid', 'Warna tajwid'], ['arti', 'Terjemahan'], ['kata', 'Arti per kata'], ['gelap', 'Mode gelap']].map(([k, n]) => baris(n, saklar(atur[k], set(k))))),
    el('p', 'judul', 'Pilih qori'), kartuQori(() => { mulaiNanti(); location.hash = '#/playlist'; }),
    ...grup('Pengingat',
      baris('Notifikasi waktu sholat', saklar(p.sholat, ubah('sholat'))),
      baris('Tes suara adzan', tombol('pil', 'Tes', () => window.Capacitor?.Plugins?.Adzan?.tes())),
      ...INGAT.map(([k, nama, awal]) => {
        const jam = isian('time', p[k] || awal, v => p[k] && ubah(k)(v || awal)), s = saklar(!!p[k], on => ubah(k)(on ? jam.value || awal : ''));
        const isi = el('span', 'ingat'); isi.append(jam, s); const d = el('div', 'set', nama); d.append(isi); jam.setAttribute('aria-label', `Jam ${nama}`); s.setAttribute('aria-label', nama); return d;
      })),
    status,
    ...grup('Aksesibilitas', baris('Sahabat Istimewa', tombol('pil', 'Buka', () => location.hash = '#/istimewa'))),
    ...grup('Ibadah', baris('Panduan tajwid', tombol('pil', 'Buka', () => location.hash = '#/tajwid')), baris('Kunci aplikasi saat waktu sholat', tombol('pil', 'Atur', () => location.hash = '#/kunci'))),
    ...grup('Warna tampilan', kotakWarna()),
    ...grup('Ikon aplikasi', pilihIkon()),
    ...grup('Pembaruan',
      baris('Info update', tombol('pil', 'Lihat', infoUpdate)),
      baris('Cari versi baru', tombol('pil', 'Periksa', async e => { const b = e.currentTarget; b.textContent = 'Memeriksa…'; await cekVersi(); b.textContent = 'Periksa'; })),
      baris('Beri tahu saat ada pembaruan', saklar(baca('beritahu', true), v => simpan('beritahu', v)))),
    ...grup('Bantuan', baris('Kenalan dengan fitur', tombol('pil', 'Putar ulang', () => sambut(true)))),
    ...grup('Data saya',
      baris('Simpan / bagikan cadangan', tombol('pil', 'Ekspor', ekspor)),
      baris('Pulihkan dari file', tombol('pil', 'Impor', impor))));
}

export async function jadwalkan(minta) {
  const N = window.Capacitor?.Plugins?.LocalNotifications;
  if (!N) return minta ? 'Tersimpan. Notifikasi hanya berjalan di APK.' : '';
  try {
    let izin = await N.checkPermissions();
    if (izin.display !== 'granted' && minta) izin = await N.requestPermissions();
    if (izin.display !== 'granted') return 'Izin notifikasi belum diberikan.';
    const lama = await N.getPending(); if (lama.notifications.length) await N.cancel(lama);
    const p = baca('ingat', {}), semua = [], mati = baca('adzanMati', []);
    const { adzan = [] } = await fetch('versi.json').then(r => r.json()).catch(() => ({}));
    for (const a of adzan) await N.createChannel({ id: a, name: a === 'adzan_subuh' ? 'Adzan Subuh' : 'Adzan', importance: 5, sound: `${a}.mp3`, vibration: true });
    const harian = (id, jam, title, body, ke, weekday) => { if (!/^\d\d:\d\d$/.test(jam)) return; const [hour, minute] = jam.split(':').map(Number); semua.push({ id, title, body, extra: { ke }, schedule: { on: { ...(weekday && { weekday }), hour, minute }, allowWhileIdle: true } }); };
    INGAT.forEach(([k, , , judul, isi, ke, weekday], n) => harian(n + 1, p[k], judul, isi, ke, weekday));
    const putar = [], Z = window.Capacitor?.Plugins?.Adzan;
    if (p.sholat) {
      const l = baca('lokasi', { lat: -6.2, lng: 106.82 });
      for (let d = 0; d < 7; d++) waktuSholat(new Date(Date.now() + d * 864e5), l.lat, l.lng).forEach(([nama, at], i) => {
        const suara = nama === 'Subuh' && adzan.includes('adzan_subuh') ? 'adzan_subuh' : adzan[0];
        if (nama !== 'Terbit' && !mati.includes(nama) && at > new Date()) (suara && Z ? putar : semua).push({ ...(suara && { channelId: suara, sound: `${suara}.mp3` }), id: 100 + d * 10 + i, title: `Saatnya sholat ${sebut(nama, at)}`, body: `Sudah masuk waktu ${sebut(nama, at)}. Yuk, sholat dulu.`, extra: { ke: '#/sholat' }, schedule: { at, allowWhileIdle: true } });
      });
    }
    if (Z) {
      const { tepat } = await Z.jadwal({ minta: !!minta, daftar: putar.map(x => ({ pada: x.schedule.at.getTime(), judul: x.title, suara: x.channelId })) });
      if (!tepat) semua.push(...putar);
    }
    semua.forEach(x => Object.assign(x, { smallIcon: 'ic_stat_quranku', iconColor: '#17602F' }));
    if (semua.length) await N.schedule({ notifications: semua });
    return `${semua.length + putar.length} pengingat dijadwalkan.${p.sholat && !adzan.length ? ' Suara adzan belum ada di APK ini (ikon/raw/adzan.mp3).' : ''}`;
  } catch { return 'Gagal menjadwalkan notifikasi.'; }
}

async function haditsHarian() {
  const d = await new Promise((ok, no) => { const r = indexedDB.open('hadits', 1); r.onupgradeneeded = () => r.result.createObjectStore('kitab'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const data = await new Promise(ok => { const r = d.transaction('kitab').objectStore('kitab').getAll(); r.onsuccess = () => ok(r.result); });
  const semua = data.flatMap(k => Object.values(k.bab).flat()).filter(h => h[2].length < 600);
  return semua[Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % semua.length];
}
const gambar = (src, cls) => { const d = el('div', cls); if (/^data:image\/jpeg;base64,/.test(src)) d.style.backgroundImage = `url(${src})`; return d; };
const profil = () => baca('profil', {});

const garis = d => { const s = el('span', 'ikonu'); s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`; return s; };
export function beranda({ meta }) {
  const p = profil(), a = baca('akhir'), atas = el('header', 'sapa'), teks = el('div');
  teks.append(el('small', null, new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })), el('h1', null, 'Beranda'));
  const foto = tombol('avatarb', null, () => location.hash = '#/profil'); foto.ariaLabel = 'Profil'; foto.append(gambar(p.foto, 'avatar'));
  atas.append(teks, foto);
  const l = baca('lokasi', { nama: 'Jakarta', lat: -6.2, lng: 106.82 }), kini = new Date();
  const cari = t => waktuSholat(t, l.lat, l.lng).find(([n, w]) => n !== 'Terbit' && w > kini);
  const [ns, ws] = cari(kini) ?? cari(new Date(Date.now() + 864e5));
  const sholat = tombol('utama', null, () => location.hash = '#/sholat');
  sholat.append(el('small', null, `Sholat berikutnya · ${l.nama ?? 'Jakarta'}`), el('b', null, `${ns} ${ws.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`));
  const istimewa = tombol('ist-masuk', null, () => location.hash = '#/istimewa');
  istimewa.append(el('b', null, 'Sahabat Istimewa'), el('small', null, 'Mode dengar, lihat, buta warna, dan penenang hati'));
  app.replaceChildren(atas, istimewa, sholat);
  if (meta.surah[a?.[0] - 1]) {
    const b = tombol('lanjutb', null, () => location.hash = `#/${a[0]}/${a[1]}`), t = el('span', null, meta.surah[a[0] - 1].nama);
    t.append(el('small', null, `Lanjutkan dari ayat ${a[1]}`)); b.append(t, el('i', null, '▶')); app.append(b);
  }
  const menu = el('div', 'pintas');
  for (const [n, t, d] of [['Dzikir', '#/dzikir', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v8M8 12h8'], ['Doa', '#/doa', 'M12 20C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1C21 12 19 15 12 20z'], ['Murottal', '#/playlist', 'M9 18V6l10-2v12M9 18a3 2 0 1 1-6 0 3 2 0 0 1 6 0zM19 16a3 2 0 1 1-6 0 3 2 0 0 1 6 0z']]) {
    const b = tombol('', null, () => location.hash = t); b.append(garis(d), el('span', null, n)); menu.append(b);
  }
  const h = el('div', 'hadits ringkas', 'Memuat…');
  h.onclick = () => h.classList.toggle('ringkas');
  app.append(menu, kartuApi(), el('p', 'judul', 'Hadits hari ini'), h);
  haditsHarian().then(x => h.replaceChildren(...(x ? [el('small', null, `No. ${x[0]} · ketuk untuk buka/tutup`), el('p', 'arti', x[2])] : [tombol('pil', 'Instal satu kitab hadits dulu', () => location.hash = '#/hadits')])))
    .catch(() => h.textContent = 'Hadits belum bisa dimuat.');
}

export function halamanProfil() {
  const p = profil(), s = data(), t = tingkat(s.kini);
  const ganti = (k, w, h, cls, teks, label) => {
    const i = el('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = async () => { try { const hasil = await potong(i.files[0], w, h, k === 'foto'); i.value = ''; if (hasil) { p[k] = hasil; if (simpan('profil', p)) halamanProfil(); } } catch { alert('Gambar tidak bisa dipakai.'); } };
    const b = tombol(cls, teks, () => i.click()); b.ariaLabel = label; return b;
  };
  const sampul = gambar(p.banner, 'psampul'); sampul.append(ganti('banner', 900, 420, 'pganti', 'Ganti banner', 'Ganti banner'));
  const foto = ganti('foto', 384, 384, 'pfoto', null, 'Ganti foto profil'); foto.append(gambar(p.foto, 'avatar'), el('i', null, '✎'));
  const nama = tombol('pnama', `${p.nama || 'Sahabat Quran'} ✎`, () => { const n = prompt('Nama kamu', p.nama ?? ''); if (n != null) { p.nama = n.trim().slice(0, 24); simpan('profil', p); halamanProfil(); } });
  const kartu = el('button', 'pstreak'); kartu.onclick = () => location.hash = '#/streak';
  const atas = el('div'), teks = el('span');
  teks.append(el('b', null, `${s.kini} hari beruntun`), el('small', null, `Tingkat ${t[1]}`));
  atas.append(api(t, !s.sudah), teks); kartu.append(atas, minggu());
  const angka = el('div', 'angka');
  for (const [n, k] of [[s.panjang, 'Terpanjang'], [s.total, 'Hari membaca']]) { const d = el('div'); d.append(el('b', null, n), el('small', null, k)); angka.append(d); }
  const atur = tombol('patur', 'Pengaturan  ›', () => location.hash = '#/atur');
  app.replaceChildren(sampul, foto, nama, el('p', 'pket', 'Tersimpan di HP ini saja'), kartu, angka, atur);
}
