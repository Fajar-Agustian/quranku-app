// Belajar Bareng: ruang aktif, obrolan, murottal serempak, belajar ayat, dan panggilan suara.
import { SUPABASE_URL, SUPABASE_KUNCI } from './konfig-bareng.js';
import { sambung } from './realtime.js';
import { panggilan, MAKS } from './panggilan.js';
import { daftar as daftarSuara, diam } from './suara.js';
import { ambil as unduhData } from './jaring.js';
import { tersimpan } from './v2.js';
import { tajwid } from './tajwid.js';

const app = document.getElementById('app'), audio = new Audio();
// Teman yang memutar bacaan lain tidak diganggu lagi oleh suara ruang.
daftarSuara(audio, () => { if (R && !R.tuan) { R.senyap = true; segarkan(); } });
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// Panggilan suara hanya di ruang tertutup (undangan). Ubah ke true untuk membukanya di ruang publik.
const SUARA_DI_RUANG_PUBLIK = false;
const QORI = { '01': 'Abdullah Al-Juhany', '02': 'Abdul Muhsin Al-Qasim', '03': 'Abdurrahman As-Sudais', '04': 'Ibrahim Al-Dossari', '05': 'Misyari Rasyid Al-Afasi', '06': 'Yasser Al-Dosari' };
const JENIS = { ikuti: 'Ikuti murottal', dengar: 'Simak murottal', belajar: 'Tadabbur ayat', tadarus: 'Tadarus bergiliran' };
const SAPA = ['Aamiin', 'Masya Allah', 'Mohon diulang', 'Saya mau bertanya', 'Sudah paham', 'Jazakallah khair'];
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const acakKode = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => HURUF[x % HURUF.length]).join('');
const rapi = (t, n = 24) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const tanpaTautan = t => t.replace(/(https?:\/\/|www\.)\S+|\b[\w-]+\.(com|net|org|id|me|io|ly|gg|xyz)\b\S*/gi, '[tautan]');
const fotoSah = f => typeof f === 'string' && f.length < 9000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f) ? f : '';

const I = {
  balik: 'M15 5l-7 7 7 7', titik: 'M5 12h.01M12 12h.01M19 12h.01', tambah: 'M12 5v14M5 12h14', daftar: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  bagi: 'M18 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6M6 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6M8.5 10.5l7-3.5M8.5 13.5l7 3.5',
  mik: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', mikMati: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M4 3l16 18',
  pengeras: 'M4 9h4l5-4v14l-5-4H4zM17 8a6 6 0 0 1 0 8', pengerasMati: 'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6', telepon: 'M3 15c5-6 13-6 18 0l-3 3-3-2v-3a12 12 0 0 0-6 0v3l-3 2z',
  turun: 'M6 9l6 6 6-6', naik: 'M5 12l7-7 7 7M12 5v14', main: 'M8 5l11 7-11 7z', jeda: 'M8 5v14M16 5v14', maju: 'M6 5l9 7-9 7zM18 5v14', mundur: 'M18 5l-9 7 9 7zM6 5v14',
  kitab: 'M12 6C10 4.500 7 4 3 4.500v14c4-.500 7 0 9 1.500 2-1.500 5-2 9-1.500v-14C17 4 14 4.500 12 6zM12 6v14',
  siaran: 'M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14', kode: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 20h2',
};
const ikon = n => { const s = el('span', 'db-ikon'); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`; return s; };
const tik = (cls, n, label, aksi) => { const b = tombol(cls, null, aksi); b.append(ikon(n)); b.setAttribute('aria-label', label); return b; };
const gantiIkon = (b, n, label) => { b.replaceChildren(ikon(n)); if (label) b.setAttribute('aria-label', label); };
const avatar = (nama, foto, cls = '') => { const a = el('span', `db-avatar ${cls}`, foto ? '' : (rapi(nama)[0] ?? '?').toUpperCase()); if (foto) a.style.backgroundImage = `url(${foto})`; return a; };

// Kunci rahasia tidak boleh ikut dalam APK.
function masalahKonfig() {
  if (!SUPABASE_URL || !SUPABASE_KUNCI) return 'Fitur ini belum disambungkan. Isi alamat dan kunci publik Supabase di www/konfig-bareng.js (panduan: BELAJAR-BARENG.md), lalu buat APK lagi.';
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(SUPABASE_URL)) return 'Alamat Supabase di konfig-bareng.js tidak benar.';
  let peran; try { peran = JSON.parse(atob(SUPABASE_KUNCI.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; } catch {}
  if (SUPABASE_KUNCI.startsWith('sb_secret_') || peran === 'service_role') return 'Itu kunci RAHASIA. Hapus dari aplikasi, ganti dengan kunci publik, lalu buat kunci rahasia baru di Supabase.';
  return '';
}
const soket = (ruang, opsi) => sambung({ url: SUPABASE_URL, kunci: SUPABASE_KUNCI, ruang, ...opsi });

let meta, muat, R = null; // R = ruang yang sedang diikuti
let lobi = null, tab = 'ruang', saya = acakKode(12), ui = {};
const diblokir = new Set(), obrolanUmum = [];
const namaSurah = s => meta.surah[s - 1].nama;
const halaman = () => location.hash === '#/bareng';
const namaSaya = () => rapi(baca('profil', {}).nama);

/* ---------- Lembar bawah ala iOS ---------- */
let tirai;
const tutupLembar = () => { tirai?.remove(); tirai = null; };
function lembar(judul, ...isi) {
  tutupLembar(); tirai = el('div', 'tirai db-tirai');
  const kotak = el('div', 'lembar db-lembar'); kotak.setAttribute('role', 'dialog'); kotak.setAttribute('aria-label', judul);
  kotak.append(el('i', 'db-pegangan'), el('h2', null, judul), ...isi, tombol('db-pil abu', 'Tutup', tutupLembar));
  tirai.onclick = e => { if (e.target === tirai) tutupLembar(); };
  tirai.append(kotak); document.body.append(tirai); return kotak;
}
const isian = (ph, maks, nilai = '') => { const i = el('input', 'db-isian'); i.placeholder = ph; i.maxLength = maks; i.value = nilai; i.setAttribute('aria-label', ph); return i; };
function denganNama(lanjut) {
  if (namaSaya()) return lanjut();
  const n = isian('Nama panggilan', 24);
  lembar('Siapa namamu?', el('p', 'db-ket', 'Nama ini dilihat teman di ruang dan obrolan.'), n, tombol('db-pil', 'Lanjut', () => {
    if (!rapi(n.value)) return n.focus();
    simpan('profil', { ...baca('profil', {}), nama: rapi(n.value) }); tutupLembar(); lanjut();
  }));
  n.focus();
}
// Foto profil dikecilkan supaya ringan saat dikirim ke teman di ruang.
function fotoKecil() {
  const asal = baca('profil', {}).foto;
  if (!/^data:image\//.test(asal ?? '')) return Promise.resolve('');
  return new Promise(ok => {
    const g = new Image();
    g.onload = () => { const c = el('canvas'); c.width = c.height = 72; c.getContext('2d').drawImage(g, 0, 0, 72, 72); ok(fotoSah(c.toDataURL('image/jpeg', .6))); };
    g.onerror = () => ok(''); g.src = asal;
  });
}

/* ---------- Obrolan (dipakai ruang dan obrolan umum) ---------- */
const banjir = new Map();
function terlaluCepat(dari) {
  const kini = Date.now(), t = (banjir.get(dari) ?? []).filter(x => kini - x < 6000);
  t.push(kini); banjir.set(dari, t); return t.length > 5;
}
const jam = t => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
function gelembung(p) {
  const d = el('div', `db-pesan${p.sendiri ? ' sendiri' : ''}`);
  if (p.info) { d.className = 'db-info'; d.textContent = p.teks; return d; }
  if (!p.sendiri) d.append(el('small', 'db-pengirim', p.nama));
  const b = el('button', 'db-gelembung', p.teks);
  if (!p.sendiri) b.onclick = () => lembar(p.nama, tombol('db-pil merah', `Sembunyikan pesan dari ${p.nama}`, () => {
    diblokir.add(p.dari); tutupLembar(); isiObrolan();
  }));
  d.append(b, el('small', 'db-jam', jam(p.waktu)));
  return d;
}
const daftarPesan = () => R ? R.pesan : obrolanUmum;
function isiObrolan() {
  if (!ui.obrolan?.isConnected) return;
  const d = daftarPesan().filter(p => !diblokir.has(p.dari));
  ui.obrolan.replaceChildren(el('div', 'db-info', d.length ? 'Hari ini' : 'Belum ada pesan. Mulai dengan salam.'), ...d.map(gelembung));
  ui.gulir.scrollTop = ui.gulir.scrollHeight;
}
function catatPesan(p) { const d = daftarPesan(); d.push({ waktu: Date.now(), ...p }); if (d.length > 100) d.shift(); isiObrolan(); }
let kirimTerakhir = 0;
function kirimPesan(teks) {
  teks = tanpaTautan(rapi(teks, 300)); const s = R ? R.sambungan : lobi;
  if (!teks || !s || Date.now() - kirimTerakhir < 1500) return false;
  if ((R ? R.status : ui.statusLobi) !== 'tersambung') { catatPesan({ info: true, teks: 'Belum tersambung, pesan belum terkirim.' }); return false; }
  kirimTerakhir = Date.now();
  s.kirim('obrol', { dari: saya, nama: namaSaya(), teks });
  catatPesan({ dari: saya, nama: namaSaya(), teks, sendiri: true });
  return true;
}
const mengetik = new Map();
let ketikTerakhir = 0;
function isiKetik() {
  if (!ui.ketik) return;
  const n = [...mengetik.entries()].filter(([id]) => !diblokir.has(id)).map(([, v]) => v.nama);
  ui.ketik.hidden = !n.length;
  if (n.length) ui.ketik.replaceChildren(el('span', null, `${n.length > 2 ? 'Beberapa orang' : n.join(' dan ')} sedang mengetik`), el('i'), el('i'), el('i'));
}
const berhentiKetik = id => { clearTimeout(mengetik.get(id)?.t); mengetik.delete(id); isiKetik(); };
function terimaKetik(id, nama) {
  if (typeof id !== 'string' || id === saya) return;
  clearTimeout(mengetik.get(id)?.t);
  mengetik.set(id, { nama, t: setTimeout(() => berhentiKetik(id), 3500) }); isiKetik();
}
function kotakTulis() {
  const f = el('div', 'db-tulis'), i = isian('Tulis pesan', 300), kirim = () => denganNama(() => { if (kirimPesan(i.value)) i.value = ''; });
  i.enterKeyHint = 'send'; i.onkeydown = e => { if (e.key === 'Enter') kirim(); };
  i.oninput = () => {
    if (!i.value || !namaSaya() || Date.now() - ketikTerakhir < 2000) return;
    ketikTerakhir = Date.now(); (R ? R.sambungan : lobi)?.kirim('ketik', { dari: saya, nama: namaSaya() });
  };
  ui.ketik = el('div', 'db-ketik'); ui.ketik.hidden = true;
  f.append(ui.ketik, i, tik('db-kirim', 'naik', 'Kirim', kirim));
  return f;
}
const terimaObrol = (isi, nama) => {
  const teks = tanpaTautan(rapi(isi.teks, 300));
  if (!teks || typeof isi.dari !== 'string' || isi.dari === saya || terlaluCepat(isi.dari)) return;
  berhentiKetik(isi.dari); catatPesan({ dari: isi.dari, nama, teks });
};

/* ---------- Lobi: ruang aktif dan obrolan umum ---------- */
let ruangAktif = [];
function sambungLobi() {
  if (lobi) return;
  ui.statusLobi = 'menyambung';
  lobi = soket('lobi', {
    id: saya, data: null,
    status: s => { ui.statusLobi = s; isiRuangAktif(); },
    anggota: orang => {
      ruangAktif = orang.filter(o => /^[A-Z2-9]{6}$/.test(o.kode)).map(o => ({ kode: o.kode, judul: rapi(o.judul, 40) || 'Ruang tanpa nama', host: rapi(o.host) || 'Teman', n: Math.min(Math.max(parseInt(o.n, 10) || 1, 1), 999), mode: JENIS[o.mode] ? o.mode : 'dengar', surah: meta.surah[o.surah - 1]?.nama }))
        .sort((a, b) => b.n - a.n).slice(0, 50);
      isiRuangAktif();
    },
    pesan: (jenis, isi) => { if (jenis === 'obrol' && !R) terimaObrol(isi, rapi(isi.nama) || 'Teman'); else if (jenis === 'ketik' && !R) terimaKetik(isi.dari, rapi(isi.nama) || 'Teman'); },
  });
}
const putusLobi = () => { lobi?.tutup(); lobi = null; ruangAktif = []; };
function isiRuangAktif() {
  if (!ui.daftarRuang?.isConnected) return;
  const q = ui.cari.value.trim().toLowerCase(), d = ruangAktif.filter(r => `${r.judul} ${r.host}`.toLowerCase().includes(q));
  const kosong = { menyambung: 'Menyambung…', terputus: 'Terputus, mencoba lagi…', ditolak: 'Ditolak server. Cek pengaturan Supabase.' }[ui.statusLobi] ?? (q ? 'Tidak ada ruang yang cocok.' : 'Belum ada ruang aktif. Buka ruang pertama!');
  ui.daftarRuang.replaceChildren(...(d.length ? d.map(r => {
    const b = tombol('db-baris', null, () => denganNama(() => masuk(r.kode, false))), t = el('span', 'db-teks');
    t.append(el('b', null, r.judul), el('small', null, `${JENIS[r.mode]}${r.surah ? `, QS ${r.surah}` : ''}`), el('small', null, `Dibimbing ${r.host}, ${r.n} peserta`));
    const tanda = el('span', 'db-avatar'); tanda.append(ikon('kitab')); b.append(tanda, t); return b;
  }) : [el('p', 'db-kosong', kosong)]));
}
function bukaRuangBaru() {
  denganNama(() => {
    const judul = isian('Nama ruang', 40, `Ngaji bareng ${namaSaya()}`);
    const publik = el('input', 'saklar'); publik.type = 'checkbox';
    const pilih = el('select', 'db-isian'); pilih.setAttribute('aria-label', 'Kegiatan');
    for (const [m, t] of Object.entries(JENIS)) pilih.add(new Option(t, m));
    // Tadarus perlu suara, jadi selalu ruang tertutup.
    pilih.onchange = () => { publik.disabled = pilih.value === 'tadarus'; if (publik.disabled) publik.checked = false; };
    const baris = el('label', 'db-saklar', 'Terbuka untuk umum'); baris.append(publik);
    lembar('Buka halaqah', judul, pilih, baris,
      el('p', 'db-ket', 'Mati: hanya yang punya kode bisa masuk, dan ada panggilan suara. Menyala: siapa saja bisa melihat dan masuk, tanpa panggilan suara.'),
      tombol('db-pil', 'Buka halaqah', () => { tutupLembar(); masuk(acakKode(6), true, rapi(judul.value, 40) || 'Ruang ngaji', publik.checked, pilih.value); }));
  });
}
function gabungKode() {
  denganNama(() => {
    const k = isian('Kode 6 karakter', 6); k.classList.add('db-kode'); k.autocapitalize = 'characters';
    const salah = el('p', 'db-ket');
    lembar('Gabung dengan kode', k, salah, tombol('db-pil', 'Gabung', () => {
      const v = k.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (v.length !== 6) return salah.textContent = 'Kode harus 6 huruf/angka.';
      tutupLembar(); masuk(v, false);
    }));
    k.focus();
  });
}
const basis = () => SUPABASE_URL.replace(/\/$/, '');
const b64 = x => btoa(String.fromCharCode(...new Uint8Array(x))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function masukGoogle() {
  if (!window.Capacitor?.isNativePlatform?.()) return lembar('Login Google', el('p', 'db-ket', 'Login Google hanya bisa di aplikasi (APK).'));
  const v = b64(crypto.getRandomValues(new Uint8Array(48))); simpan('pkce', v);
  const c = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)));
  window.open(`${basis()}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent('quranku://masuk')}&code_challenge=${c}&code_challenge_method=s256`, '_blank');
}
let kodeDipakai = '';
async function selesaiGoogle(url) {
  if (!url?.startsWith('quranku://masuk')) return;
  const code = new URLSearchParams(url.split('?')[1]?.split('#')[0]).get('code'), v = baca('pkce', '');
  if (!code || !v || code === kodeDipakai) return; kodeDipakai = code;
  try {
    const res = await fetch(`${basis()}/auth/v1/token?grant_type=pkce`, { method: 'POST', headers: { apikey: SUPABASE_KUNCI, 'Content-Type': 'application/json' }, body: JSON.stringify({ auth_code: code, code_verifier: v }) });
    const d = await res.json(); if (!res.ok) throw new Error();
    const n = rapi(d.user.user_metadata?.full_name) || 'Teman';
    simpan('pkce', ''); simpan('akun', { nama: n, email: d.user.email }); simpan('profil', { ...baca('profil', {}), nama: n }); gambar(); akun();
  } catch { lembar('Gagal masuk', el('p', 'db-ket', 'Coba masuk dengan Google sekali lagi.')); }
}
const App = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins.App;
if (App) { App.addListener('appUrlOpen', e => selesaiGoogle(e.url)); App.getLaunchUrl().then(e => selesaiGoogle(e?.url)); }
function akun() {
  const a = baca('akun', null);
  if (a) return lembar('Akunmu', el('p', 'db-ket tengah', `${a.nama} (${a.email})`), tombol('db-pil merah', 'Keluar akun', () => {
    simpan('akun', null); simpan('profil', { ...baca('profil', {}), nama: '' }); tutupLembar(); gambar();
  }));
  lembar('Masuk', el('p', 'db-ket tengah', 'Pakai akun Google. Tanpa kata sandi baru.'), tombol('db-pil', 'Lanjutkan dengan Google', masukGoogle));
}
function gambarLobi() {
  const layar = el('div', 'db-layar'), atas = el('header', 'db-atas'), kepala = el('div', 'db-judul');
  kepala.append(el('h1', null, 'Belajar Bareng'), tik('db-bulat hijau', 'tambah', 'Buka halaqah', bukaRuangBaru));
  const segmen = el('div', 'db-segmen');
  for (const [k, t] of [['ruang', 'Halaqah'], ['umum', 'Obrolan umum']]) {
    const b = tombol(tab === k ? 'aktif' : '', t, () => { tab = k; gambar(); }); b.setAttribute('aria-pressed', tab === k); segmen.append(b);
  }
  atas.append(tik('db-bulat', 'balik', 'Kembali', () => location.hash = '#/beranda'), kepala, segmen);
  const gulir = el('div', 'db-gulir'); layar.append(atas, gulir); ui.gulir = gulir;
  if (tab === 'ruang') {
    ui.cari = isian('Cari halaqah', 40); ui.cari.type = 'search'; ui.cari.oninput = isiRuangAktif;
    const buka = tombol('db-pil besar', null, bukaRuangBaru); buka.append(ikon('tambah'), 'Buka halaqah');
    const kode = tombol('db-pil besar abu', null, gabungKode); kode.append(ikon('kode'), 'Gabung dengan kode');
    ui.daftarRuang = el('div');
    const dalil = el('p', 'db-dalil', 'Majelis yang membaca dan mempelajari Al-Qur’an dinaungi ketenangan dan rahmat.'); dalil.append(el('small', null, 'Makna hadits riwayat Muslim'));
    const tombolAkun = tombol('db-pil besar abu', baca('akun', null) ? `Akun: ${baca('akun', null).nama}` : 'Masuk dengan Google', akun);
    gulir.append(dalil, tombolAkun, buka, kode, ui.cari, el('p', 'db-label', 'Halaqah berlangsung'), ui.daftarRuang);
    app.replaceChildren(layar); isiRuangAktif();
  } else {
    ui.obrolan = el('div', 'db-obrolan');
    gulir.append(el('p', 'db-ket tengah', 'Jaga adab. Jangan bagikan alamat, nomor HP, atau foto. Ketuk pesan untuk menyembunyikan pengirimnya.'), ui.obrolan);
    layar.append(kotakTulis()); app.replaceChildren(layar); isiObrolan();
  }
}

/* ---------- Audio mengikuti keadaan ruang ---------- */
const bersihkan = k => {
  if (!k || !QORI[k.q] || !JENIS[k.mode]) return null;
  const s = meta.surah[k.s - 1]; if (!s || !Number.isInteger(k.a) || k.a < 1 || k.a > s.jumlah) return null;
  return { mode: k.mode, q: k.q, s: k.s, a: k.a, main: k.main === true, pos: Number.isFinite(k.pos) ? Math.min(Math.max(k.pos, 0), 36000) : 0, n: Number(k.n) || 0,
    judul: rapi(k.judul, 40), giliran: String(k.giliran ?? '').slice(0, 20), ulang: [3, 5].includes(k.ulang) ? k.ulang : 1, laju: [0.75, 1.25].includes(k.laju) ? k.laju : 1, antre: Array.isArray(k.antre) ? k.antre.filter(x => typeof x === 'string').slice(0, 20) : [], publik: k.publik === true,
    daftar: Array.isArray(k.daftar) ? k.daftar.filter(x => Number.isInteger(x) && meta.surah[x - 1]).slice(0, 50) : [] };
};
let kunciAudio = '', urutan = 0;
async function alamat(k) {
  if (k.mode === 'dengar' && k.q === baca('qori', '05')) {
    const lokal = await tersimpan(k.s);
    if (lokal) return window.Capacitor.convertFileSrc(lokal);
  }
  const r = await unduhData(`https://equran.id/api/v2/surat/${k.s}`); if (!r.ok) throw new Error(r.status);
  const d = (await r.json()).data;
  return k.mode === 'dengar' ? d.audioFull[k.q] : d.ayat[k.a - 1].audio[k.q];
}
async function terapkanAudio() {
  const ruang = R, k = ruang?.k; if (!k) return;
  if (k.mode === 'tadarus') { urutan++; kunciAudio = ''; audio.pause(); return; } // peserta sendiri yang membaca
  const kunci = `${k.mode}:${k.q}:${k.s}:${k.mode !== 'dengar' ? `${k.a}:${k.n}` : ''}`;
  if (kunci !== kunciAudio) {
    kunciAudio = kunci; audio.pause(); audio.removeAttribute('src');
    const n = ++urutan;
    try {
      const src = await alamat(k);
      if (n !== urutan || R !== ruang) return;
      audio.src = src;
    } catch { if (n === urutan) { kunciAudio = ''; if (R === ruang) catatPesan({ info: true, teks: 'Audio butuh internet.' }); } return; }
  }
  if (!audio.getAttribute('src')) return;
  audio.playbackRate = k.mode === 'dengar' ? 1 : ruang.k.laju || 1;
  const kini = ruang.k;
  // Samakan posisi dengan pembimbing bila selisihnya lebih dari 2 detik.
  if (!ruang.tuan && kini.mode === 'dengar') {
    const target = kini.pos + (kini.main ? (Date.now() - ruang.diterima) / 1000 : 0);
    if (Math.abs(audio.currentTime - target) > 2) audio.currentTime = target;
  }
  if (!kini.main || ruang.senyap) return audio.pause();
  if (audio.ended) { if (!ruang.tuan) return; audio.currentTime = 0; }
  if (audio.paused) { diam(audio); audio.play().catch(e => { if (e?.name === 'NotAllowedError' && R === ruang) { ruang.senyap = true; segarkan(); } }); }
}

/* ---------- Pembimbing ---------- */
function siarkan() {
  if (!R?.tuan) return;
  if (R.k.mode !== 'dengar' && (R.hitung = (R.hitung || 1)) < (R.k.ulang || 1)) { R.hitung++; return ubah({ n: R.k.n + 1 }); }
  R.hitung = 1;
  if (R.k.mode === 'dengar' && audio.getAttribute('src') && audio.readyState) R.k.pos = audio.currentTime;
  R.sambungan.kirim('keadaan', { dari: saya, ...R.k });
  R.iklan?.lacak(kartuIklan());
}
const kartuIklan = () => ({ kode: R.kode, judul: R.k.judul, host: R.nama, n: Math.max(R.orang.length, 1), surah: R.k.s, mode: R.k.mode });
function ubah(perubahan) {
  if ('a' in perubahan || 's' in perubahan) R.hitung = 1;
  R.k = { ...R.k, ...perubahan }; simpan('daftarBareng', R.k.daftar);
  terapkanAudio().then(siarkan); siarkan(); segarkan();
}
audio.onended = () => {
  if (!R?.tuan) return;
  if (R.k.mode === 'ikuti' && R.k.a < meta.surah[R.k.s - 1].jumlah) return ubah({ a: R.k.a + 1 });
  if (R.k.mode !== 'dengar') return ubah({ main: false });
  const d = R.k.daftar, i = d.indexOf(R.k.s);
  i >= 0 && i + 1 < d.length ? ubah({ s: d[i + 1], a: 1, pos: 0, main: true }) : ubah({ main: false, pos: 0 });
};
audio.onpause = () => { if (R?.tuan && R.k.main && !audio.ended && audio.getAttribute('src')) { R.k.main = false; siarkan(); segarkan(); } };
setInterval(siarkan, 5000);

/* ---------- Masuk dan keluar ruang ---------- */
function lanjutGiliran(d) {
  const k = R.k, a = k.a + d; if (a < 1 || a > meta.surah[k.s - 1].jumlah) return;
  const i = R.orang.findIndex(o => o.id === k.giliran), n = R.orang.length || 1;
  ubah({ a, giliran: R.orang[(Math.max(i, 0) + d + n) % n]?.id ?? saya });
}
async function masuk(kode, tuan, judul, publik, mode = 'dengar') {
  if (R) return;
  const awal = baca('daftarBareng', []).filter(x => meta.surah[x - 1]).slice(0, 50), q = QORI[baca('qori', '05')] ? baca('qori', '05') : '05';
  const ruang = R = { kode, tuan, nama: namaSaya(), foto: '', orang: [], pesan: [], status: 'menyambung', tuanId: tuan ? saya : null, senyap: false, diterima: Date.now(), tutupObrolan: false, telepon: null, layarTelepon: false,
    k: tuan ? { mode, giliran: saya, q, s: awal[0] ?? 1, a: 1, main: false, pos: 0, n: 0, daftar: awal, judul, publik } : null };
  putusLobi(); gambar();
  ruang.foto = await fotoKecil();
  if (R !== ruang) return;
  ruang.sambungan = soket(kode, {
    id: saya, data: { nama: ruang.nama, tuan, foto: ruang.foto },
    status: s => { if (R === ruang) { ruang.status = s; segarkan(); } },
    anggota: orang => {
      if (R !== ruang) return;
      const lama = new Set(ruang.orang.map(o => o.id));
      ruang.orang = orang.map(o => ({ id: o.id, nama: rapi(o.nama) || 'Teman', tuan: o.tuan === true, foto: fotoSah(o.foto) })).sort((a, b) => b.tuan - a.tuan);
      if (lama.size) for (const o of ruang.orang) if (!lama.has(o.id) && o.id !== saya) catatPesan({ info: true, teks: `${o.nama} bergabung` });
      if (ruang.telepon) for (const id of [...ruang.telepon.teman.keys()]) if (!ruang.orang.some(o => o.id === id)) ruang.telepon.buang(id);
      if (!ruang.tuan) {
        ruang.tuanId = ruang.orang.find(o => o.tuan)?.id ?? null;
        if (!ruang.tuanId) { audio.pause(); if (ruang.k) ruang.k.main = false; }
      } else siarkan(); // agar yang baru masuk langsung menyusul
      segarkan();
    },
    pesan: (jenis, isi) => {
      if (R !== ruang) return;
      const dariTuan = !ruang.tuan && isi.dari && isi.dari === ruang.tuanId;
      if (jenis === 'keadaan' && dariTuan) {
        const k = bersihkan(isi); if (!k) return;
        const tanpaPos = x => JSON.stringify({ ...x, pos: 0 }), lama = ruang.k && tanpaPos(ruang.k);
        ruang.k = k; ruang.diterima = Date.now(); terapkanAudio();
        if (lama !== tanpaPos(k)) segarkan();
      } else if (jenis === 'keluarkan' && dariTuan && isi.ke === saya) { keluar(); lembar('Kamu dikeluarkan', el('p', 'db-ket', 'Pembimbing mengeluarkanmu dari ruang.')); }
      else if (jenis === 'tangan' && ruang.tuan && ruang.orang.some(o => o.id === isi.dari)) { const antre = (ruang.k.antre ?? []).filter(x => x !== isi.dari); ubah({ antre: isi.naik === true ? [...antre, isi.dari] : antre }); }
      else if (jenis === 'akhiri' && dariTuan) keluar();
      else if (jenis === 'selesai' && ruang.tuan && ruang.k.mode === 'tadarus' && isi.dari === ruang.k.giliran) lanjutGiliran(1);
      else if (jenis === 'ketik') { const o = ruang.orang.find(x => x.id === isi.dari); if (o) terimaKetik(o.id, o.nama); }
      else if (jenis === 'obrol') { const o = ruang.orang.find(x => x.id === isi.dari); terimaObrol(isi, o?.nama ?? (rapi(isi.nama) || 'Teman')); }
      else if (jenis === 'rtc' && bolehSuara() && ruang.orang.some(o => o.id === isi.dari)) ruang.telepon?.terima(isi);
    },
  });
  if (tuan && publik) ruang.iklan = soket('lobi', { id: saya, data: kartuIklan(), status() {}, anggota() {}, pesan() {} });
}
function keluar() {
  if (!R) return;
  R.telepon?.tutup(); R.iklan?.tutup(); R.sambungan?.tutup(); R = null;
  mengetik.clear(); urutan++; kunciAudio = ''; audio.pause(); audio.removeAttribute('src'); tutupLembar(); tutupTelepon(); gambar();
  const doa = el('p', 'db-doa', 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ'); doa.lang = 'ar';
  lembar('Doa penutup majelis', doa, el('p', 'db-ket tengah', 'Mahasuci Engkau ya Allah dan segala puji bagi-Mu. Aku bersaksi tiada Tuhan selain Engkau. Aku memohon ampun dan bertobat kepada-Mu.'));
}

/* ---------- Halaman ruang ---------- */
function undang() {
  const k = R.k, judul = k?.judul || 'Halaqah', acara = k ? `${JENIS[k.mode]}, QS ${namaSurah(k.s)}` : '';
  const teks = `Assalamu’alaikum. Yuk gabung halaqah “${judul}” di Quranku.\n${acara}\nKode: ${R.kode}\nBuka Belajar Bareng, lalu pilih Gabung dengan kode.`;
  const ket = el('p', 'db-ket tengah'), kartu = el('div', 'db-undangan'), kode = el('div', 'db-kotakkode');
  for (const h of R.kode) kode.append(el('span', null, h));
  kartu.append(ikon('kitab'), el('b', null, judul), el('small', null, acara), kode, el('small', null, `Diundang oleh ${namaSaya()}`));
  const salin = () => navigator.clipboard?.writeText(teks).then(() => ket.textContent = 'Undangan disalin.').catch(() => ket.textContent = 'Gagal menyalin.');
  lembar('Undang teman', kartu,
    tombol('db-pil', 'Kirim lewat WhatsApp', () => window.open(`https://wa.me/?text=${encodeURIComponent(teks)}`, '_blank')),
    tombol('db-pil abu', 'Salin undangan', salin),
    tombol('db-pil abu', 'Aplikasi lain', () => {
      const p = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins.Share;
      (p ? p.share({ text: teks }) : navigator.share ? navigator.share({ text: teks }) : salin())?.catch(() => {});
    }), ket);
}
function barisSurah(s, aksi, ekstra) {
  const r = el('div', 'db-surah'), b = tombol('', null, aksi), t = el('span', 'db-teks'), d = meta.surah[s - 1];
  t.append(el('b', null, d.nama), el('small', null, `${d.jumlah} ayat`));
  b.append(el('span', 'db-nomor', s), t, el('span', 'db-namaarab', d.arab ?? '')); r.append(b); if (ekstra) r.append(ekstra); return r;
}
function antrean() {
  const k = R.k; if (!k) return;
  lembar('Daftar bacaan', ...(k.daftar.length ? k.daftar.map(s => barisSurah(s, () => { if (R.tuan) { ubah(R.k.mode === 'dengar' ? { s, a: 1, pos: 0, main: true } : { s, a: 1, main: false }); tutupLembar(); } },
    R.tuan ? tik('db-hapus', 'tambah', `Hapus ${namaSurah(s)}`, () => { ubah({ daftar: R.k.daftar.filter(x => x !== s) }); antrean(); }) : null))
    : [el('p', 'db-ket', 'Antrean masih kosong.')]));
}
function tambahSurah() {
  if (!R.tuan) return lembar('Pilih surah', el('p', 'db-ket', 'Hanya pembimbing yang mengatur bacaan. Kamu bisa minta lewat obrolan.'));
  const cari = isian('Cari surah', 30), daftar = el('div');
  const isi = () => {
    const q = cari.value.toLowerCase().replace(/[^a-z0-9]/g, '');
    daftar.replaceChildren(...meta.surah.filter(s => String(s.no) === q || s.nama.toLowerCase().replace(/[^a-z0-9]/g, '').includes(q)).map(s => barisSurah(s.no, () => {
      const d = R.k.daftar.includes(s.no) || R.k.daftar.length >= 50 ? R.k.daftar : [...R.k.daftar, s.no];
      ubah(R.k.mode === 'dengar' && R.k.main ? { daftar: d } : { daftar: d, s: s.no, a: 1, pos: 0, main: false }); tutupLembar();
    })));
  };
  cari.oninput = isi; lembar('Pilih surah', cari, daftar); isi();
}
function menuRuang() {
  const isi = [];
  if (R.tuan) for (const [m, t] of Object.entries(JENIS).filter(([m]) => m !== 'tadarus' || !R.k.publik)) isi.push(tombol(`db-pil ${R.k.mode === m ? '' : 'abu'}`, t, () => { ubah({ mode: m, main: false, pos: 0, a: 1, giliran: saya }); tutupLembar(); }));
  if (R.tuan && R.k.mode !== 'dengar') {
    const u = R.k.ulang || 1, l = R.k.laju || 1;
    isi.push(tombol('db-pil abu', `Ulang tiap ayat: ${u}x`, () => { ubah({ ulang: u === 1 ? 3 : u === 3 ? 5 : 1 }); menuRuang(); }),
      tombol('db-pil abu', `Kecepatan: ${l}x`, () => { ubah({ laju: l === 1 ? 0.75 : l === 0.75 ? 1.25 : 1 }); menuRuang(); }));
  }
  if (R.tuan) isi.push(tombol('db-pil merah', 'Akhiri sesi untuk semua', () => { R.sambungan.kirim('akhiri', { dari: saya }); keluar(); }));
  isi.push(tombol('db-pil abu', R.senyap ? 'Nyalakan bacaan di HP saya' : 'Matikan bacaan di HP saya', () => { R.senyap = !R.senyap; terapkanAudio(); segarkan(); tutupLembar(); }),
    tombol('db-pil merah', 'Keluar dari ruang', keluar));
  lembar('Ruang', ...isi);
}
function ketukOrang(o) {
  if (!R.tuan || o.id === saya) return;
  lembar(o.nama, tombol('db-pil merah', `Keluarkan ${o.nama}`, () => { R.sambungan.kirim('keluarkan', { dari: saya, ke: o.id }); tutupLembar(); }));
}
function gambarRuang() {
  const layar = el('div', 'db-layar'), atas = el('header', 'db-atas'), bar = el('div', 'db-navbar');
  ui.judul = el('b'); ui.sub = el('small'); const t = el('div'); t.append(ui.judul, ui.sub);
  bar.append(tik('db-bulat', 'balik', 'Kembali, ruang tetap aktif', () => location.hash = '#/beranda'), t, tik('db-bulat', 'titik', 'Menu ruang', menuRuang));
  atas.append(bar);
  const gulir = ui.gulir = el('div', 'db-gulir');
  ui.kartu = el('div', 'db-kartu'); ui.sampul = el('span', 'db-sampul'); ui.sampul.append(ikon('kitab'));
  ui.lagu = el('b'); ui.ket = el('small'); const teks = el('div', 'db-teks'); teks.append(ui.lagu, ui.ket);
  ui.kendali = el('div', 'db-kendali');
  ui.kartu.append(ui.sampul, teks);
  ui.peran = el('p', 'db-label'); ui.orang = el('div', 'db-orang'); ui.ayat = el('div', 'db-ayat');
  const aksi = el('div', 'db-aksi');
  const bulat = (n, label, f) => { const w = el('div'), b = tik('db-bulat besar', n, label, f); w.append(b, el('small', null, label)); aksi.append(w); return w; };
  bulat('daftar', 'Daftar bacaan', antrean); bulat('kitab', 'Pilih surah', tambahSurah); bulat('bagi', 'Undang', undang); ui.suara = bulat('mik', 'Suara', mulaiTelepon);
  const lipat = tombol('db-lipat', null, () => { R.tutupObrolan = !R.tutupObrolan; segarkan(); });
  lipat.append(el('b', null, 'Obrolan ruang'), ikon('turun')); ui.lipat = lipat;
  ui.obrolan = el('div', 'db-obrolan');
  ui.sapa = el('div', 'db-sapa'); SAPA.forEach(s => ui.sapa.append(tombol('', s, () => kirimPesan(s))));
  gulir.append(ui.kartu, ui.ayat, ui.kendali, ui.peran, ui.orang, aksi, lipat, ui.obrolan);
  layar.append(atas, gulir, ui.sapa, kotakTulis()); app.replaceChildren(layar);
  ui.ayatKunci = ''; segarkan(); isiObrolan();
}
const bolehSuara = () => R?.k && (SUARA_DI_RUANG_PUBLIK || !R.k.publik);
// Perbarui bagian yang berubah saja, supaya pesan yang sedang diketik tidak hilang.
function segarkan() {
  if (R?.layarTelepon) gambarTelepon();
  if (!R || !ui.kartu?.isConnected) return;
  const k = R.k;
  ui.judul.textContent = k?.judul || `Ruang ${R.kode}`;
  ui.sub.textContent = { tersambung: `${R.orang.length} orang · ${k?.publik ? 'publik' : 'tertutup'}`, menyambung: 'Menyambung…', terputus: 'Terputus, mencoba lagi…', ditolak: 'Ditolak server' }[R.status];
  const ada = k && (k.mode !== 'dengar' || k.daftar.length || k.main);
  ui.lagu.textContent = !ada ? 'Belum ada bacaan yang diputar' : k.mode === 'dengar' ? namaSurah(k.s) : `${namaSurah(k.s)} : ${k.a}`;
  const pembaca = k?.mode === 'tadarus' && R.orang.find(o => o.id === k.giliran);
  ui.ket.textContent = !ada ? '' : k.mode === 'tadarus' ? (k.giliran === saya ? 'Giliranmu membaca' : `Giliran ${pembaca?.nama ?? 'peserta'} membaca`) : `${JENIS[k.mode]}, qari ${QORI[k.q]}`;
  ui.kartu.classList.toggle('main', !!k?.main);
  ui.peran.textContent = R.tuan ? 'Peserta (kamu pembimbing)' : R.tuanId ? 'Peserta' : R.status === 'tersambung' ? 'Pembimbing belum ada. Cek kodenya.' : 'Menunggu…';
  ui.orang.replaceChildren(...R.orang.map(o => { const b = tombol('', null, () => ketukOrang(o)); b.append(avatar(o.nama, o.foto, k?.mode === 'tadarus' && o.id === k.giliran ? 'giliran' : ''), el('small', null, o.id === saya ? 'Kamu' : o.nama), el('small', null, o.tuan ? 'Pembimbing' : '')); return b; }));
  // Kendali bacaan
  const isi = [];
  if (k?.mode === 'tadarus') {
    if (R.tuan) isi.push(tombol('db-pil abu', 'Ayat sebelumnya', () => lanjutGiliran(-1)), tombol('db-pil', 'Giliran berikutnya', () => lanjutGiliran(1)));
    else if (k.giliran === saya) isi.push(tombol('db-pil', 'Selesai membaca', () => R.sambungan.kirim('selesai', { dari: saya })));
  } else if (R.tuan && ada) {
    const lompat = d => { if (k.mode !== 'dengar') { const a = k.a + d; if (a >= 1 && a <= meta.surah[k.s - 1].jumlah) ubah({ a, main: k.mode === 'ikuti' && k.main }); return; } const s = k.daftar[k.daftar.indexOf(k.s) + d]; if (s) ubah({ s, a: 1, pos: 0, main: true }); };
    isi.push(tik('db-bulat', 'mundur', k.mode === 'belajar' ? 'Ayat sebelumnya' : 'Surah sebelumnya', () => lompat(-1)),
      tik('db-bulat hijau besar', k.main ? 'jeda' : 'main', k.main ? 'Jeda untuk semua' : 'Putar untuk semua', () => (R.senyap = false, ubah)(k.mode !== 'dengar' ? (k.main ? { main: false } : { main: true, n: k.n + 1 }) : { main: !k.main, pos: audio.currentTime || 0 })),
      tik('db-bulat', 'maju', k.mode === 'belajar' ? 'Ayat berikutnya' : 'Surah berikutnya', () => lompat(1)));
  }
  if (k && !R.tuan) { const naik = k.antre?.includes(saya); isi.push(tombol('db-pil abu', naik ? 'Turunkan tangan' : '✋ Angkat tangan', () => R.sambungan.kirim('tangan', { dari: saya, naik: !naik }))); }
  if (R.tuan) for (const id of k?.antre ?? []) { const o = R.orang.find(x => x.id === id); if (o) isi.push(tombol('db-pil abu', `✋ Persilakan ${o.nama}`, () => { ubah({ antre: R.k.antre.filter(x => x !== id), giliran: id }); kirimPesan(`Silakan, ${o.nama}`); })); }
  if (R.senyap) isi.push(tombol('db-pil', 'Ketuk untuk mendengar', () => { R.senyap = false; terapkanAudio(); segarkan(); }));
  ui.kendali.replaceChildren(...isi);
  // Ayat yang sedang dipelajari
  const kunci = k && k.mode !== 'dengar' ? `${k.s}:${k.a}` : '';
  if (kunci !== ui.ayatKunci) {
    ui.ayatKunci = kunci; ui.ayat.replaceChildren();
    if (kunci) muat(k.s).then(d => {
      if (ui.ayatKunci !== kunci) return;
      const [arab, arti] = d.ayat[k.a - 1], p = el('p', 'arab'); p.lang = 'ar';
      for (const b of tajwid(arab)) p.append(el('span', b.k, b.t));
      ui.ayat.replaceChildren(p, el('p', null, arti));
    }).catch(() => ui.ayat.replaceChildren(el('p', null, 'Data ayat belum ada.')));
  }
  ui.suara.hidden = !bolehSuara();
  ui.suara.classList.toggle('aktif', !!R.telepon);
  ui.suara.lastChild.textContent = R.telepon ? 'Suara aktif' : 'Suara';
  ui.lipat.classList.toggle('tutup', R.tutupObrolan); ui.lipat.setAttribute('aria-expanded', !R.tutupObrolan);
  ui.obrolan.hidden = ui.sapa.hidden = R.tutupObrolan;
}

/* ---------- Panggilan suara ---------- */
let layarTelepon;
const tutupTelepon = () => { layarTelepon?.remove(); layarTelepon = null; if (R) R.layarTelepon = false; };
async function mulaiTelepon() {
  const ruang = R; if (!bolehSuara() || ruang.status !== 'tersambung') return;
  if (!ruang.telepon) {
    if (ruang.memanggil) return;
    ruang.memanggil = true;
    try {
      const t = await panggilan({ id: saya, kirim: isi => ruang.sambungan.kirim('rtc', isi), berubah: () => { if (R === ruang) segarkan(); } });
      if (R !== ruang) return t.tutup();
      ruang.telepon = t;
    } catch { return lembar('Mikrofon tidak bisa dipakai', el('p', 'db-ket', 'Beri izin mikrofon untuk Quranku di pengaturan HP, lalu coba lagi.')); }
    finally { ruang.memanggil = false; }
  }
  ruang.layarTelepon = true; segarkan();
}
function gambarTelepon() {
  const t = R.telepon; if (!t) return tutupTelepon();
  if (!layarTelepon) { layarTelepon = el('div', 'db-telepon'); layarTelepon.setAttribute('role', 'dialog'); layarTelepon.setAttribute('aria-label', 'Panggilan suara'); document.body.append(layarTelepon); }
  const atas = el('header'), judul = el('div'); judul.append(el('b', null, R.k.judul || 'Panggilan suara'), el('small', null, `${t.teman.size + 1} dari ${MAKS} orang`));
  atas.append(tik('db-bulat', 'turun', 'Kecilkan, panggilan tetap berjalan', tutupTelepon), judul);
  const petak = el('div', `db-petak n${Math.min(t.teman.size + 1, 3)}`);
  const ubin = (nama, foto, ket) => { const u = el('div', 'db-ubin'); u.append(avatar(nama, foto), el('span', null, ket ? `${nama} · ${ket}` : nama)); petak.append(u); };
  ubin('Kamu', R.foto, t.bisu ? 'mik mati' : '');
  for (const [id, x] of t.teman) { const o = R.orang.find(v => v.id === id); ubin(o?.nama ?? 'Teman', o?.foto, x.status === 'tersambung' ? '' : x.status === 'gagal' ? 'gagal, jaringan memblokir' : 'menyambung…'); }
  if (!t.teman.size) petak.append(el('p', 'db-kosong', 'Menunggu teman menekan tombol Suara.'));
  const bawah = el('footer');
  bawah.append(tik(`db-bulat${t.bisu ? ' putih' : ''}`, t.bisu ? 'mikMati' : 'mik', t.bisu ? 'Nyalakan mikrofon' : 'Matikan mikrofon', () => { t.bisu = !t.bisu; gambarTelepon(); }),
    tik(`db-bulat${R.senyap ? ' putih' : ''}`, R.senyap ? 'pengerasMati' : 'pengeras', R.senyap ? 'Nyalakan bacaan' : 'Matikan bacaan', () => { R.senyap = !R.senyap; terapkanAudio(); segarkan(); }),
    tik('db-bulat merah', 'telepon', 'Tutup panggilan', () => { t.tutup(); R.telepon = null; tutupTelepon(); segarkan(); }));
  layarTelepon.replaceChildren(atas, petak, bawah);
}

/* ---------- Pintu masuk halaman ---------- */
addEventListener('hashchange', () => {
  if (halaman()) return;
  tutupLembar(); tutupTelepon();
  if (!R) putusLobi(); // tidak perlu tersambung bila halaman ditinggalkan
});
function gambar() {
  if (!halaman()) return;
  ui = { statusLobi: ui.statusLobi };
  const salah = masalahKonfig();
  if (salah) return app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = '#/beranda'), el('h1', null, 'Belajar Bareng'), el('p', 'ist-salam', salah));
  if (R) return gambarRuang();
  sambungLobi(); gambarLobi();
}
export async function bareng(ctx) { ({ meta, muat } = ctx); gambar(); app.scrollTo(0, 0); }
