// Alat Ibadah: puasa sunnah, utang ibadah, zakat maal, catatan renungan. Semua tersimpan di HP.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const hijri = d => Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric' }).formatToParts(d).map(p => [p.type, Number(p.value)]));
export function puasa(d) {
  const { day: h, month: b } = hijri(d);
  // Ramadhan puasa wajib; hari raya dan tasyrik dilarang berpuasa.
  if (b === 9 || (b === 10 && h === 1) || (b === 12 && h >= 10 && h <= 13)) return [];
  const x = [];
  if (b === 12 && h === 9) x.push('Arafah');
  if (b === 1 && h === 9) x.push('Tasu’a');
  if (b === 1 && h === 10) x.push('Asyura');
  if (h >= 13 && h <= 15) x.push('Ayyamul Bidh');
  if (d.getDay() === 1) x.push('Senin');
  if (d.getDay() === 4) x.push('Kamis');
  return x;
}

// Pola daftar berkelompok iOS, sama dengan halaman Pengaturan: judul, kartu, catatan kaki.
function bagian(app, judul, ...isi) {
  const kaki = isi.at(-1)?.tagName === 'SMALL' ? isi.pop() : null, g = el('section', 'grup alat');
  g.append(...isi); app.append(el('p', 'judul', judul), g);
  if (kaki) { kaki.className = 'alat-kaki'; app.append(kaki); }
}
export function halamanAlat(app) {
  app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = '#/beranda'), el('h1', null, 'Alat Ibadah'));

  const daftar = el('ul'), kini = new Date();
  for (let i = 0; i < 60 && daftar.children.length < 6; i++) {
    const d = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() + i, 12), p = puasa(d);
    if (!p.length) continue;
    const li = el('li', 'set'); li.append(el('b', null, i === 0 ? 'Hari ini' : i === 1 ? 'Besok' : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })), el('span', null, p.join(', '))); daftar.append(li);
  }
  bagian(app, 'Puasa sunnah terdekat', daftar, el('small', null, 'Tanggal Hijriah memakai hitungan Ummul Qura, bisa berbeda satu hari dari ketetapan pemerintah.'));

  const utang = baca('utang', {});
  const baris = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya', 'Puasa'].map(n => {
    const r = el('div', 'set'), angka = el('b', null, utang[n] || 0);
    const ubah = x => { utang[n] = Math.max(0, (utang[n] || 0) + x); angka.textContent = utang[n]; simpan('utang', utang); };
    const kurang = tombol('', '−', () => ubah(-1)), tambah = tombol('', '+', () => ubah(1));
    kurang.ariaLabel = `Kurangi ${n}`; tambah.ariaLabel = `Tambah ${n}`;
    const langkah = el('div', 'alat-stepper'); langkah.append(kurang, tambah); const kanan = el('div', 'alat-kanan'); kanan.append(angka, langkah); r.append(el('span', null, n), kanan); return r;
  });
  bagian(app, 'Utang sholat dan puasa', ...baris, el('small', null, 'Tambah saat terlewat, kurangi setelah diganti.'));

  const z = baca('zakat', {}), hasil = el('p', 'alat-hasil');
  const rp = n => `Rp${Math.round(n).toLocaleString('id-ID')}`;
  const isian = (k, label) => {
    const l = el('label', 'set', label), i = el('input'); i.inputMode = 'numeric'; i.placeholder = '0'; i.value = z[k] ? z[k].toLocaleString('id-ID') : '';
    i.oninput = () => { z[k] = Number(i.value.replace(/\D/g, '')); i.value = z[k] ? z[k].toLocaleString('id-ID') : ''; simpan('zakat', z); hitung(); };
    l.append(i); return l;
  };
  const hitung = () => {
    if (!z.emas) return hasil.textContent = 'Isi harga emas untuk menghitung nisab.';
    const nisab = z.emas * 85;
    hasil.textContent = (z.harta || 0) >= nisab ? `Zakat: ${rp(z.harta * 0.025)} (2,5%). Nisab ${rp(nisab)}.` : `Belum wajib zakat. Nisab ${rp(nisab)}.`;
  };
  bagian(app, 'Hitung zakat maal', isian('harta', 'Harta (Rp)'), isian('emas', 'Emas per gram (Rp)'), hasil,
    el('small', null, 'Perkiraan: nisab 85 gram emas, harta sudah tersimpan satu tahun. Tanyakan kepada ustaz atau amil untuk kasusmu.')); hitung();

  const isi = el('textarea'), list = el('ul');
  isi.placeholder = 'Tulis pelajaran atau doa hari ini'; isi.maxLength = 1000; isi.ariaLabel = 'Catatan baru';
  const muat = () => list.replaceChildren(...baca('renungan', []).map(c => {
    const li = el('li', 'alat-catatan'), hapus = tombol('', 'Hapus', () => { if (!confirm('Hapus catatan ini?')) return; simpan('renungan', baca('renungan', []).filter(x => x.id !== c.id)); muat(); });
    li.append(el('small', null, new Date(c.id).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })), el('p', null, c.teks), hapus); return li;
  }));
  bagian(app, 'Catatan renungan', isi, tombol('alat-simpan', 'Simpan catatan', () => { const t = isi.value.trim(); if (!t) return; simpan('renungan', [{ id: Date.now(), teks: t }, ...baca('renungan', [])]); isi.value = ''; muat(); }), list); muat();
}

export function kartuAlat(app) {
  const hariIni = puasa(new Date()), b = tombol('ist-masuk', null, () => location.hash = '#/alat');
  b.append(el('b', null, 'Alat Ibadah'), el('small', null, hariIni.length ? `Hari ini ada puasa sunnah: ${hariIni.join(', ')}` : 'Puasa sunnah, utang ibadah, zakat, catatan'));
  app.append(b);
}
