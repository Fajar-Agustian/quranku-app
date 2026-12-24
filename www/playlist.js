import { daftar as daftarSuara } from './suara.js';
import { adaBerkas, alamat, tersimpan, tutupPemain, latar, namaBerkas } from './v2.js';
const app = document.getElementById('app'), audio = new Audio();
daftarSuara(audio);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const album = () => { try { return JSON.parse(localStorage.getItem('album')) || {}; } catch { return {}; } };
const set = (k, v) => { try { localStorage.setItem('album', JSON.stringify({ ...album(), [k]: v })); } catch { alert('Penyimpanan penuh.'); } };
const QORI = [['06', 'Yasser Al-Dosari'], ['05', 'Misyari Rasyid Al-Afasi'], ['03', 'Abdurrahman As-Sudais'], ['01', 'Abdullah Al-Juhany'], ['02', 'Abdul Muhsin Al-Qasim'], ['04', 'Ibrahim Al-Dossari']];
const qori = () => { try { return JSON.parse(localStorage.getItem('qori')) || '05'; } catch { return '05'; } };
let tunggu = false;
export const mulaiNanti = () => { tunggu = true; };
export function kartuQori(dengar) {
  const rak = el('div', 'rak');
  for (const [id, nama] of QORI) {
    const k = el('div', `qori${id === qori() ? ' dipilih' : ''}`), t = el('div');
    t.append(el('small', null, id === qori() ? '114 surah · dipilih' : '114 surah'), el('b', null, nama),
      tombol('pil', '▶ Dengarkan', () => { try { localStorage.setItem('qori', JSON.stringify(id)); } catch {} dengar(); }));
    k.append(el('span', 'wajah', nama.split(' ').slice(0, 2).map(x => x[0]).join('')), t); rak.append(k);
  }
  return rak;
}
const DURASI = '1:03 125:51 78:38 79:51 62:51 72:20 82:56 30:35 60:35 45:00 46:22 42:07 20:27 20:29 16:05 42:20 33:19 33:26 21:24 27:17 26:20 29:35 24:56 30:43 18:31 30:43 26:14 31:53 21:21 19:34 12:04 8:53 29:13 19:05 17:47 17:49 24:20 17:52 27:20 26:18 19:23 19:39 20:38 9:47 10:07 16:07 12:27 12:11 8:31 9:22 9:13 8:15 7:51 8:13 11:28 12:06 13:39 10:15 10:36 7:41 5:02 3:43 4:27 5:34 6:10 6:08 7:38 7:45 6:55 5:27 4:50 5:44 4:13 5:33 3:41 5:24 4:55 4:54 4:25 3:49 2:47 2:26 5:19 2:49 3:27 1:49 1:57 2:23 3:42 2:09 1:33 2:01 1:14 0:52 1:14 1:44 0:54 2:15 1:09 1:19 1:12 1:12 0:36 1:07 0:58 0:52 1:07 0:33 1:03 0:44 0:51 0:31 0:42 1:00'.split(' ');
import { potong } from './potong.js';
import * as pulau from './pulau.js';
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const MUTU = [['32', 'Hemat · 32 kbps'], ['64', 'Sedang · 64 kbps'], ['128', 'Jernih · 128 kbps'], ['192', 'Terjernih · 192 kbps']];
// Pilihan kualitas hanya untuk Al-Afasi; qori lain 128 kbps.
const mutu = () => qori() === '05' ? baca('mutu', '128') : '128';
const nama = no => mutu() === '128' ? namaBerkas(no) : `05-${mutu()}-${no}.mp3`;
const sumber = async no => mutu() === '128' ? alamat(no) : `https://cdn.islamic.network/quran/audio-surah/${mutu()}/ar.alafasy/${no}.mp3`;
const lokal = async no => mutu() === '128' ? tersimpan(no) : (await latar()?.status().catch(() => null))?.selesai[nama(no)] ?? null;
const ada = url => new Promise(ok => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => ok(true); a.onerror = () => ok(false); setTimeout(() => ok(false), 8000); a.src = url; });
let antrean = [], i = 0, kini, semua = [], gambarUlang = () => {}, habis = 0, akhirSurah = false;
let acak = baca('acak', false), ulang = baca('ulang', 'semua'), pesanTidur = '';
const sesi = () => window.Capacitor?.Plugins?.MediaSession;
const kocok = a => { for (let n = a.length - 1; n > 0; n--) { const r = Math.floor(Math.random() * (n + 1)); [a[n], a[r]] = [a[r], a[n]]; } return a; };
function susun(awal) {
  const sisa = semua.filter(x => x.no !== awal.no);
  antrean = acak ? [awal, ...kocok(sisa)] : [...semua];
  i = antrean.findIndex(x => x.no === awal.no);
}
async function main(s) {
  kini = s; tutupPemain(); gambarUlang(); keIsland();
  try {
    const uri = await lokal(s.no);
    audio.src = uri ? window.Capacitor.convertFileSrc(uri) : await sumber(s.no);
    await audio.play();
    sesi()?.setMetadata({ title: s.nama, artist: QORI.find(q => q[0] === qori())[1] }).catch(() => {});
    for (const [action, f] of [['play', () => audio.play()], ['pause', () => audio.pause()], ['nexttrack', () => lompat(1)], ['previoustrack', () => lompat(-1)]]) sesi()?.setActionHandler({ action }, f);
  } catch { alert('Gagal memutar. Cek koneksi atau ganti kualitas.'); }
}
const mulai = s => { const awal = s ?? (acak ? semua[Math.floor(Math.random() * semua.length)] : semua[0]); susun(awal); main(awal); };
const lompat = d => { if (antrean.length) main(antrean[i = (i + d + antrean.length) % antrean.length]); };
const keIsland = () => pulau.perbarui(kini ? { judul: kini.nama, main: !audio.paused } : null);
const putarJeda = () => !kini ? mulai() : audio.paused ? audio.play() : audio.pause();
// Timer tidur
const berhenti = () => { habis = 0; akhirSurah = false; pesanTidur = ''; audio.pause(); gambarUlang(); };
const cekTidur = () => { if (habis && Date.now() >= habis) berhenti(); };
setInterval(cekTidur, 1000);
audio.onended = () => {
  if (akhirSurah) return berhenti();
  if (ulang === 'satu') return audio.play();
  if (ulang === 'mati' && i === antrean.length - 1) return;
  lompat(1);
};
audio.onplay = audio.onpause = () => { sesi()?.setPlaybackState({ playbackState: audio.paused ? 'paused' : 'playing' }).catch(() => {}); gambarUlang(); keIsland(); };
const waktu = d => Number.isFinite(d) ? `${Math.floor(d / 60)}:${String(Math.floor(d % 60)).padStart(2, '0')}` : '0:00';
function aturTidur(v) {
  habis = 0; akhirSurah = v === 'surah'; pesanTidur = akhirSurah ? 'Berhenti di akhir surah' : '';
  if (v === 'jam') {
    const t = prompt('Berhenti pukul berapa? (contoh 22:30)', baca('jamTidur', '22:00'))?.trim().replace('.', ':');
    if (/^([01]?\d|2[0-3]):[0-5]\d$/.test(t ?? '')) { const [h, m] = t.split(':'), d = new Date(); d.setHours(h, m, 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1); habis = +d; simpan('jamTidur', t); }
  } else if (+v) habis = Date.now() + v * 6e4;
  if (habis) pesanTidur = `Berhenti pukul ${new Date(habis).toTimeString().slice(0, 5)}`;
  gambarUlang();
}
const I = { balik: 'M15 5l-7 7 7 7', cari: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4', titik: 'M5 12h.01M12 12h.01M19 12h.01', main: 'M7 4l13 8-13 8z', jeda: 'M8 5v14M16 5v14', maju: 'M5 5l10 7-10 7zM19 5v14', mundur: 'M19 5L9 12l10 7zM5 5v14', acak: 'M16 4h4v4M4 20L20 4M20 16v4h-4M15 15l5 5M4 4l5 5', ulang: 'M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4', unduh: 'M12 4v11M7 11l5 5 5-5M5 20h14', sisip: 'M4 6h11M4 11h11M4 16h6M18 13v7M14.500 16.500h7', akhir: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', bagi: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', foto: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', pena: 'M4 20l1-5L16 4l4 4L9 19z', hapus: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13' };
const ikon = n => { const e = el('span', 'ik'); e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`; return e; };
const tik = (n, label, f, c = '') => { const b = tombol(c, null, f); b.append(ikon(n)); b.setAttribute('aria-label', label); return b; };
const butir = (n, teks, f, c = '') => { const b = tombol(c, null, f); b.append(el('span', null, teks), ikon(n)); return b; };
const detik = t => t.split(':').reduce((a, b) => a * 60 + +b, 0);
pulau.pasang({ jeda: () => putarJeda(), maju: () => lompat(1), mundur: () => lompat(-1) });
export function halaman(meta) {
  const a = album(), urut = a.urut || 'no', foto = a.cover?.startsWith('data:image/jpeg') ? a.cover : '';
  semua = [...meta.surah].sort((x, y) => urut === 'nama' ? x.nama.localeCompare(y.nama) : urut === 'durasi' ? detik(DURASI[y.no - 1]) - detik(DURASI[x.no - 1]) : x.no - y.no);
  const namaQori = () => QORI.find(q => q[0] === qori())[1];
  const gambar = c => { const d = el('div', c, foto ? '' : 'القرآن'); if (foto) d.style.backgroundImage = `url(${foto})`; return d; };
  const status = el('p', 'pinfo'), tirai = el('div', 'tirai'), lembar = el('div', 'lembar'); tirai.hidden = true; tirai.append(lembar);
  tirai.onclick = e => { if (e.target === tirai) tirai.hidden = true; };
  const buka = (...isi) => { lembar.replaceChildren(...isi); tirai.hidden = false; };
  const tutup = f => () => { tirai.hidden = true; f(); };
  const pilihan = (label, opsi, nilai, f) => { const p = el('select'); for (const [v, t] of opsi) p.append(new Option(t, v)); p.value = nilai; p.onchange = () => { tirai.hidden = true; f(p.value); }; const l = el('label', null, label); l.append(p); return l; };
  const unduhDaftar = async daftar => {
    const L = latar(); if (!L) return status.textContent = 'Unduhan hanya tersedia di APK';
    let gagal = 0, n = 0;
    for (const s of daftar) {
      try { if (!await lokal(s.no)) await L.mulai({ url: await sumber(s.no), nama: nama(s.no), judul: `Murottal ${s.nama}` }); } catch { gagal++; }
      status.textContent = `Menyiapkan ${++n}/${daftar.length}. Jangan tutup dulu.`;
    }
    status.textContent = gagal ? `${gagal} gagal, coba lagi` : 'Unduhan berjalan di latar';
    pantau();
  };
  const pantau = async () => {
    const st = await latar()?.status().catch(() => null); if (!st || !status.isConnected) return;
    let n = 0;
    for (const r of baris) {
      const no = +r.dataset.no, ada = !!st.selesai[nama(no)] || (mutu() === '128' && await adaBerkas(no));
      r.classList.toggle('offline', ada); if (ada) n++;
    }
    const jalan = semua.some(s => st.aktif[nama(s.no)] != null);
    status.textContent = n || jalan ? `${n}/114 tersimpan${jalan ? ', mengunduh…' : ''}` : '';
    if (jalan) setTimeout(pantau, 2000);
  };
  const sisip = (s, diAkhir) => {
    if (!kini) { susun(s); return main(s); }
    if (s.no === kini.no) return;
    antrean = antrean.filter(x => x.no !== s.no); i = antrean.findIndex(x => x.no === kini.no);
    antrean.splice(diAkhir ? antrean.length : i + 1, 0, s);
  };
  const bagi = teks => navigator.share ? navigator.share({ text: teks }).catch(() => {}) : navigator.clipboard?.writeText(teks).then(() => status.textContent = 'Teks disalin');
  const file = el('input'); file.type = 'file'; file.accept = 'image/*';
  file.onchange = async () => {
    try { const hasil = await potong(file.files[0], 600, 600, false); file.value = ''; if (hasil) { set('cover', hasil); halaman(meta); } }
    catch { alert('Gambar tidak bisa dipakai.'); }
  };
  const menuAlbum = () => buka(
    butir('unduh', 'Unduh seluruh surah', tutup(() => unduhDaftar(semua))),
    pilihan('Kualitas unduhan', qori() === '05' ? MUTU : [MUTU[2]], mutu(), async v => {
      status.textContent = 'Memeriksa kualitas…';
      if (v !== '128' && !await ada(`https://cdn.islamic.network/quran/audio-surah/${v}/ar.alafasy/1.mp3`)) return status.textContent = 'Kualitas itu tidak tersedia';
      simpan('mutu', v); halaman(meta);
    }),
    pilihan('Timer tidur', [['aktif', pesanTidur || 'Pilih'], ['0', 'Mati'], ['15', '15 menit'], ['30', '30 menit'], ['60', '60 menit'], ['surah', 'Akhir surah'], ['jam', 'Pilih jam…']], 'aktif', aturTidur),
    butir('sisip', 'Dynamic Island', () => buka(el('b', null, 'Dynamic Island'), pulau.pengaturan())),
    butir('bagi', 'Bagikan', tutup(() => bagi(`Murottal Al-Qur'an, ${namaQori()} di Quranku`))),
    butir('foto', 'Ganti sampul', tutup(() => file.click())),
    butir('pena', 'Ganti nama', tutup(() => { const n = prompt('Nama playlist', a.nama || 'Al-Qur’an'); if (n?.trim()) { set('nama', n.trim().slice(0, 40)); halaman(meta); } })));
  const menuSurah = s => {
    const atas = el('div', 'dua'); atas.append(butir('sisip', 'Putar berikutnya', tutup(() => sisip(s))), butir('akhir', 'Tambah di akhir', tutup(() => sisip(s, true))));
    buka(el('b', null, s.nama), atas, butir('unduh', 'Unduh', tutup(() => unduhDaftar([s]))), butir('bagi', 'Bagikan', tutup(() => bagi(`Surah ${s.nama}, ${namaQori()} di Quranku`))),
      butir('hapus', 'Hapus unduhan', tutup(async () => { await latar()?.hapus({ nama: nama(s.no) }); status.textContent = `Unduhan ${s.nama} dihapus`; await pantau(); }), 'merah'));
  };
  const baris = semua.map(s => {
    const r = el('div', 'lagu'), b = tombol('', null, () => { susun(s); main(s); }), t = el('span', null, `${String(s.no).padStart(3, '0')}  ${s.nama}`);
    t.append(el('small', null, `${namaQori()}${qori() === '05' ? ` • ${DURASI[s.no - 1]}` : ''}`)); const tanda = el('span', 'tanda-offline'); tanda.title = 'Tersimpan, bisa diputar offline';
    tanda.innerHTML = '<svg viewBox="0 0 24 24" role="img" aria-label="Tersimpan offline"><path d="M7 18h10a4 4 0 0 0 1-7.9A6 6 0 0 0 8 8a5 5 0 0 0-1 10zM4 4l16 16"/></svg>';
    t.lastChild.prepend(tanda); b.append(gambar('kecil'), t);
    r.append(b, tik('titik', `Menu ${s.nama}`, () => menuSurah(s), 'titik')); r.dataset.no = s.no; r.dataset.cari = `${s.no} ${s.nama} ${s.arti}`.toLowerCase(); return r;
  });
  const cari = el('input', 'cari'); cari.type = 'search'; cari.placeholder = 'Cari surah'; cari.hidden = true;
  cari.oninput = () => { const q = cari.value.toLowerCase(); for (const r of baris) r.hidden = !r.dataset.cari.includes(q); };
  const atas = el('div', 'patas'); atas.append(tik('balik', 'Kembali', () => location.hash = '#/beranda'), tik('cari', 'Cari', () => { cari.hidden = !cari.hidden; cari.focus(); }), tik('titik', 'Menu playlist', menuAlbum));
  const aksi = el('div', 'aksi');
  const putarSemua = butir('main', 'Putar', () => { acak = false; simpan('acak', acak); mulai(semua[0]); }, 'isi');
  const acakSemua = butir('acak', 'Acak', () => { acak = true; simpan('acak', acak); mulai(); });
  const bUlang = tik('ulang', 'Ulang', () => { ulang = { semua: 'satu', satu: 'mati', mati: 'semua' }[ulang]; simpan('ulang', ulang); gambarUlang(); }, 'ulang');
  aksi.append(putarSemua, acakSemua, bUlang);
  const chips = el('div', 'chips');
  for (const [id, n] of QORI) chips.append(tombol(id === qori() ? 'aktif' : '', n, () => { simpan('qori', id); halaman(meta); if (kini) main(kini); }));
  const urutan = el('select', 'urut'); urutan.append(new Option('Urutan mushaf', 'no'), new Option('Nama A-Z', 'nama'), new Option('Durasi terlama', 'durasi')); urutan.value = urut;
  urutan.onchange = () => { set('urut', urutan.value); halaman(meta); };
  const judul = el('b'), ket = el('small'), teks = el('span'); teks.append(judul, ket);
  const bMain = tik('main', 'Putar atau jeda', putarJeda);
  const geser = el('input'); geser.type = 'range'; geser.max = 1000; geser.value = 0; geser.setAttribute('aria-label', 'Posisi audio');
  geser.oninput = () => { if (audio.duration) audio.currentTime = geser.value / 1000 * audio.duration; };
  const mini = el('div', 'mini'); mini.append(gambar('kecil'), teks, bMain, tik('maju', 'Berikutnya', () => lompat(1)), geser);
  const hal = el('div', 'putar');
  hal.append(gambar('latar'), atas, cari, gambar('cover'), el('h1', null, a.nama || 'Al-Qur’an'), el('p', 'oleh', `114 surah • ${namaQori()}`), aksi, chips, urutan, status, ...baris, mini, tirai);
  app.replaceChildren(hal); app.scrollTo(0, 0);
  gambarUlang = () => {
    mini.hidden = !kini; judul.textContent = kini?.nama ?? '';
    ket.textContent = pesanTidur || namaQori();
    bMain.replaceChildren(ikon(audio.paused ? 'main' : 'jeda'));
    bUlang.classList.toggle('aktif', ulang !== 'mati'); bUlang.dataset.satu = ulang === 'satu' ? '1' : '';
    for (const r of baris) r.classList.toggle('diputar', +r.dataset.no === kini?.no);
  };
  audio.ontimeupdate = () => { cekTidur(); if (audio.duration) { geser.value = audio.currentTime / audio.duration * 1000; geser.style.setProperty('--p', `${geser.value / 10}%`); } };
  gambarUlang(); pantau();
  if (tunggu) { tunggu = false; mulai(); }
}
