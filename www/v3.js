// Mushaf, pengaturan, beranda, profil, pengingat.
import { tajwid } from './tajwid.js';
import { kartuQori, mulaiNanti } from './playlist.js';
import { sambut } from './sambutan.js';
import { waktuSholat } from './sholat.js';
import { ekspor, impor } from './v4.js';
import { kartu as kartuApi } from './api.js';
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const isian = (tipe, nilai, ubah) => { const i = el('input'); i.type = tipe; if (tipe === 'checkbox') i.checked = nilai; else i.value = nilai; i.onchange = () => ubah(tipe === 'checkbox' ? i.checked : i.value); return i; };
const opsi = (daftar, nilai, ubah) => { const s = el('select'); for (const [v, t] of daftar) s.append(new Option(t, v)); s.value = nilai; s.onchange = () => ubah(s.value); return s; };
const baris = (nama, isi) => { const l = el('label', 'set', nama); l.append(isi); return l; };

const hari = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function catatBaca() { const h = baca('hari', []); if (!h.includes(hari())) simpan('hari', [...h.slice(-11000), hari()]); }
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
  const pindah = n => { if (n >= 1 && n <= meta.halaman.length) location.hash = `#/m/${n}`; };
  kepala.append(tombol('', '‹', () => location.hash = '#/'), el('b', null, `Halaman ${no}`), tombol('', 'Atur', () => location.hash = '#/atur'));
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
  simpan('akhir', [s0, a0]); catatBaca();
}

export function pengaturan({ atur, terapkan, }) {
  const set = k => v => { atur[k] = v; terapkan(); };
  const geser = isian('range', atur.skala, v => set('skala')(Number(v))); geser.min = .8; geser.max = 1.6; geser.step = .1; geser.value = atur.skala;
  const p = baca('ingat', {}), ubah = k => async v => { p[k] = v; simpan('ingat', p); status.textContent = await jadwalkan(true); };
  const status = el('p', 'sub');
  const grup = (judul, ...isi) => { const g = el('section', 'grup'); g.append(...isi); return [el('p', 'judul', judul), g]; };
  const saklar = (nilai, ubah) => { const i = isian('checkbox', nilai, ubah); i.className = 'saklar'; return i; };
  app.replaceChildren(tombol('pil balik', '‹ Kembali', () => history.back()), el('h1', null, 'Pengaturan'),
    ...grup('Tampilan',
      baris('Mode baca', opsi([['arti', 'Per ayat + terjemah'], ['mushaf', 'Mushaf']], atur.mode ?? 'arti', set('mode'))),
      baris('Ukuran huruf', geser),
      ...[['tajwid', 'Warna tajwid'], ['arti', 'Terjemahan'], ['gelap', 'Mode gelap']].map(([k, n]) => baris(n, saklar(atur[k], set(k))))),
    el('p', 'judul', 'Pilih qori'), kartuQori(() => { mulaiNanti(); location.hash = '#/playlist'; }),
    ...grup('Pengingat',
      baris('Notifikasi waktu sholat', saklar(p.sholat, ubah('sholat'))),
      baris('Pengingat baca harian', isian('time', p.baca ?? '', ubah('baca')))),
    status,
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
    const p = baca('ingat', {}), semua = [];
    const harian = (id, jam, title, body) => { if (!/^\d\d:\d\d$/.test(jam)) return; const [hour, minute] = jam.split(':').map(Number); semua.push({ id, title, body, schedule: { on: { hour, minute }, allowWhileIdle: true } }); };
    harian(1, p.baca, 'Waktunya mengaji', 'Lanjutkan bacaanmu hari ini.');
    if (p.sholat) {
      const l = baca('lokasi', { lat: -6.2, lng: 106.82 });
      for (let d = 0; d < 7; d++) waktuSholat(new Date(Date.now() + d * 864e5), l.lat, l.lng).forEach(([nama, at], i) => {
        if (nama !== 'Terbit' && at > new Date()) semua.push({ id: 100 + d * 10 + i, title: `Waktu ${nama}`, body: 'Sudah masuk waktu sholat.', schedule: { at, allowWhileIdle: true } });
      });
    }
    if (semua.length) await N.schedule({ notifications: semua });
    return `${semua.length} pengingat dijadwalkan.`;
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
  app.replaceChildren(atas, sholat);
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

const kecilkan = (file, lebar, tinggi) => createImageBitmap(file).then(img => {
  const c = el('canvas'); c.width = lebar; c.height = tinggi;
  const s = Math.max(lebar / img.width, tinggi / img.height);
  c.getContext('2d').drawImage(img, (lebar - img.width * s) / 2, (tinggi - img.height * s) / 2, img.width * s, img.height * s);
  return c.toDataURL('image/jpeg', .82);
});
export function halamanProfil() {
  const p = profil(), ganti = (k, w, t) => {
    const i = el('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = async () => { try { p[k] = await kecilkan(i.files[0], w, t); if (simpan('profil', p)) halamanProfil(); } catch { alert('Gambar tidak bisa dipakai.'); } };
    const b = tombol('pil', p[k] ? 'Ganti' : 'Pilih', () => i.click()); return b;
  };
  const nama = isian('text', p.nama ?? '', () => {}); nama.placeholder = 'Nama kamu'; nama.maxLength = 24;
  const judul = el('h1', null, p.nama || 'Sahabat Quran');
  nama.oninput = () => { p.nama = nama.value.trim(); simpan('profil', p); judul.textContent = p.nama || 'Sahabat Quran'; };
  app.replaceChildren(gambar(p.banner, 'banner'), gambar(p.foto, 'avatar besar'), judul,
    el('p', 'sub', `Streak ${streak()} hari · tersimpan di HP ini saja`),
    baris('Username', nama), baris('Foto profil', ganti('foto', 256, 256)), baris('Banner', ganti('banner', 900, 360)),
    tombol('pil balik', 'Pengaturan', () => location.hash = '#/atur'));
}
