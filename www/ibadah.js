import { ambil as unduhData } from './jaring.js';
// Dzikir, Doa (kumpulan + pribadi + latar).
import { oc } from './oc.js';
import { menuKumpulan, bacaKumpulan } from './dzikir-baca.js';
import { KUMPULAN } from './dzikir-data.js';
const app = document.getElementById('app');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { alert('Penyimpanan penuh.'); return false; } };
const kepala = (judul, ket, balik) => { const h = el('header', 'judulh'), t = el('div'), b = tombol('bulatan', '←', () => location.hash = balik); b.ariaLabel = 'Kembali'; t.append(el('h1', null, judul), el('small', null, ket)); h.append(b, t); app.replaceChildren(h); };
const arab = x => { const p = el('p', 'arab tengah', x); p.lang = 'ar'; p.dir = 'rtl'; return p; };
const isian = (hint, nilai = '', tag = 'input') => { const i = el(tag, 'cari'); i.placeholder = hint; i.value = nilai; i.dir = 'auto'; return i; };
const lipat = (judul, ...isi) => { const d = el('details'); d.append(el('summary', null, judul), ...isi); return d; };

const BAWAAN = [['s', 'Subhanallah', 'سُبْحَانَ اللّٰهِ', 33], ['h', 'Alhamdulillah', 'اَلْحَمْدُ لِلّٰهِ', 33], ['a', 'Allahu Akbar', 'اَللّٰهُ أَكْبَرُ', 33], ['t', 'La ilaha illallah', 'لَا إِلٰهَ إِلَّا اللّٰهُ', 100], ['i', 'Astaghfirullah', 'أَسْتَغْفِرُ اللّٰهَ', 100]].map(([id, latin, ar, target]) => ({ id, latin, ar, target }));
export function dzikir(id) {
  if (Object.hasOwn(KUMPULAN, id ?? '')) return bacaKumpulan(id);
  const data = baca('dzikir', {}), sendiri = Array.isArray(data.sendiri) ? data.sendiri : [], hitung = data.hitung ?? {};
  const tulis = () => simpan('dzikir', { ...baca('dzikir', {}), sendiri, hitung });
  const semua = [...BAWAAN, ...sendiri], d = semua.find(x => x.id === id);
  if (d) {
    let n = Number(hitung[id]) || 0;
    const angka = el('b'), bulat = tombol('tasbih', null, () => {
      if (n >= d.target) return;
      hitung[id] = ++n; tulis(); gambar();
      bulat.animate([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], 160);
      if (n === d.target) window.Capacitor?.Plugins?.Haptics?.impact({ style: 'HEAVY' }).catch(() => {});
    });
    const gambar = () => { angka.textContent = n; bulat.style.setProperty('--p', `${n / d.target * 360}deg`); bulat.classList.toggle('penuh', n >= d.target); };
    bulat.append(angka, el('small', null, `dari ${d.target}`));
    kepala(d.latin, 'Ketuk lingkaran untuk menghitung', '#/dzikir');
    const aksi = el('div', 'deret'); aksi.append(tombol('pil', 'Ulang dari 0', () => { n = 0; hitung[id] = 0; tulis(); gambar(); }));
    if (!BAWAAN.includes(d)) aksi.append(tombol('pil', 'Hapus', () => { if (!confirm('Hapus dzikir ini?')) return; sendiri.splice(sendiri.indexOf(d), 1); delete hitung[id]; tulis(); location.hash = '#/dzikir'; }));
    if (d.ar) app.append(arab(d.ar));
    app.append(bulat, aksi);
    return gambar();
  }
  kepala('Dzikir', 'Tenangkan hati, satu hitungan demi satu', '#/beranda');
  app.append(menuKumpulan(), el('p', 'judul', 'Dzikir bawaan'));
  const daftar = el('section', 'dzdaftar');
  for (const x of semua) {
    const n = Number(hitung[x.id]) || 0, k = tombol('kartu dz', null, () => location.hash = `#/dzikir/${x.id}`), bar = el('progress'), t = el('span');
    bar.max = x.target; bar.value = n; t.append(el('b', null, x.latin), el('small', null, n >= x.target ? '✓ Selesai' : `${n} dari ${x.target}`));
    k.append(t, arab(x.ar), bar); daftar.append(k);
  }
  app.append(daftar);
  const f = el('form'), latin = isian('Bacaan latin'), ar = isian('Teks Arab (opsional)'), target = isian('Target (1–10.000)');
  latin.required = target.required = true; target.type = 'number'; target.min = 1; target.max = 10000;
  f.append(latin, ar, target, el('button', 'lanjutkan', 'Simpan dzikir'));
  f.onsubmit = e => { e.preventDefault(); if (!latin.value.trim()) return; sendiri.push({ id: `u${Date.now()}`, latin: latin.value.trim().slice(0, 80), ar: ar.value.trim().slice(0, 500), target: Math.min(Math.max(Math.trunc(target.value) || 1, 1), 10000) }); tulis(); dzikir(); };
  app.append(Object.assign(lipat('＋ Buat dzikir sendiri', f), { className: 'tambah' }));
}

const LATAR = { polos: 'var(--bg)', malam: 'linear-gradient(#07150e,#17452c)', subuh: 'linear-gradient(#14233f,#3b706e 65%,#c98a6b)', daun: 'radial-gradient(circle at 80% 10%,#3f8f5c,#0f2e1d 65%)', senja: 'linear-gradient(#2b1f3d,#7a4256)' };
function bacaDoa(d) {
  const layar = el('div', 'baca'), isi = el('div'), atur = el('div', 'atur'), L = { jenis: 'malam', posisi: 50, gelap: 45, buram: 0, auto: true, ...baca('latarDoa', {}) }, dasar = el('div', 'dasar');
  const pakai = () => {
    const foto = L.jenis === 'foto' && L.foto;
    dasar.style.background = foto ? `url("${L.foto}") center ${L.posisi}%/cover` : LATAR[L.jenis] ?? LATAR.malam;
    dasar.style.filter = foto && L.buram ? `blur(${L.buram}px)` : '';
    dasar.style.inset = foto && L.buram ? '-30px' : '0';
    layar.style.setProperty('--gelap', foto ? L.gelap / 100 : 0);
    layar.classList.toggle('terang', L.jenis === 'polos');
  };
  const ubah = (k, v) => { L[k] = v; pakai(); simpan('latarDoa', L); };
  const geser = (label, k, min, max) => { const l = el('label', null, label), i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.value = L[k]; i.oninput = () => { L[k] = Number(i.value); if (k === 'gelap') { L.auto = false; cek.checked = false; } pakai(); }; i.onchange = () => simpan('latarDoa', L); l.append(i); return l; };
  const cek = el('input'), otomatis = el('label', 'set', 'Gelap otomatis sesuai foto'); cek.type = 'checkbox'; cek.checked = L.auto; otomatis.append(cek);
  /* makin terang fotonya, makin gelap lapisannya */
  const sesuaikan = () => { if (!L.auto || !L.foto) return; const g = new Image(); g.onload = () => {
    const c = el('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); x.drawImage(g, 0, 0, 24, 24);
    const p = x.getImageData(0, 0, 24, 24).data; let t = 0;
    for (let i = 0; i < p.length; i += 4) t += .2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2];
    ubah('gelap', Math.round(30 + t / 576 / 255 * 45)); atur.querySelectorAll('input[type=range]')[1].value = L.gelap;
  }; g.src = L.foto; };
  cek.onchange = () => { ubah('auto', cek.checked); sesuaikan(); };
  const pilihan = el('div', 'deret');
  for (const j of Object.keys(LATAR)) { const b = tombol('contoh', null, () => ubah('jenis', j)); b.style.background = LATAR[j]; b.ariaLabel = `Latar ${j}`; pilihan.append(b); }
  const berkas = el('input'); berkas.type = 'file'; berkas.accept = 'image/*';
  berkas.onchange = async () => {
    try {
      const g = await createImageBitmap(berkas.files[0]), s = Math.min(1, 1600 / Math.max(g.width, g.height)), c = el('canvas');
      c.width = g.width * s; c.height = g.height * s; c.getContext('2d').drawImage(g, 0, 0, c.width, c.height);
      L.foto = c.toDataURL('image/jpeg', .8); ubah('jenis', 'foto'); sesuaikan();
    } catch { alert('Gambar tidak bisa dipakai.'); }
  };
  pilihan.append(tombol('pil', '＋ Foto dari galeri', () => berkas.click()));
  atur.hidden = true; atur.append(pilihan, geser('Posisi foto', 'posisi', 0, 100), geser('Gelapkan foto', 'gelap', 0, 85), geser('Buramkan foto', 'buram', 0, 16), otomatis);
  for (const par of d.isi.split(/\n/)) {
    const huruf = (par.match(/[\u0600-\u06ff]/g) ?? []).length;
    const p = huruf > par.length / 3 ? arab(par) : el('p', null, par); p.dir = 'auto'; isi.append(p);
  }
  const atas = el('header'), tutup = () => { layar.remove(); removeEventListener('hashchange', tutup); };
  atas.append(tombol('bulatan', '←', tutup), tombol('bulatan', '🎨', () => atur.hidden = !atur.hidden));
  isi.className = 'bacaisi'; isi.prepend(el('h2', null, d.judul));
  layar.append(dasar, atas, isi, atur); pakai(); addEventListener('hashchange', tutup); document.body.append(layar);
}
function editor(id) {
  const daftar = baca('doaku', []), d = daftar.find(x => x.id === id);
  kepala(d ? 'Ubah doa' : 'Tulis doa', 'Arab, latin, Indonesia, atau campuran', '#/doa/ku');
  const judul = isian('Judul doa', d?.judul), isi = isian('Tulis doamu di sini…', d?.isi, 'textarea');
  isi.classList.add('editor');
  const selesai = l => { if (simpan('doaku', l)) location.hash = '#/doa/ku'; };
  app.append(judul, isi, tombol('lanjutkan', 'Simpan doa', () => {
    if (!isi.value.trim()) return isi.focus();
    const baru = { id: d?.id ?? `d${Date.now()}`, judul: judul.value.trim() || 'Doaku', isi: isi.value };
    selesai(d ? daftar.map(x => x.id === id ? baru : x) : [baru, ...daftar]);
  }));
  if (d) app.append(tombol('hapus', 'Hapus doa', () => confirm('Hapus doa ini?') && selesai(daftar.filter(x => x !== d))));
}
export async function doa(g) {
  const alamat = location.hash, [, , sub, id] = alamat.split('/');
  if (sub === 'ku' && id) return editor(id);
  kepala('Doa', 'Sampaikan yang ada di hatimu', g == null ? '#/beranda' : '#/doa');
  const tab = el('nav', 'chips');
  for (const [n, h, on] of [['Kumpulan', '#/doa', sub !== 'ku'], ['Doaku', '#/doa/ku', sub === 'ku']]) tab.append(tombol(on ? 'aktif' : '', n, () => location.replace(h)));
  app.append(tab);
  if (sub === 'ku') {
    const l = baca('doaku', []), daftar = el('div', 'doaku');
    if (!l.length) daftar.append(oc('mungil', false, 'doa'), el('p', 'sub tengah', 'Belum ada doa. Tulis apa yang ingin kamu minta, sepanjang apa pun.'));
    for (const d of l) {
      const r = el('div', 'dbaris'), buka = tombol('', null, () => bacaDoa(d)), t = el('span'), cuplik = el('small', null, d.isi);
      cuplik.dir = 'auto'; t.append(el('b', null, d.judul), cuplik); buka.append(el('i', null, [...d.judul][0]?.toUpperCase() ?? '🤲'), t);
      const ubah = tombol('ubah', '✎', () => location.hash = `#/doa/ku/${d.id}`); ubah.ariaLabel = `Ubah ${d.judul}`;
      r.append(buka, ubah); daftar.append(r);
    }
    const baru = tombol('tambahdoa', '+', () => location.hash = '#/doa/ku/baru'); baru.ariaLabel = 'Tulis doa baru';
    app.append(daftar, baru); return;
  }
  let semua = baca('doa', null);
  if (!semua) {
    try {
      const r = await unduhData('https://equran.id/api/doa'); if (!r.ok) throw 0;
      const j = await r.json(); semua = Array.isArray(j) ? j : j.data;
      if (!semua?.length) throw 0; simpan('doa', semua);
    } catch { if (location.hash === alamat) app.append(el('p', 'galat', 'Buka sekali dengan internet untuk menyimpan kumpulan doa.')); return; }
  }
  if (location.hash !== alamat) return;
  const grup = [...new Set(semua.map(d => d.grup || 'Lainnya'))], cari = isian('Cari doa'), isi = el('div');
  const kartu = d => {
    const a = el('article', 'kartu'); a.append(el('b', null, d.nama), arab(d.ar), el('p', 'arti', d.idn), lipat('Bacaan latin', el('p', 'latin', d.tr)));
    if (d.tentang) a.append(lipat('Sumber dan keterangan', el('p', 'sumber', d.tentang)));
    a.append(tombol('pil', 'Mode khusyuk', () => bacaDoa({ judul: d.nama, isi: `${d.ar}\n\n${d.idn}` }))); return a;
  };
  const gambar = () => {
    const q = cari.value.trim().toLowerCase();
    if (q) isi.replaceChildren(...semua.filter(d => `${d.nama} ${d.grup}`.toLowerCase().includes(q)).slice(0, 30).map(kartu));
    else if (grup[g]) isi.replaceChildren(el('p', 'judul', grup[g]), ...semua.filter(d => (d.grup || 'Lainnya') === grup[g]).map(kartu));
    else isi.replaceChildren(...grup.map((n, i) => { const k = tombol('kartu grup', n, () => location.hash = `#/doa/${i}`); k.append(el('small', null, `${semua.filter(d => (d.grup || 'Lainnya') === n).length} doa ›`)); return k; }));
  };
  cari.oninput = gambar; app.append(cari, isi); gambar();
}
