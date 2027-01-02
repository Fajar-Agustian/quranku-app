// Dzikir, doa, cadangan data, getaran.
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { alert('Penyimpanan penuh.'); } };
const cap = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const getar = style => { const h = cap()?.Haptics; h ? h.impact({ style }).catch(() => {}) : navigator.vibrate?.(style === 'HEAVY' ? [60, 40, 60] : 12); };
document.addEventListener('click', e => { if (baca('atur', {}).getar !== false && e.target.closest('button')) getar('LIGHT'); }, true);

const baris = (no, judul, ket, aksi) => { const b = tombol('baris', null, aksi), t = el('span', null, judul); if (ket) t.append(el('small', null, ket)); b.append(el('span', null, no), t); return b; };
const kepala = (judul, kembali) => app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = kembali), el('h1', null, judul));
const arab = teks => { const p = el('p', 'arab tengah', teks); p.lang = 'ar'; return p; };

// null = tipe apa pun diterima.
const KUNCI = { utang: 'object', zakat: 'object', renungan: 'array', hafalan: 'array', latarPolos: null, khatam: 'object', hfUlang: null, atur: 'object', akses: 'object', tasbih: null, tandai: 'array', akhir: 'array', hari: 'array', pulih: 'array', jatah: 'object', profil: 'object', ingat: 'object', lokasi: 'object', qori: 'string', dzikir: 'object', doaku: 'array', latarDoa: 'object', niat: 'object', ceklis: 'object', adzanMati: 'array', kunci: 'object', album: 'object', pulau: 'object', mutu: null, acak: null, ulang: null, jamTidur: null, sunnah: null, tajwidMati: null, tandaHadits: null, tandaKilat: null, beritahu: null, kenalan: null, doa: null };
const jenis = v => Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
function cadangan(tanpaFoto) {
  const data = {}, mentah = {};
  for (const k of [...Object.keys(KUNCI), ...['01', '02', '03', '04', '05', '06'].map(q => `geser-${q}`)]) { const v = baca(k, undefined); if (v !== undefined) data[k] = v; }
  try { const w = localStorage.getItem('warna'); if (w) mentah.warna = w; } catch {}
  // Teks salinan tanpa gambar: pendek, sehingga bisa ditempel utuh.
  return JSON.stringify({ app: 'quranku', data, mentah }, tanpaFoto ? (k, v) => typeof v === 'string' && v.startsWith('data:image/') ? undefined : v : undefined);
}
function lembar(judul, ...isi) {
  const tirai = el('div', 'tirai'), kotak = el('div', 'lembar cadang'), status = el('p', 'status');
  const buang = () => { tirai.remove(); removeEventListener('hashchange', buang); };
  addEventListener('hashchange', buang); tirai.onclick = e => { if (e.target === tirai) buang(); };
  kotak.append(el('h2', null, judul), ...isi, status, tombol('', 'Tutup', buang)); tirai.append(kotak); document.body.append(tirai);
  return t => status.textContent = t;
}
export function ekspor() {
  const data = cadangan(), nama = `quranku-cadangan-${new Date().toISOString().slice(0, 10)}.json`;
  const kotak = el('textarea'); kotak.readOnly = true; kotak.hidden = true; kotak.value = cadangan(true);
  const simpanFile = async () => {
    const p = cap();
    if (!p) {
      // Lembar Bagikan lebih andal daripada unduhan di sebagian browser HP.
      const berkas = new File([data], nama.replace('.json', '.txt'), { type: 'text/plain' });
      if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [berkas] })) {
        try { await navigator.share({ files: [berkas] }); return pesan('Cadangan dibagikan.'); }
        catch (e) { if (e.name === 'AbortError') return pesan('Dibatalkan.'); }
      }
      const a = el('a'), url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      a.href = url; a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
      return pesan('Cek folder Download. Kalau tidak ada, pakai "Salin teks".');
    }
    try {
      const { uri } = await p.Filesystem.writeFile({ path: nama, directory: 'CACHE', data, encoding: 'utf8' });
      await p.Share.share({ title: nama, files: [uri] });
      pesan('Cadangan dibagikan.');
    } catch (e) {
      if (/cancel/i.test(e?.message)) return pesan('Dibatalkan.');
      try { await p.Filesystem.writeFile({ path: nama, directory: 'DOCUMENTS', data, encoding: 'utf8' }); pesan(`Tersimpan di folder Documents: ${nama}`); }
      catch (e2) { pesan(`Gagal: ${e?.message ?? e} / ${e2?.message ?? e2}. Pakai "Salin teks".`); }
    }
  };
  const keDokumen = async () => {
    try { await cap().Filesystem.writeFile({ path: nama, directory: 'DOCUMENTS', data, encoding: 'utf8' }); pesan(`Tersimpan di folder Documents: ${nama}`); }
    catch { pesan('Gagal menyimpan. Pakai "Salin teks".'); }
  };
  const salin = async () => {
    const teks = kotak.value;
    try {
      try { await navigator.clipboard.writeText(teks); }
      catch { kotak.hidden = false; kotak.select(); if (!document.execCommand('copy')) throw 0; }
      pesan('Tersalin, tanpa foto. Tempel dan simpan di Catatan atau chat pribadi.');
    } catch { kotak.hidden = false; kotak.select(); pesan('Tekan lama pada teks, pilih semua, lalu salin.'); }
  };
  const pesan = lembar('Cadangkan data', tombol('utama2', 'Simpan / bagikan file', simpanFile), ...(cap() ? [tombol('', 'Simpan ke folder Documents', keDokumen)] : []), tombol('', 'Salin teks (tanpa foto)', salin), kotak);
}
function pulihkan(teks, pesan) {
  let j;
  try { j = JSON.parse(teks.trim()); if (j.app !== 'quranku' || !j.data) throw 0; }
  catch { return pesan('Ini bukan cadangan Quranku, atau teksnya terpotong.'); }
  if (!confirm('Data sekarang akan ditimpa. Lanjutkan?')) return;
  try {
    for (const [k, v] of Object.entries(j.data)) {
      const t = k.startsWith('geser-') ? null : KUNCI[k];
      if (t !== undefined && (t === null || jenis(v) === t)) localStorage.setItem(k, JSON.stringify(v));
    }
    if (/^#[0-9a-f]{6}$/i.test(j.mentah?.warna)) localStorage.setItem('warna', j.mentah.warna);
  } catch { return pesan('Penyimpanan penuh. Data tidak lengkap dipulihkan.'); }
  location.reload();
}
export function impor() {
  // Tanpa filter jenis: sebagian HP mengabu-abukan file .json.
  const file = el('input'); file.type = 'file'; file.hidden = true;
  file.onchange = async () => {
    const f = file.files[0]; file.value = ''; if (!f) return;
    if (f.size > 3e7) return pesan('File terlalu besar.');
    try { pulihkan(await f.text(), pesan); } catch { pesan('File tidak bisa dibaca.'); }
  };
  const kotak = el('textarea'); kotak.placeholder = 'Atau tempel teks cadangan di sini';
  const pesan = lembar('Pulihkan data', tombol('utama2', 'Pilih file cadangan', () => file.click()), file, kotak, tombol('', 'Pulihkan dari teks', () => pulihkan(kotak.value, pesan)));
}
