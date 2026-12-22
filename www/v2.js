import { ceklis } from './ibadah.js';
import { waktuSholat } from './sholat.js';
const app = document.getElementById('app'), pemain = document.getElementById('pemain');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const cap = () => window.Capacitor, asli = () => cap()?.isNativePlatform?.();

/* Tab bawah */
const IKON = { Beranda: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', "Qur'an": 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14', Hadits: 'M6 3h12v18l-6-4-6 4z', Sholat: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2', Profil: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6' };
const TUJUAN = { Beranda: '#/beranda', "Qur'an": '#/', Hadits: '#/hadits', Sholat: '#/sholat', Profil: '#/profil' };
let lensa, pilihan = 0, seret = false;
const nav = document.getElementById('tab'), nama = Object.keys(TUJUAN);
const geser = x => lensa.style.transform = `translateX(${x}px)`;
const lebar = () => (nav.clientWidth - 10) / nama.length;
const sorot = n => nav.querySelectorAll('button').forEach((b, i) => b.classList.toggle('aktif', i === n));
function pasang() {
  lensa = el('i', 'lensa'); nav.append(lensa);
  nama.forEach((n, i) => {
    const b = tombol('', null, e => { if (e.detail === 0) location.hash = TUJUAN[n]; });
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${IKON[n]}"/></svg>`;
    b.append(el('span', null, n)); nav.append(b);
  });
  const ikuti = e => {
    const x = Math.min(Math.max(e.clientX - nav.getBoundingClientRect().left - 5 - lebar() / 2, 0), lebar() * (nama.length - 1));
    geser(x); pilihan = Math.round(x / lebar()); sorot(pilihan);
  };
  nav.onpointerdown = e => { seret = true; nav.setPointerCapture(e.pointerId); nav.classList.add('tekan'); ikuti(e); };
  nav.onpointermove = e => seret && ikuti(e);
  const lepas = batal => { if (!seret) return; seret = false; nav.classList.remove('tekan'); if (!batal) location.hash = TUJUAN[nama[pilihan]]; tab(location.hash.slice(2).split('/')[0]); };
  nav.onpointerup = () => lepas(false); nav.onpointercancel = () => lepas(true);
}
export function tab(bagian) {
  if (!lensa) pasang();
  const n = nama.findIndex(k => TUJUAN[k].slice(2) === bagian);
  nav.hidden = n < 0; document.body.classList.toggle('bertab', n >= 0);
  if (n < 0) return;
  sorot(n); geser(n * lebar());
}

/* Animasi: muncul saat digulir */
const tampil = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
  e.target.style.transitionDelay = `${Math.min(i, 6) * 45}ms`;
  e.target.classList.add('tampil'); tampil.unobserve(e.target);
}));
export function animasikan() {
  tampil.disconnect();
  app.classList.remove('masuk'); void app.offsetWidth; app.classList.add('masuk');
  app.querySelectorAll('.ayat,.baris,.hadits').forEach(x => { x.classList.add('muncul'); tampil.observe(x); });
}

/* Gulir otomatis yang halus */
let raf = 0;
export function stopGulir() { cancelAnimationFrame(raf); raf = 0; }
export function gulirOtomatis() {
  if (raf) return stopGulir();
  let lalu = performance.now(), sisa = 0;
  const jalan = t => {
    sisa += (t - lalu) * .022; lalu = t;
    const px = Math.floor(sisa); if (px) { app.scrollBy(0, px); sisa -= px; }
    raf = requestAnimationFrame(jalan);
  };
  raf = requestAnimationFrame(jalan);
}
addEventListener('touchstart', e => { if (!e.target.closest('button')) stopGulir(); }, { passive: true });

/* Murottal: diunduh per surah ke penyimpanan aplikasi */
const audio = new Audio();
const qori = () => { try { const q = JSON.parse(localStorage.getItem('qori')); return /^0[1-6]$/.test(q) ? q : '05'; } catch { return '05'; } };
const berkas = no => ({ path: `murottal/${qori()}-${no}.mp3`, directory: 'DATA' });
export async function alamat(no) {
  const r = await fetch(`https://equran.id/api/v2/surat/${no}`); if (!r.ok) throw new Error(r.status);
  return (await r.json()).data.audioFull[qori()];
}
export const namaBerkas = no => `${qori()}-${no}.mp3`;
export const latar = () => asli() ? cap().Plugins.Unduh : null;
export async function tersimpan(no) {
  if (!asli()) return null;
  const luar = (await latar()?.status().catch(() => null))?.selesai[namaBerkas(no)];
  if (luar) return luar;
  try { await cap().Plugins.Filesystem.stat(berkas(no)); return (await cap().Plugins.Filesystem.getUri(berkas(no))).uri; }
  catch { return null; }
}
export async function unduh(s) {
  const { Filesystem, FileTransfer } = cap().Plugins;
  const tmp = { path: `murottal/${s.no}.tmp`, directory: 'DATA' };
  await Filesystem.mkdir({ path: 'murottal', directory: 'DATA', recursive: true }).catch(() => {});
  try {
    await FileTransfer.downloadFile({ url: await alamat(s.no), path: (await Filesystem.getUri(tmp)).uri });
    await Filesystem.rename({ from: tmp.path, to: berkas(s.no).path, directory: 'DATA', toDirectory: 'DATA' });
  } catch (e) { await Filesystem.deleteFile(tmp).catch(() => {}); throw e; }
}
export async function murottal(s) {
  const ada = await tersimpan(s.no);
  const info = el('span', null, `${s.nama}${ada ? ' · tersimpan' : ''}`);
  const gagal = t => info.textContent = t;
  const main = tombol('', 'Putar', async () => {
    if (!audio.paused) return audio.pause();
    const uri = await tersimpan(s.no);
    let src;
    try { src = uri ? cap().convertFileSrc(uri) : await alamat(s.no); } catch { return gagal('Perlu koneksi internet'); }
    if (audio.dataset.src !== src) { audio.src = src; audio.dataset.src = src; }
    audio.play().catch(() => gagal('Gagal memutar. Cek koneksi.'));
  });
  const sesi = window.Capacitor?.Plugins?.MediaSession;
  const lapor = playbackState => sesi?.setPlaybackState({ playbackState }).catch(() => {});
  sesi?.setMetadata({ title: s.nama, artist: 'Murottal Quranku' }).catch(() => {});
  sesi?.setActionHandler({ action: 'play' }, () => audio.play());
  sesi?.setActionHandler({ action: 'pause' }, () => audio.pause());
  audio.onplay = () => { main.textContent = 'Jeda'; lapor('playing'); };
  audio.onpause = () => { main.textContent = 'Putar'; lapor('paused'); };
  const simpan = tombol('', ada ? 'Hapus' : 'Unduh', async () => {
    if (!asli()) return gagal('Unduhan hanya di APK');
    simpan.disabled = true;
    try {
      if (await tersimpan(s.no)) { audio.pause(); delete audio.dataset.src; await latar()?.hapus({ nama: namaBerkas(s.no) }); await cap().Plugins.Filesystem.deleteFile(berkas(s.no)).catch(() => {}); }
      else { gagal('Mengunduh…'); await unduh(s); }
      await murottal(s);
    } catch { gagal('Unduhan gagal'); simpan.disabled = false; }
  });
  if (!audio.paused && audio.dataset.no !== String(s.no)) audio.pause();
  audio.dataset.no = s.no; main.textContent = audio.paused ? 'Putar' : 'Jeda';
  pemain.replaceChildren(info, main, simpan, tombol('', '✕', tutupPemain));
  pemain.hidden = false;
}
export function tutupPemain() { audio.pause(); window.Capacitor?.Plugins?.MediaSession?.setPlaybackState({ playbackState: 'none' }).catch(() => {}); pemain.hidden = true; }

/* Waktu sholat */
const KOTA = { Jakarta: [-6.2, 106.82], Bekasi: [-6.24, 107], Bandung: [-6.91, 107.61], Yogyakarta: [-7.8, 110.36], Surabaya: [-7.26, 112.75], Medan: [3.59, 98.67], Makassar: [-5.14, 119.43], Jayapura: [-2.53, 140.72] };
function kepala(judul) {
  app.replaceChildren(tombol('kembali-teks', '‹ Kembali', () => location.hash = '#/'), el('h1', null, judul));
}
let jeda;
export function halamanSholat() {
  let lok;
  try { lok = JSON.parse(localStorage.getItem('lokasi')); } catch {}
  if (!(Math.abs(lok?.lat) <= 60 && Math.abs(lok?.lng) <= 180)) lok = { nama: 'Jakarta', lat: -6.2, lng: 106.82 };
  const pakai = baru => { try { localStorage.setItem('lokasi', JSON.stringify(baru)); } catch {} halamanSholat(); animasikan(); };
  kepala('Waktu Sholat');
  app.append(el('p', 'sub', `${lok.nama} · ${new Date().toLocaleDateString('id-ID', { dateStyle: 'full' })}`));
  const kini = new Date(), daftar = waktuSholat(kini, lok.lat, lok.lng);
  const lanjut = daftar.find(([n, t]) => n !== 'Terbit' && t > kini)?.[0] ?? 'Subuh';
  const target = daftar.find(([n, t]) => n === lanjut && t > kini)?.[1]
    ?? waktuSholat(new Date(Date.now() + 864e5), lok.lat, lok.lng)[0][1];
  const jam = t => t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const sisa = el('small'), hero = el('div', 'hero utama'), kartu = el('section', 'grup');
  hero.append(el('small', null, 'Sholat berikutnya'), el('b', null, `${lanjut} ${jam(target)}`), sisa);
  app.append(hero, kartu);
  const hitung = () => {
    const m = Math.ceil((target - Date.now()) / 6e4);
    if (m <= 0) { if (location.hash === '#/sholat') halamanSholat(); return; }
    sisa.textContent = `${Math.floor(m / 60)} jam ${m % 60} menit lagi`;
  };
  clearInterval(jeda); hitung(); jeda = setInterval(() => sisa.isConnected ? hitung() : clearInterval(jeda), 15000);
  for (const [nama, t] of daftar) {
    const b = el('div', `baris${nama === lanjut ? ' berikut' : ''}`);
    b.append(el('span', null, { Subuh: '🌌', Terbit: '🌅', Dzuhur: '☀️', Ashar: '🌤️', Maghrib: '🌇', Isya: '🌙' }[nama]), el('span', null, nama), el('b', null, t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })));
    kartu.append(b);
  }
  app.append(ceklis());
  const pilih = el('select', 'cari'); pilih.append(new Option('Pilih kota', ''), ...Object.keys(KOTA).map(k => new Option(k)));
  pilih.onchange = () => { const k = KOTA[pilih.value]; if (k) pakai({ nama: pilih.value, lat: k[0], lng: k[1] }); };
  const gps = tombol('cari', 'Pakai lokasi saya', async () => {
    try {
      const p = asli() ? await cap().Plugins.Geolocation.getCurrentPosition()
        : await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no));
      pakai({ nama: 'Lokasi saya', lat: p.coords.latitude, lng: p.coords.longitude });
    } catch { gps.textContent = 'Lokasi tidak bisa diakses, pilih kota'; }
  });
  const lokasi = el('section', 'grup');
  lokasi.append(pilih, gps);
  app.append(el('p', 'judul', 'Lokasi'), lokasi, el('p', 'sub', 'Perkiraan hitungan. Cocokkan dengan jadwal Kemenag setempat.'));
}

