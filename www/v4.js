// Dzikir, doa, cadangan data, getaran.
const app = document.getElementById('app');
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { alert('Penyimpanan penuh.'); } };
const cap = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
const getar = style => { const h = cap()?.Haptics; h ? h.impact({ style }).catch(() => {}) : navigator.vibrate?.(style === 'HEAVY' ? [60, 40, 60] : 12); };
document.addEventListener('click', e => { if (e.target.closest('button')) getar('LIGHT'); }, true);

const baris = (no, judul, ket, aksi) => { const b = tombol('baris', null, aksi), t = el('span', null, judul); if (ket) t.append(el('small', null, ket)); b.append(el('span', null, no), t); return b; };
const kepala = (judul, kembali) => app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = kembali), el('h1', null, judul));
const arab = teks => { const p = el('p', 'arab tengah', teks); p.lang = 'ar'; return p; };

const BAWAAN = [['s', 'Subhanallah', 'سُبْحَانَ اللّٰهِ', 33], ['h', 'Alhamdulillah', 'اَلْحَمْدُ لِلّٰهِ', 33], ['a', 'Allahu Akbar', 'اَللّٰهُ أَكْبَرُ', 33], ['t', 'La ilaha illallah', 'لَا إِلٰهَ إِلَّا اللّٰهُ', 100], ['i', 'Astaghfirullah', 'أَسْتَغْفِرُ اللّٰهَ', 100]].map(([id, latin, ar, target]) => ({ id, latin, ar, target }));
export function dzikir(id) {
  const data = baca('dzikir', {}), sendiri = Array.isArray(data.sendiri) ? data.sendiri : [], hitung = data.hitung ?? {};
  const tulis = () => simpan('dzikir', { sendiri, hitung });
  const semua = [...BAWAAN, ...sendiri], d = semua.find(x => x.id === id);
  if (d) {
    let n = Number(hitung[id]) || 0;
    const angka = el('b'), ket = el('small', null, `dari ${d.target}`);
    const bulat = tombol('tasbih', null, () => {
      if (n >= d.target) return;
      hitung[id] = ++n; tulis(); gambar();
      bulat.classList.remove('denyut'); void bulat.offsetWidth; bulat.classList.add('denyut');
      if (n === d.target) getar('HEAVY');
    });
    const gambar = () => { angka.textContent = n; bulat.style.setProperty('--p', `${n / d.target * 360}deg`); bulat.classList.toggle('penuh', n >= d.target); };
    bulat.append(angka, ket);
    kepala(d.latin, '#/dzikir');
    if (d.ar) app.append(arab(d.ar));
    app.append(bulat, tombol('pil', 'Ulang dari 0', () => { n = 0; hitung[id] = 0; tulis(); gambar(); }));
    if (!BAWAAN.includes(d)) app.append(tombol('pil', 'Hapus', () => { if (!confirm('Hapus dzikir ini?')) return; sendiri.splice(sendiri.indexOf(d), 1); delete hitung[id]; tulis(); location.hash = '#/dzikir'; }));
    return gambar();
  }
  kepala('Dzikir', '#/beranda');
  semua.forEach((x, i) => app.append(baris(i + 1, x.latin, `${Number(hitung[x.id]) || 0} / ${x.target}`, () => location.hash = `#/dzikir/${x.id}`)));
  const f = el('form', 'tambah');
  const isian = (hint, tipe = 'text') => { const i = el('input', 'cari'); i.placeholder = hint; i.type = tipe; f.append(i); return i; };
  const latin = isian('Bacaan latin'), ar = isian('Teks Arab (opsional)'), target = isian('Target (1–10.000)', 'number');
  latin.required = target.required = true; target.min = 1; target.max = 10000; ar.dir = 'auto';
  f.append(el('button', 'pil', 'Tambah dzikir'));
  f.onsubmit = e => { e.preventDefault(); if (!latin.value.trim()) return; sendiri.push({ id: `u${Date.now()}`, latin: latin.value.trim().slice(0, 80), ar: ar.value.trim().slice(0, 500), target: Math.min(Math.max(Math.trunc(target.value) || 1, 1), 10000) }); tulis(); dzikir(); };
  app.append(el('p', 'judul', 'Buat sendiri'), f);
}

export async function doa(g) {
  const alamat = location.hash;
  kepala('Doa', g == null ? '#/beranda' : '#/doa');
  let semua = baca('doa', null);
  if (!semua) {
    try {
      const r = await fetch('https://equran.id/api/doa'); if (!r.ok) throw 0;
      const j = await r.json(); semua = Array.isArray(j) ? j : j.data;
      if (!semua?.length) throw 0; simpan('doa', semua);
    } catch { if (location.hash === alamat) app.append(el('p', 'galat', 'Buka sekali dengan internet untuk menyimpan kumpulan doa.')); return; }
  }
  if (location.hash !== alamat) return;
  const grup = [...new Set(semua.map(d => d.grup || 'Lainnya'))], cari = el('input', 'cari'), isi = el('div');
  cari.placeholder = 'Cari doa';
  const kartu = d => { const a = el('article', 'hadits'); a.append(el('small', null, d.nama), arab(d.ar), el('p', 'latin', d.tr), el('p', 'arti', d.idn)); if (d.tentang) a.append(el('p', 'sumber', d.tentang)); return a; };
  const gambar = () => {
    const q = cari.value.trim().toLowerCase();
    if (q) isi.replaceChildren(...semua.filter(d => `${d.nama} ${d.grup}`.toLowerCase().includes(q)).slice(0, 30).map(kartu));
    else if (grup[g]) isi.replaceChildren(el('p', 'judul', grup[g]), ...semua.filter(d => (d.grup || 'Lainnya') === grup[g]).map(kartu));
    else isi.replaceChildren(...grup.map((n, i) => baris(i + 1, n, `${semua.filter(d => (d.grup || 'Lainnya') === n).length} doa`, () => location.hash = `#/doa/${i}`)));
  };
  cari.oninput = gambar; app.append(cari, isi); gambar();
}

const KUNCI = { atur: 'object', tandai: 'array', akhir: 'array', hari: 'array', profil: 'object', ingat: 'object', lokasi: 'object', qori: 'string', dzikir: 'object' };
const jenis = v => Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
export async function ekspor() {
  const data = JSON.stringify({ app: 'quranku', data: Object.fromEntries(Object.keys(KUNCI).map(k => [k, baca(k, undefined)])) }), nama = 'quranku-cadangan.json', p = cap();
  try {
    if (p) {
      const { uri } = await p.Filesystem.writeFile({ path: nama, directory: 'CACHE', data, encoding: 'utf8' });
      await p.Share.share({ title: 'Cadangan Quranku', files: [uri] });
    } else { const a = el('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = nama; a.click(); }
  } catch { alert('Ekspor dibatalkan atau gagal.'); }
}
export function impor() {
  const i = el('input'); i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = async () => {
    try {
      const f = i.files[0]; if (f.size > 3e6) throw 0;
      const j = JSON.parse(await f.text()); if (j.app !== 'quranku') throw 0;
      if (!confirm('Data sekarang akan ditimpa. Lanjutkan?')) return;
      for (const [k, t] of Object.entries(KUNCI)) if (jenis(j.data[k]) === t) simpan(k, j.data[k]);
      location.reload();
    } catch { alert('File cadangan tidak valid.'); }
  };
  i.click();
}
