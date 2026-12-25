// Bagikan hadits sebagai gambar 9:16, gaya Quranku kit.
import { BANNER, FOTO } from './gambar-aset.js';
const muat = src => new Promise(ok => { const i = new Image(), kosong = () => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.fillStyle = '#1fa855'; g.fillRect(0, 0, 8, 8); ok(c); }; i.onload = () => ok(i); i.onerror = kosong; i.src = src; });
const tahap = async (nama, janji) => { try { return await janji; } catch (e) { if (/cancel|abort/i.test(`${e?.name} ${e?.message}`)) throw e; throw new Error(`${nama}: ${e?.message ?? e}`); } };
const W = 1080, H = 1920, F = 'Inter, Roboto, sans-serif', A = 'LPMQ, "Noto Naskh Arabic", serif';
function halaman(latar) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = latar; g.fillRect(0, 0, W, H); return [c, g]; }
function tulis(g, teks, x, y, font, warna = '#10281a', rata = 'left') { g.font = font; g.fillStyle = warna; g.textAlign = rata; g.fillText(teks, x, y); }
function penuh(g, i, y, h) { const s = Math.max(W / i.width, h / i.height); g.drawImage(i, (i.width - W / s) / 2, (i.height - h / s) / 2, W / s, h / s, 0, y, W, h); }
function baris(g, teks, font) { g.font = font; const hasil = []; let b = ''; for (const k of teks.split(/\s+/)) { const c = b ? `${b} ${k}` : k; if (b && g.measureText(c).width > 920) { hasil.push(b); b = k; } else b = c; } if (b) hasil.push(b); return hasil; }
export async function bagikanGambar({ arab, arti, kitab, no }) {
  const [banner, foto, ikon] = await Promise.all([BANNER, FOTO, 'ikon.png'].map(muat));
  await Promise.all([document.fonts.load(`62px LPMQ`, arab || 'ا').catch(() => {}), document.fonts.ready]);
  const sumber = `HR. ${kitab} no. ${no}`, hal = [];
  const merek = (g, y) => { g.drawImage(ikon, 80, y, 76, 76); tulis(g, 'Quranku', 176, y + 52, `800 40px ${F}`); };
  let [c, g] = halaman('#fff'); penuh(g, banner, 0, 860);
  g.save(); g.beginPath(); g.arc(880, 860, 120, 0, 7); g.clip(); g.drawImage(foto, 760, 740, 240, 240); g.restore();
  merek(g, 940); tulis(g, 'HADITS HARI INI', 80, 1120, `700 30px ${F}`, '#1fa855');
  tulis(g, kitab, 80, 1250, `800 80px ${F}`); tulis(g, `No. ${no}`, 80, 1360, `800 80px ${F}`);
  tulis(g, `${sumber} · Geser untuk membaca`, 80, 1470, `32px ${F}`); hal.push(c);
  for (const [teks, label, px, ar] of [[arab, 'MATAN ARAB', 62, true], [arti, 'TERJEMAHAN', 46, false]]) {
    if (!teks) continue;
    const font = `${px}px ${ar ? A : F}`, tinggi = px * (ar ? 2 : 1.55), semua = baris(g, teks, font), muatan = Math.floor(1350 / tinggi);
    for (let i = 0; i < semua.length; i += muatan) {
      [c, g] = halaman('#f4f1e8'); merek(g, 100); tulis(g, label, 80, 270, `700 30px ${F}`, '#1fa855');
      const isi = semua.slice(i, i + muatan), awal = 340 + (1350 - isi.length * tinggi) / 2;
      g.direction = ar ? 'rtl' : 'ltr';
      isi.forEach((b, j) => tulis(g, b, 540, awal + (j + .7) * tinggi, font, '#10281a', 'center'));
      g.direction = 'ltr'; tulis(g, sumber, 80, 1760, `28px ${F}`); hal.push(c);
    }
  }
  [c, g] = halaman('#f4f1e8'); penuh(g, banner, 0, 780); g.drawImage(ikon, 440, 680, 200, 200);
  ['Baca Al-Qur’an', '& hadits di Quranku'].forEach((t, i) => tulis(g, t, 540, 1020 + i * 90, `800 72px ${F}`, '#10281a', 'center'));
  ['Tajwid berwarna, murottal, jadwal sholat,', 'dzikir, dan doa.'].forEach((t, i) => tulis(g, t, 540, 1220 + i * 58, `36px ${F}`, '#10281a', 'center'));
  g.fillStyle = '#1fa855'; g.beginPath(); g.roundRect(190, 1360, 700, 160, 30); g.fill();
  ['Scan QR di sorotan “Install”', '@quranku.app0'].forEach((t, i) => tulis(g, t, 540, 1430 + i * 58, `700 36px ${F}`, '#fff', 'center')); hal.push(c);
  const nama = i => `hadits-${no}-${i + 1}.png`, C = window.Capacitor;
  if (C?.isNativePlatform?.()) {
    const files = [];
    for (const [i, k] of hal.entries()) files.push((await tahap('Simpan gambar', C.Plugins.Filesystem.writeFile({ path: nama(i), directory: 'CACHE', data: k.toDataURL('image/png').split(',')[1] }))).uri);
    return tahap('Buka menu bagikan', C.Plugins.Share.share({ files }));
  }
  const files = await Promise.all(hal.map((k, i) => new Promise(ok => k.toBlob(b => ok(new File([b], nama(i), { type: 'image/png' }))))));
  if (navigator.canShare?.({ files })) return navigator.share({ files });
  for (const f of files) {
    const a = document.createElement('a'), url = URL.createObjectURL(f);
    a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove();
    await new Promise(ok => setTimeout(ok, 250)); URL.revokeObjectURL(url);
  }
}
