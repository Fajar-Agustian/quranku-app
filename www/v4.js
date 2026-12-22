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

const KUNCI = { atur: 'object', tandai: 'array', akhir: 'array', hari: 'array', profil: 'object', ingat: 'object', lokasi: 'object', qori: 'string', dzikir: 'object', doaku: 'array', latarDoa: 'object', niat: 'object', ceklis: 'object', adzanMati: 'array' };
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
