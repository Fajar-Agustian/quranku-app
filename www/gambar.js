// Bagikan hadits sebagai gambar 9:16, gaya Quranku kit.
const muat = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const tahap = async (nama, janji) => { try { return await janji; } catch (e) { if (/cancel|abort/i.test(`${e?.name} ${e?.message}`)) throw e; throw new Error(`${nama}: ${e?.message ?? e}`); } };
const W = 1080, H = 1920, F = 'Inter, Roboto, sans-serif', A = 'LPMQ, "Noto Naskh Arabic", serif';
function halaman(latar) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = latar; g.fillRect(0, 0, W, H); return [c, g]; }
function tulis(g, teks, x, y, font, warna = '#10281a', rata = 'left') { g.font = font; g.fillStyle = warna; g.textAlign = rata; g.fillText(teks, x, y); }
function baris(g, teks, font) { g.font = font; const hasil = []; let b = ''; for (const k of teks.split(/\s+/)) { const c = b ? `${b} ${k}` : k; if (b && g.measureText(c).width > 920) { hasil.push(b); b = k; } else b = c; } if (b) hasil.push(b); return hasil; }
export async function bagikanGambar({ arab, arti, kitab, no }) {
  const sumber = `HR. ${kitab} no. ${no}`, ikon = await muat('ikon.png');
  await Promise.all([document.fonts.load(`58px ${A}`, arab || 'ا'), document.fonts.ready]).catch(() => {});
  const ukur = halaman('#fff')[1], hal = [[]]; let y = 0;
  const MAKS = 1420, isi = () => hal[hal.length - 1], baru = () => { hal.push([]); y = 0; };
  for (const [teks, label, px, rtl] of [[arab, 'SANAD & MATAN', 58, true], [arti, 'ARTINYA', 42, false]]) {
    if (!teks) continue;
    const font = `${px}px ${rtl ? A : F}`, t = px * (rtl ? 2 : 1.55), semua = baris(ukur, teks, font);
    if (y + 90 + t * Math.min(3, semua.length) > MAKS) baru();
    const judul = () => { isi().push({ teks: label, y: y + 40, font: `700 30px ${F}`, warna: '#1fa855' }); y += 90; };
    judul();
    for (const b of semua) {
      if (y + t > MAKS) { baru(); judul(); }
      isi().push({ teks: b, y: y + t * .7, font, rtl }); y += t;
    }
    y += 50;
  }
  const hasil = hal.map((daftar, n) => {
    const [c, g] = halaman('#f4f1e8');
    if (ikon) g.drawImage(ikon, 80, 90, 76, 76);
    tulis(g, 'Quranku', 176, 142, `800 40px ${F}`);
    const geser = hal.length === 1 ? Math.max(0, (MAKS - y) / 2) : 0;
    for (const x of daftar) { g.direction = x.rtl ? 'rtl' : 'ltr'; tulis(g, x.teks, x.rtl ? 1000 : 80, 250 + geser + x.y, x.font, x.warna, x.rtl ? 'right' : 'left'); }
    g.direction = 'ltr'; tulis(g, sumber, 80, 1800, `28px ${F}`);
    if (hal.length > 1) tulis(g, `${n + 1}/${hal.length}`, 1000, 1800, `28px ${F}`, '#10281a', 'right');
    return c;
  });
  const nama = i => `hadits-${no}-${i + 1}.png`, C = window.Capacitor;
  if (C?.isNativePlatform?.()) {
    const files = [];
    for (const [i, k] of hasil.entries()) files.push((await tahap('Simpan gambar', C.Plugins.Filesystem.writeFile({ path: nama(i), directory: 'CACHE', data: k.toDataURL('image/png').split(',')[1] }))).uri);
    return tahap('Buka menu bagikan', C.Plugins.Share.share({ files }));
  }
  const files = await Promise.all(hasil.map((k, i) => new Promise(ok => k.toBlob(b => ok(new File([b], nama(i), { type: 'image/png' }))))));
  if (navigator.canShare?.({ files })) return navigator.share({ files });
  for (const f of files) {
    const a = document.createElement('a'), url = URL.createObjectURL(f);
    a.href = url; a.download = f.name; document.body.append(a); a.click(); a.remove();
    await new Promise(ok => setTimeout(ok, 250)); URL.revokeObjectURL(url);
  }
}
