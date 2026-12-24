// Hafalan (ulang, samarkan, murajaah) dan Target Khatam. Semua data tersimpan di HP.
import { tajwid } from './tajwid.js';
import { ambil } from './jaring.js';
import { daftar, diam } from './suara.js';

const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tb = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const tgl = (tambah = 0) => { const d = new Date(); d.setDate(d.getDate() + tambah); return d.toLocaleDateString('en-CA'); };
const JEDA = [1, 3, 7, 14, 30, 60], HAL = 604;
const audio = new Audio(); let sesi = 0;
const henti = () => { sesi++; audio.pause(); audio.onended = null; };
daftar(audio, henti); addEventListener('hashchange', henti);

const kepala = (app, judul, balik) => app.replaceChildren(tb('hf-balik', '‹ Kembali', () => location.hash = balik), el('h1', null, judul));
const kartu = (...isi) => { const k = el('div', 'hf-kartu'); k.append(...isi); return k; };
const batang = p => { const b = el('div', 'hf-batang'), i = el('i'); i.style.width = `${Math.min(p, 100)}%`; b.append(i); return b; };
function pilih(label, opsi, nilai) {
  const l = el('label', 'hf-pilih', label), s = el('select');
  for (const [v, t] of opsi) s.add(new Option(t, v));
  s.value = nilai; l.append(s); return [l, s];
}
const angka = n => Array.from({ length: n }, (_, i) => [i + 1, i + 1]);

/* ---------- Ringkasan di Beranda ---------- */
export function kartuBeranda(app) {
  const due = baca('hafalan', []).filter(h => h.jatuh <= tgl()).length, k = baca('khatam', null);
  const baris = (j, k2, ke) => { const b = tb('hf-baris', null, () => location.hash = ke); b.append(el('b', null, j), el('small', null, k2)); return b; };
  const sebelum = [...app.children].find(e => e.textContent.startsWith('Hadits hari ini')) ?? null;
  app.insertBefore(kartu(baris('Hafalan', due ? `${due} bacaan perlu dimurajaah` : 'Latih ayat baru', '#/hafalan'),
    baris('Target Khatam', k ? (k.selesai >= HAL ? 'Alhamdulillah, khatam' : `${k.selesai} dari ${HAL} halaman`) : 'Buat target', '#/khatam')), sebelum);
}

/* ---------- Hafalan ---------- */
const bulat = isi => el('span', 'hf-bulat', isi);
const angkaBesar = (n, ket) => { const d = el('div', 'hf-angka'); d.append(el('b', null, n), el('small', null, ket)); return d; };
export function halaman(app, meta, muat) {
  henti(); kepala(app, 'Hafalan', '#/beranda');
  const list = baca('hafalan', []), nama = s => meta.surah[s - 1].nama, due = list.filter(x => x.jatuh <= tgl()).length;
  const hero = el('div', 'hf-hero');
  hero.append(el('p', null, due ? `${due} bacaan menunggu diulang` : 'Sedikit demi sedikit, asal rutin'),
    angkaBesar(list.length, 'Bacaan dilatih'), angkaBesar(due, 'Ulang hari ini'), angkaBesar(list.filter(x => x.level >= 3).length, 'Makin kuat'));
  const [ls, s] = pilih('Surah', meta.surah.map(x => [x.no, `${x.no}. ${x.nama}`]), 114);
  const [ld, d] = pilih('Dari ayat', [], 1), [lh, h] = pilih('Sampai ayat', [], 1);
  const cepat = el('div', 'hf-cepat');
  const isiAyat = () => {
    const n = meta.surah[s.value - 1].jumlah; for (const x of [d, h]) x.replaceChildren(...angka(n).map(([v, t]) => new Option(t, v))); d.value = 1; h.value = Math.min(n, 5);
    for (const b of cepat.children) b.classList.toggle('aktif', b.dataset.s === s.value);
  };
  for (const no of [1, 112, 113, 114, 67, 36]) { const b = tb('', nama(no), () => { s.value = no; isiAyat(); }); b.dataset.s = no; cepat.append(b); }
  s.onchange = isiAyat; d.onchange = () => { if (+h.value < +d.value) h.value = d.value; }; isiAyat();
  app.append(hero, el('h2', 'hf-judul', 'Latihan baru'), cepat, kartu(ls, ld, lh, tb('hf-utama', 'Mulai menghafal', () => latih(app, meta, muat, { s: +s.value, a1: +d.value, a2: Math.max(+d.value, +h.value) }))));
  app.append(el('h2', 'hf-judul', 'Jadwal murajaah'));
  if (!list.length) return app.append(el('p', 'hf-ket', 'Bacaan yang sudah kamu latih akan muncul di sini untuk diulang sesuai jadwal.'));
  app.append(...list.sort((a, b) => a.jatuh.localeCompare(b.jatuh)).map(x => {
    const r = el('div', 'hf-item'), b = tb('hf-baris', null, () => latih(app, meta, muat, x)), t = el('span'), titik = el('i', 'hf-titik');
    for (let n = 0; n < JEDA.length; n++) titik.append(el('u', n < x.level ? 'isi' : ''));
    t.append(el('b', null, `${nama(x.s)} ${x.a1}–${x.a2}`), el('small', x.jatuh <= tgl() ? 'hf-jatuh' : null, x.jatuh <= tgl() ? 'Ulang hari ini' : `Ulang ${x.jatuh.split('-').reverse().join('/')}`), titik);
    b.append(bulat(x.s), t);
    const hapus = tb('hf-hapus', '✕', () => { if (hapus.textContent === '✕') return hapus.textContent = 'Hapus?'; simpan('hafalan', list.filter(y => y !== x)); halaman(app, meta, muat); });
    r.append(b, hapus); return r;
  }));
}

async function latih(app, meta, muat, x) {
  henti(); const asal = location.hash, data = await muat(x.s);
  if (location.hash !== asal) return;
  let a = x.a1, samar = false, ulang = baca('hfUlang', 5), suara;
  kepala(app, meta.surah[x.s - 1].nama, '#/beranda');
  app.firstChild.onclick = () => halaman(app, meta, muat);
  const ket = el('p', 'hf-ket'), teks = el('p', 'arab hf-arab'), arti = el('p', 'hf-arti'); teks.lang = 'ar';
  const gambar = () => {
    const [arab, terjemah] = data.ayat[a - 1];
    ket.textContent = `Ayat ${a} (latihan ayat ${x.a1}–${x.a2})`; arti.textContent = terjemah;
    teks.replaceChildren(...(samar
      ? arab.split(' ').flatMap(w => [tb('hf-kata', w, e => e.currentTarget.classList.toggle('lihat')), ' '])
      : tajwid(arab).map(p => el('span', p.k, p.t))));
  };
  const geser = n => { henti(); putar.textContent = 'Putar berulang'; a = Math.min(Math.max(a + n, x.a1), x.a2); gambar(); };
  const putar = tb('hf-utama', 'Putar berulang', async () => {
    if (!audio.paused) { henti(); return putar.textContent = 'Putar berulang'; }
    henti(); const ini = sesi; diam(audio); putar.textContent = 'Memuat…';
    try {
      if (!suara) { const r = await ambil(`https://equran.id/api/v2/surat/${x.s}`); if (!r.ok) throw 0; suara = (await r.json()).data.ayat; }
      let ke = 1;
      const mainkan = async () => { audio.src = suara[a - 1].audio[baca('qori', '05')] ?? suara[a - 1].audio['05']; await audio.play(); if (ini === sesi) putar.textContent = `Jeda (ulangan ${ke}/${ulang})`; };
      if (ini !== sesi) return;
      audio.onended = () => {
        if (ke < ulang) ke++; else if (a < x.a2) { a++; ke = 1; gambar(); } else return putar.textContent = 'Putar berulang';
        mainkan().catch(() => {});
      };
      await mainkan();
    } catch { if (ini === sesi) { putar.textContent = 'Putar berulang'; ket.textContent = 'Audio butuh internet.'; } }
  });
  const [lu, u] = pilih('Ulang tiap ayat', [3, 5, 10].map(n => [n, `${n} kali`]), ulang);
  u.onchange = () => { ulang = +u.value; simpan('hfUlang', ulang); };
  const tutup = tb('hf-kedua', 'Samarkan teks', () => { samar = !samar; tutup.textContent = samar ? 'Tampilkan teks' : 'Samarkan teks'; gambar(); });
  const nav = el('div', 'hf-dua'); nav.append(tb('hf-kedua', 'Ayat sebelumnya', () => geser(-1)), tb('hf-kedua', 'Ayat berikutnya', () => geser(1)));
  const nilai = hafal => {
    const list = baca('hafalan', []), i = list.findIndex(y => y.s === x.s && y.a1 === x.a1 && y.a2 === x.a2), lama = list[i];
    // Menekan "sudah hafal" lagi sebelum jadwalnya tidak menaikkan tingkat.
    const level = !hafal ? 0 : !lama ? 1 : lama.jatuh <= tgl() ? Math.min(lama.level + 1, JEDA.length) : lama.level;
    const baru = { s: x.s, a1: x.a1, a2: x.a2, level, jatuh: tgl(hafal ? JEDA[Math.max(level - 1, 0)] : 1) };
    if (i < 0) list.push(baru); else list[i] = baru;
    simpan('hafalan', list); halaman(app, meta, muat);
  };
  const akhir = el('div', 'hf-dua'); akhir.append(tb('hf-kedua', 'Masih lupa', () => nilai(false)), tb('hf-utama', 'Sudah hafal', () => nilai(true)));
  app.append(ket, kartu(teks, arti), nav, kartu(lu, putar, tutup), el('p', 'hf-ket', 'Saat teks disamarkan, ketuk satu kata untuk mengintip.'), akhir);
  gambar(); app.scrollTo(0, 0);
}

/* ---------- Target Khatam ---------- */
function cincin(persen) {
  const d = el('div', 'hf-cincin');
  d.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="isi" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${persen} 100" opacity="${persen ? 1 : 0}"/></svg>`;
  d.append(el('b', null, `${Math.floor(persen)}%`), el('small', null, 'menuju khatam')); return d;
}
// Pantau target: halaman yang digeser maju dihitung, lalu ditanya saat jatah hari ini tercapai.
const jatahKini = k => {
  const hariIni = k.log[tgl()] ?? 0, sisa = Math.max(Math.round((new Date(k.akhir) - new Date(tgl())) / 864e5) + 1, 1);
  return { hariIni, jatah: Math.ceil((HAL - k.selesai + hariIni) / sisa) };
};
export function infoKhatam() {
  const k = baca('khatam', null); if (!k || k.selesai >= HAL) return null;
  const { hariIni, jatah } = jatahKini(k); return `Khatam hari ini: ${hariIni}/${jatah} halaman`;
}
export function majuKhatam(no, lanjut) {
  const k = baca('khatam', null);
  if (!k) return lanjut();
  // hanya halaman berikutnya dalam urutan yang dihitung, jadi buka-buka acak tidak ikut
  if (no === k.selesai + 1 && no <= HAL) { const h = k.log[tgl()] ?? 0; k.selesai = no; k.log[tgl()] = h + 1; simpan('khatam', k); }
  const { hariIni, jatah } = jatahKini(k);
  if (no !== k.selesai || hariIni < jatah || k.izin === tgl()) return lanjut();
  const label = document.querySelector('#app .pantau'); if (label) label.textContent = infoKhatam() ?? '';
  const tirai = document.createElement('div'); tirai.className = 'tanya';
  const kotak = document.createElement('div'), judul = document.createElement('b'), ket = document.createElement('p');
  judul.textContent = 'Target hari ini selesai';
  ket.textContent = `Alhamdulillah, kamu sudah membaca ${hariIni} halaman. Mau lanjut?`;
  const tutup = () => { tirai.remove(); removeEventListener('hashchange', tutup); };
  const tombolnya = (teks, cls, aksi) => { const b = document.createElement('button'); b.textContent = teks; b.className = cls; b.onclick = () => { tutup(); aksi(); }; return b; };
  kotak.append(judul, ket, tombolnya('Lanjut baca', 'ya', () => { k.izin = tgl(); simpan('khatam', k); lanjut(); }), tombolnya('Cukup dulu', '', () => {}));
  tirai.append(kotak); addEventListener('hashchange', tutup); document.body.append(tirai);
}

// Kotak isian jumlah hari + perkiraan yang ikut berubah saat diketik.
function isiHari(awal, sisaHalaman, ubah) {
  const l = el('label', 'hf-pilih', 'Jumlah hari'), i = el('input'), ket = el('p', 'hf-ket');
  i.type = 'number'; i.inputMode = 'numeric'; i.min = 1; i.max = 3650; i.value = awal;
  i.style.cssText = 'width:110px;padding:10px;border:0;border-radius:12px;background:var(--bg);color:var(--teks);font-size:16px';
  l.append(i);
  const nilai = () => { const n = Number(i.value); return Number.isInteger(n) && n >= 1 && n <= 3650 ? n : 0; };
  const hitung = () => {
    const n = nilai(), per = Math.ceil(sisaHalaman() / n), sampai = new Date(); sampai.setDate(sampai.getDate() + n - 1);
    ket.textContent = n ? `± ${per} halaman/hari · ± ${Math.ceil(per / 5)} halaman tiap selesai sholat · selesai ${sampai.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Isi angka 1 sampai 3650';
    ubah?.(n);
  };
  i.oninput = hitung;
  return { isi: [l, ket], nilai, hitung, pasang: n => { i.value = n; hitung(); } };
}

export function khatam(app, meta) {
  kepala(app, 'Target Khatam', '#/beranda');
  const k = baca('khatam', null), ulangi = () => khatam(app, meta);
  if (!k) {
    const [lm, m] = pilih('Mulai dari halaman', angka(HAL), 1), pilihan = el('div', 'hf-petak');
    const hari = isiHari(30, () => HAL - m.value + 1, n => { for (const x of pilihan.children) x.classList.toggle('aktif', Number(x.dataset.n) === n); });
    for (const n of [15, 30, 60, 90, 180, 365]) {
      const b = tb('', null, () => hari.pasang(n)); b.dataset.n = n;
      b.append(el('b', null, `${n} hari`), el('small', null, `± ${Math.ceil(HAL / n)} halaman/hari`)); pilihan.append(b);
    }
    m.onchange = hari.hitung; hari.hitung();
    return app.append(cincin(0), el('h2', 'hf-judul', 'Selesai dalam'), pilihan, kartu(...hari.isi, lm, tb('hf-utama', 'Buat target', () => { const n = hari.nilai(); if (!n) return; simpan('khatam', { akhir: tgl(n - 1), selesai: +m.value - 1, log: {} }); ulangi(); })));
  }
  const hariIni = k.log[tgl()] ?? 0, awal = k.selesai - hariIni;
  const sisaHari = Math.max(Math.round((new Date(k.akhir) - new Date(tgl())) / 864e5) + 1, 1);
  const jatah = Math.ceil((HAL - awal) / sisaHari), kurang = Math.max(Math.min(jatah - hariIni, HAL - k.selesai), 0);
  const catat = n => { n = Math.max(Math.min(n, HAL - k.selesai), -hariIni); k.selesai += n; k.log[tgl()] = hariIni + n; simpan('khatam', k); ulangi(); };
  const tiga = el('div', 'hf-tiga');
  tiga.append(angkaBesar(`${k.selesai}`, `dari ${HAL} halaman`), angkaBesar(sisaHari, 'hari tersisa'), angkaBesar(jatah, 'halaman/hari'));
  app.append(cincin(k.selesai / HAL * 100), tiga);
  if (k.selesai >= HAL) app.append(el('p', 'hf-ket', 'Alhamdulillah, kamu sudah khatam. Semoga Allah menerima bacaanmu.'));
  else {
    const hal = k.selesai + 1, [s, a] = meta.halaman[hal - 1];
    app.append(kartu(el('b', null, kurang ? `Hari ini: ${kurang} halaman lagi` : 'Target hari ini selesai'), batang(jatah ? hariIni / jatah * 100 : 100),
      el('p', 'hf-ket', `Berikutnya halaman ${hal}, ${meta.surah[s - 1].nama} ayat ${a}`),
      tb('hf-utama', `Baca halaman ${hal}`, () => location.hash = `#/m/${hal}`),
      tb('hf-kedua', 'Tandai 1 halaman selesai', () => catat(1)),
      ...(kurang > 1 ? [tb('hf-kedua', `Tandai ${kurang} halaman selesai`, () => catat(kurang))] : [])));
  }
  if (k.selesai < HAL) {
    // dihitung dari awal hari ini, sama seperti jatah harian
    const hari = isiHari(sisaHari, () => HAL - awal);
    hari.hitung();
    app.append(el('h2', 'hf-judul', 'Ubah target'), kartu(...hari.isi, tb('hf-kedua', 'Simpan target baru', () => { const n = hari.nilai(); if (!n) return; k.akhir = tgl(n - 1); delete k.izin; simpan('khatam', k); ulangi(); })));
  }
  const juz = el('div', 'hf-juz');
  for (let n = 1; n <= 30; n++) juz.append(el('span', k.selesai >= (n === 30 ? HAL : n * 20 + 1) ? 'isi' : '', n));
  app.append(el('h2', 'hf-judul', 'Perjalanan 30 juz'), juz);
  if (hariIni) app.append(tb('hf-kedua', 'Batalkan 1 halaman', () => catat(-1)));
  const buang = tb('hf-bahaya', 'Hapus target', () => { if (buang.textContent === 'Hapus target') return buang.textContent = 'Ketuk lagi untuk menghapus'; simpan('khatam', null); ulangi(); });
  app.append(buang);
}
