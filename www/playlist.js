import { alamat, tersimpan, unduh, tutupPemain, latar, namaBerkas } from './v2.js';
import { bintang } from './bintang.js';
const app = document.getElementById('app'), audio = new Audio();
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const album = () => { try { return JSON.parse(localStorage.getItem('album')) || {}; } catch { return {}; } };
const set = (k, v) => { try { localStorage.setItem('album', JSON.stringify({ ...album(), [k]: v })); } catch { alert('Penyimpanan penuh.'); } };
// Durasi surah 1-114 (dari CSV pengguna, versi YouTube)
const DURASI = '1:03 125:51 78:38 79:51 62:51 72:20 82:56 30:35 60:35 45:00 46:22 42:07 20:27 20:29 16:05 42:20 33:19 33:26 21:24 27:17 26:20 29:35 24:56 30:43 18:31 30:43 26:14 31:53 21:21 19:34 12:04 8:53 29:13 19:05 17:47 17:49 24:20 17:52 27:20 26:18 19:23 19:39 20:38 9:47 10:07 16:07 12:27 12:11 8:31 9:22 9:13 8:15 7:51 8:13 11:28 12:06 13:39 10:15 10:36 7:41 5:02 3:43 4:27 5:34 6:10 6:08 7:38 7:45 6:55 5:27 4:50 5:44 4:13 5:33 3:41 5:24 4:55 4:54 4:25 3:49 2:47 2:26 5:19 2:49 3:27 1:49 1:57 2:23 3:42 2:09 1:33 2:01 1:14 0:52 1:14 1:44 0:54 2:15 1:09 1:19 1:12 1:12 0:36 1:07 0:58 0:52 1:07 0:33 1:03 0:44 0:51 0:31 0:42 1:00'.split(' ');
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
let antrean = [], i = 0, kini, acak = false, semua = [], info = () => {};
async function main(s) {
  kini = s; tutupPemain(); info(`Memuat ${s.nama}…`);
  try {
    const uri = await tersimpan(s.no);
    audio.src = uri ? window.Capacitor.convertFileSrc(uri) : await alamat(s.no);
    await audio.play(); info(s.nama);
    window.Capacitor?.Plugins?.MediaSession?.setMetadata({ title: s.nama, artist: album().nama || 'Murottal' }).catch(() => {});
  } catch { info('Gagal memutar. Cek koneksi.'); }
}
function mulai(s) {
  antrean = [...semua];
  if (acak) for (let n = antrean.length - 1; n > 0; n--) { const r = Math.floor(Math.random() * (n + 1)); [antrean[n], antrean[r]] = [antrean[r], antrean[n]]; }
  if (s) { antrean = antrean.filter(x => x !== s); antrean.unshift(s); }
  i = 0; main(antrean[0]);
}
const lompat = d => { if (antrean.length) main(antrean[i = (i + d + antrean.length) % antrean.length]); };
audio.onended = () => lompat(1);
const detik = t => t.split(':').reduce((a, b) => a * 60 + +b, 0);
export function halaman(meta) {
  const a = album(), urut = a.urut || 'no', foto = a.cover?.startsWith('data:image/jpeg') ? a.cover : '';
  semua = [...meta.surah].sort((x, y) => urut === 'nama' ? x.nama.localeCompare(y.nama) : urut === 'durasi' ? detik(DURASI[y.no - 1]) - detik(DURASI[x.no - 1]) : x.no - y.no);
  const gambar = c => { const d = el('div', c, foto ? '' : 'القرآن'); if (foto) d.style.backgroundImage = `url(${foto})`; return d; };
  const file = el('input'); file.type = 'file'; file.accept = 'image/*';
  file.onchange = async () => {
    const g = await createImageBitmap(file.files[0]), c = el('canvas'), s = Math.min(g.width, g.height); c.width = c.height = 400;
    c.getContext('2d').drawImage(g, (g.width - s) / 2, (g.height - s) / 2, s, s, 0, 0, 400, 400);
    set('cover', c.toDataURL('image/jpeg', .8)); halaman(meta);
  };
  const status = el('p', 'pinfo'), judulKini = el('span', null, kini?.nama ?? 'Pilih surah');
  info = t => judulKini.textContent = t;
  const unduhSatu = async s => {
    if (!window.Capacitor?.isNativePlatform?.()) return info('Unduhan hanya di APK');
    info(`Mengunduh ${s.nama}…`);
    try { if (!await tersimpan(s.no)) await unduh(s); info(`${s.nama} tersimpan`); return true; } catch { info('Unduhan gagal'); }
  };
  const menu = el('div', 'pmenu'); menu.hidden = true;
  const pilih = el('select'); pilih.append(new Option('Urutan mushaf', 'no'), new Option('Nama A-Z', 'nama'), new Option('Durasi terlama', 'durasi')); pilih.value = urut;
  pilih.onchange = () => { set('urut', pilih.value); halaman(meta); };
  const teksAcak = () => acak ? 'Acak: nyala' : 'Acak: mati';
  menu.append(tombol('', teksAcak(), e => { acak = !acak; e.currentTarget.textContent = teksAcak(); }),
    tombol('', 'Ganti nama', () => { const n = prompt('Nama album', a.nama || 'Quran'); if (n?.trim()) { set('nama', n.trim().slice(0, 40)); halaman(meta); } }),
    tombol('', 'Ganti cover', () => file.click()),
    tombol('', 'Unduh semua', () => { menu.hidden = true; unduhSemua(); }),
    pilih);
  const panel = el('div', 'unduhan'); panel.hidden = true;
  const unduhSemua = async () => {
    const L = latar(); if (!L) return info('Unduhan latar hanya di APK');
    const antri = [...meta.surah]; let gagal = 0, n = 0;
    panel.hidden = false;
    const kerja = async () => { for (let s; (s = antri.shift());) {
      try { if (!await tersimpan(s.no)) await L.mulai({ url: await alamat(s.no), nama: namaBerkas(s.no), judul: `Murottal ${s.nama}` }); } catch { gagal++; }
      panel.replaceChildren(bintang(), el('span', null, `Menyiapkan ${++n}/114. Jangan tutup dulu.`));
    } };
    await Promise.all([kerja(), kerja(), kerja(), kerja()]);
    info(gagal ? `${gagal} surah gagal disiapkan, ketuk Unduh semua lagi` : 'Aman ditutup, unduhan jalan di latar');
    pantau();
  };
  const pantau = async () => {
    const L = latar(); if (!L || !panel.isConnected) return;
    const st = await L.status().catch(() => null); if (!st) return;
    const ada = meta.surah.filter(s => st.selesai[namaBerkas(s.no)]).length;
    const jalan = meta.surah.filter(s => st.aktif[namaBerkas(s.no)] != null).length;
    panel.hidden = !jalan;
    if (!jalan) return;
    panel.replaceChildren(bintang(Math.round(ada / 1.14)), el('span', null, `${ada}/114 tersimpan, berjalan di latar`),
      tombol('pil', 'Batal', async () => { await L.batal(); panel.hidden = true; }));
    setTimeout(pantau, 2000);
  };
  const atas = el('div', 'patas');
  atas.append(tombol('', '←', () => location.hash = '#/beranda'), tombol('', '⋮', () => menu.hidden = !menu.hidden));
  const total = meta.surah.reduce((n, s) => n + detik(DURASI[s.no - 1]), 0), dua = n => String(n).padStart(2, '0');
  status.textContent = qori() !== '05' ? `${meta.surah.length} surah` : `${meta.surah.length} surah  •  ${Math.floor(total / 3600)}:${dua(Math.floor(total / 60) % 60)}:${dua(total % 60)}`;
  const baris = semua.map(s => {
    const r = el('div', 'lagu'), b = tombol('', null, () => mulai(s)), t = el('span', null, s.nama);
    t.append(el('small', null, QORI.find(q => q[0] === qori())[1] + (qori() === '05' ? `  •  ${DURASI[s.no - 1]}` : ''))); b.append(gambar('kecil'), t);
    r.append(b, tombol('titik', '⋮', () => confirm(`Unduh ${s.nama}?`) && unduhSatu(s))); return r;
  });
  const mini = el('div', 'mini');
  mini.append(gambar('kecil'), judulKini, tombol('', '⏮', () => lompat(-1)), tombol('', '⏯', () => !kini ? mulai() : audio.paused ? audio.play() : audio.pause()), tombol('', '⏭', () => lompat(1)));
  const hal = el('div', 'putar');
  hal.append(atas, menu, gambar('cover'), el('h1', null, a.nama || 'Quran'), status, panel, kartuQori(() => { halaman(meta); mulai(kini); }), ...baris, tombol('fab', '▶', () => mulai()), mini);
  app.replaceChildren(hal); app.scrollTo(0, 0); pantau();
  if (tunggu) { tunggu = false; mulai(); }
}
