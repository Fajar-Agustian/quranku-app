// Kajian: khutbah dan ceramah dari channel pilihan.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const suka = () => { try { return JSON.parse(localStorage.getItem('kajianSuka')) || []; } catch { return []; } };
const sah = v => /^[\w-]{11}$/.test(v.id);
const gambar = (src, c) => { const i = el('img', c); i.src = src; i.alt = ''; i.loading = 'lazy'; i.onerror = () => i.remove(); return i; };
async function muat() {
  const ambil = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw 0; return r.json(); };
  try {
    const { repo } = await ambil('versi.json');
    const d = await ambil(`https://raw.githubusercontent.com/${repo}/HEAD/www/kajian.json`);
    if (d.video.length) return d;
  } catch {}
  return ambil('kajian.json');
}
function putar(daftar, i, data) {
  const layar = el('div', 'kputar');
  const tutup = () => { layar.remove(); removeEventListener('hashchange', tutup); };
  addEventListener('hashchange', tutup);
  const tampil = () => {
    const v = daftar[i], f = el('iframe'), bingkai = el('div', v.short ? 'kbingkai tegak' : 'kbingkai');
    f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allow = 'autoplay; encrypted-media; fullscreen'; f.allowFullscreen = true; f.title = v.judul;
    f.src = `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0`; bingkai.append(f);
    const ada = () => suka().some(x => x.id === v.id);
    const hati = tombol('pil', ada() ? '♥ Tersimpan' : '♡ Simpan', () => {
      const s = ada() ? suka().filter(x => x.id !== v.id) : [v, ...suka()];
      try { localStorage.setItem('kajianSuka', JSON.stringify(s)); } catch {}
      hati.textContent = ada() ? '♥ Tersimpan' : '♡ Simpan';
    });
    const aksi = el('div', 'kaksi'), geser = d => { if (daftar[i + d]) { i += d; tampil(); } };
    aksi.append(tombol('pil', '‹ Sebelumnya', () => geser(-1)), hati, tombol('pil', 'Berikutnya ›', () => geser(1)));
    layar.replaceChildren(tombol('pil kbalik', '✕ Tutup', tutup), bingkai, el('b', null, v.judul), el('small', null, data.channel.find(c => c.h === v.ch)?.nama ?? ''), aksi);
  };
  document.body.append(layar); tampil();
}
export async function halaman() {
  const app = document.getElementById('app'), hal = el('div', 'kajian');
  app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = '#/beranda'), hal); app.scrollTo(0, 0);
  hal.append(el('h1', null, 'Kajian'), el('p', 'judul', 'Memuat…'));
  const data = await muat();
  const cari = el('input', 'cari'); cari.type = 'search'; cari.placeholder = 'Cari ceramah, khutbah, ustadz';
  const chips = el('div', 'kchips'), rak = el('div', 'krak'), daftar = el('div');
  let saring = 'semua', pilih = '', tampil = 30;
  const gambarUlang = () => {
    const q = cari.value.trim().toLowerCase(), nama = h => data.channel.find(c => c.h === h)?.nama ?? '';
    const hasil = (saring === 'suka' ? suka() : data.video).filter(v => sah(v) && (!pilih || v.ch === pilih)
      && (saring !== 'video' || !v.short) && (saring !== 'short' || v.short) && (saring !== 'jumat' || /khutbah|khotbah|jum.?at/i.test(v.judul))
      && `${v.judul} ${nama(v.ch)}`.toLowerCase().includes(q));
    daftar.className = saring === 'short' ? 'kshort' : '';
    daftar.replaceChildren(...hasil.slice(0, tampil).map((v, i) => {
      const b = tombol('kbaris', null, () => putar(hasil, i, data)), t = el('span');
      t.append(el('b', null, v.judul), el('small', null, `${nama(v.ch)} • ${new Date(v.tgl).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`));
      b.append(gambar(`https://i.ytimg.com/vi/${v.id}/${v.short ? 'hqdefault' : 'mqdefault'}.jpg`, 'kthumb'), t); return b;
    }));
    if (hasil.length > tampil) daftar.append(tombol('pil', 'Tampilkan lagi', () => { tampil += 30; gambarUlang(); }));
    if (!hasil.length) daftar.append(el('p', 'judul', !data.video.length && saring !== 'suka' ? 'Daftar video belum diisi. Jalankan "Perbarui Kajian" di GitHub.' : 'Belum ada yang cocok.'));
    for (const b of chips.children) b.classList.toggle('aktif', b.dataset.k === saring);
    for (const b of rak.children) b.setAttribute('aria-pressed', b.dataset.h === pilih);
  };
  for (const [k, n] of [['semua', 'Semua'], ['jumat', 'Khutbah Jumat'], ['video', 'Video'], ['short', 'Shorts'], ['suka', 'Favorit']]) {
    const b = tombol('', n, () => { saring = k; tampil = 30; gambarUlang(); }); b.dataset.k = k; chips.append(b);
  }
  for (const c of data.channel) {
    const b = tombol('kkartu', null, () => { pilih = pilih === c.h ? '' : c.h; tampil = 30; gambarUlang(); }), f = el('span', 'kfoto', c.nama[0]);
    if (c.foto?.startsWith('https://yt3.')) f.append(gambar(c.foto));
    b.append(f, el('small', null, 'Channel kajian'), el('b', null, c.nama)); b.dataset.h = c.h; rak.append(b);
  }
  cari.oninput = () => { tampil = 30; gambarUlang(); };
  hal.replaceChildren(el('h1', null, 'Kajian'), cari, chips, rak, daftar); gambarUlang();
}
