// Dynamic Island: kapsul di dalam aplikasi, dan di atas aplikasi lain (APK).
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const native = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.Pulau : null;
export const GAYA = { Hitam: ['#000000', '#000000', '#ffffff'], Putih: ['#ffffff', '#ffffff', '#111111'], Otomatis: null, Buram: ['#e62a2a2e', '#e62a2a2e', '#ffffff'], Bening: ['#8c1c2430', '#8c1c2430', '#ffffff'], Sampul: null, Gradasi: ['#0b3d24', '#1fa855', '#ffffff'] };
const atur = () => { try { return { aktif: false, gaya: 'Hitam', ...JSON.parse(localStorage.getItem('pulau')) }; } catch { return { aktif: false, gaya: 'Hitam' }; } };
let data = null, kendali = {}, kapsul;
function warna(gaya) {
  if (gaya === 'Otomatis') return GAYA[matchMedia('(prefers-color-scheme: dark)').matches ? 'Hitam' : 'Putih'];
  if (gaya !== 'Sampul') return GAYA[gaya] ?? GAYA.Hitam;
  let c = '#165c33';
  try {
    const u = JSON.parse(localStorage.getItem('album')).cover, g = new Image(); g.src = u;
    const k = el('canvas'); k.width = k.height = 1; const x = k.getContext('2d'); x.drawImage(g, 0, 0, 1, 1);
    const [r, h, b, a] = x.getImageData(0, 0, 1, 1).data; if (a) c = '#' + [r, h, b].map(v => Math.round(v * .55).toString(16).padStart(2, '0')).join('');
  } catch {}
  return [c, c, '#ffffff'];
}
// CSS memakai #rrggbbaa, Android #aarrggbb.
const css = c => c.length === 9 ? `#${c.slice(3)}${c.slice(1, 3)}` : c;
function gambar() {
  const a = atur();
  if (!a.aktif || !data) { kapsul?.remove(); kapsul = null; native()?.sembunyi().catch(() => {}); return; }
  const [w1, w2, teks] = warna(a.gaya);
  if (!kapsul) { kapsul = el('div', 'pulau'); kapsul.onclick = () => kapsul.classList.toggle('lebar'); document.body.append(kapsul); }
  kapsul.style.background = `linear-gradient(90deg,${css(w1)},${css(w2)})`; kapsul.style.color = teks;
  const tombol = (t, f) => { const b = el('button', null, t); b.onclick = e => { e.stopPropagation(); f?.(); }; return b; };
  const bar = el('span', `gelombang${data.main ? ' jalan' : ''}`); bar.append(el('i'), el('i'), el('i'), el('i'));
  const aksi = el('span', 'aksip'); aksi.append(tombol('Sebelum', kendali.mundur), tombol(data.main ? 'Jeda' : 'Putar', kendali.jeda), tombol('Lanjut', kendali.maju));
  kapsul.replaceChildren(el('b', null, data.judul), bar, aksi);
  native()?.atur({ judul: data.judul, main: data.main, warna1: w1, warna2: w2, teks }).catch(() => {});
}
export function perbarui(d) { data = d; gambar(); }
export function pasang(k) { kendali = k; native()?.addListener('aksi', e => kendali[e.nama]?.()); }
export function pengaturan() {
  const a = atur(), kotak = el('div', 'gaya'), simpan = x => { try { localStorage.setItem('pulau', JSON.stringify({ ...a, ...x })); } catch {} };
  const ulang = () => { gambar(); kotak.replaceWith(pengaturan()); };
  const saklar = el('button', 'psaklar', `Dynamic Island: ${a.aktif ? 'nyala' : 'mati'}`);
  saklar.onclick = async () => {
    simpan({ aktif: !a.aktif });
    if (!a.aktif && native() && !(await native().status()).izin) await native().bukaIzin();
    ulang();
  };
  kotak.append(saklar);
  for (const nama of Object.keys(GAYA)) {
    const b = el('button', nama === a.gaya ? 'pilih' : ''), [w1, w2] = warna(nama), contoh = el('i');
    contoh.style.background = nama === 'Otomatis' ? 'linear-gradient(90deg,#000 50%,#fff 50%)' : `linear-gradient(90deg,${css(w1)},${css(w2)})`;
    b.append(contoh, el('span', null, nama)); b.onclick = () => { simpan({ gaya: nama }); ulang(); }; kotak.append(b);
  }
  return kotak;
}
