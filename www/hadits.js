import { ambil as unduhData } from './jaring.js';
// Perpustakaan hadits: kitab > daftar isi > daftar hadits > detail. Sumber: fawazahmed0/hadith-api.
import { bagikanGambar } from './gambar.js';
import { bintang } from './bintang.js';
const app = document.getElementById('app');
const KITAB = { bukhari: 'Shahih Bukhari', muslim: 'Shahih Muslim', abudawud: 'Sunan Abu Dawud', tirmidhi: 'Jami’ At-Tirmidzi', nasai: "Sunan An-Nasa'i", ibnmajah: 'Sunan Ibnu Majah', malik: 'Muwaththa’ Malik' };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const db = new Promise((ok, no) => { const r = indexedDB.open('hadits', 1); r.onupgradeneeded = () => r.result.createObjectStore('kitab'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const idb = async (mode, aksi) => { const d = await db; return new Promise((ok, no) => { const t = d.transaction('kitab', mode), r = aksi(t.objectStore('kitab')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
const memori = {};
async function unduh(id) {
  const ambil = async l => { const r = await unduhData(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${l}-${id}.min.json`, `https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/${l}-${id}.min.json`); if (!r.ok) throw new Error(r.status); return r.json(); };
  const [ar, idn] = await Promise.all([ambil('ara'), ambil('ind')]);
  const arab = new Map(ar.hadiths.map(h => [h.hadithnumber, h])), bab = {};
  for (const h of idn.hadiths) if (h.text) (bab[h.reference?.book ?? 0] ??= []).push([h.hadithnumber, arab.get(h.hadithnumber)?.text ?? '', h.text, (h.grades?.length ? h.grades : arab.get(h.hadithnumber)?.grades ?? []).map(g => `${g.grade} (${g.name})`)]);
  return { nama: idn.metadata.sections ?? {}, bab };
}
const buka = async id => memori[id] ??= (await idb('readonly', s => s.get(id))) ?? await unduh(id);
const tanda = () => { try { return JSON.parse(localStorage.getItem('tandaHadits')) || []; } catch { return []; } };
const baris = (no, judul, ket, aksi) => { const b = tombol('hbaris', null, aksi), t = el('span', null, judul); t.append(el('small', null, ket)); b.append(el('i', null, no), t); return b; };
const atas = (judul, ket, balik) => { const h = el('header', 'hatas'), t = el('div'); t.append(el('b', null, judul), el('small', null, ket)); if (balik) { const b = tombol('', '←', () => location.hash = balik); b.ariaLabel = 'Kembali'; h.append(b); } h.append(t); return h; };

async function daftarKitab() {
  const ada = await idb('readonly', s => s.getAllKeys()).catch(() => []);
  app.replaceChildren(atas('Hadits', 'Instal kitab agar bisa dibaca offline'));
  Object.entries(KITAB).forEach(([id, nama], i) => {
    const punya = ada.includes(id), kotak = el('div', 'hkitab');
    const b = tombol('pil', punya ? 'Hapus' : 'Instal', async () => {
      if (punya && !confirm(`Hapus ${nama} dari perangkat?`)) return;
      b.disabled = true; b.replaceChildren(bintang());
      try {
        if (punya) { await idb('readwrite', s => s.delete(id)); delete memori[id]; }
        else { const d = memori[id] ?? await unduh(id); await idb('readwrite', s => s.put(d, id)); }
        if (location.hash === '#/hadits') daftarKitab();
      } catch { b.disabled = false; b.textContent = 'Ulangi'; }
    });
    kotak.append(baris(i + 1, nama, punya ? 'Terpasang' : 'Baca online', () => location.hash = `#/hadits/${id}`), b); if (punya) kotak.classList.add('ada');
    app.append(kotak);
  });
}
let tab = 'Daftar Isi';
export async function halamanHadits([id, bab, no], animasi) {
  app.scrollTo(0, 0);
  if (!KITAB[id]) return daftarKitab();
  const alamat = location.hash, muat = el('div', 'hmuat'); muat.append(bintang(), 'Memuat kitab…');
  app.replaceChildren(atas(KITAB[id], 'Lihat', '#/hadits'), muat);
  let k;
  try { k = await buka(id); } catch { if (location.hash === alamat) muat.replaceChildren('Gagal memuat. Cek koneksi internet.'); return; }
  if (location.hash !== alamat) return;
  const judul = n => k.nama[n] || `Bab ${n}`, list = k.bab[bab] ?? [], ke = list.findIndex(h => String(h[0]) === no);
  if (ke >= 0) return detail(id, bab, list, ke, judul(bab));
  const cari = el('input', 'cari'), isi = el('div'), tabs = el('nav', 'htab');
  let batas = 30;
  const item = (b, [n, , arti]) => baris(n, `Hadits ${n}`, arti.slice(0, 110) + '…', () => location.hash = `#/hadits/${id}/${b}/${n}`);
  const gambar = () => {
    const q = cari.value.trim().toLowerCase(), semua = Object.entries(k.bab).flatMap(([b, l]) => l.map(h => [b, h]));
    let hasil;
    if (bab || tab === 'Cari') {
      hasil = (bab ? list.map(h => [bab, h]) : q ? semua : []).filter(([, h]) => !q || String(h[0]) === q || h[2].toLowerCase().includes(q)).map(([b, h]) => () => item(b, h));
    } else if (tab === 'Penanda') {
      const t = tanda(); hasil = semua.filter(([, h]) => t.includes(`${id}:${h[0]}`)).map(([b, h]) => () => item(b, h));
    } else hasil = Object.keys(k.bab).filter(n => judul(n).toLowerCase().includes(q)).map(n => () => baris(n, judul(n), `No. ${k.bab[n][0][0]}–${k.bab[n].at(-1)[0]}`, () => location.hash = `#/hadits/${id}/${n}`));
    const limit = !bab && tab === 'Daftar Isi' ? hasil.length : batas;
    isi.replaceChildren(...hasil.slice(0, limit).map(f => f()));
    if (hasil.length > limit) isi.append(tombol('pil', 'Muat lagi', () => { batas += 30; gambar(); }));
    if (!hasil.length) isi.append(el('p', 'galat', tab === 'Penanda' && !bab ? 'Belum ada penanda. Ketuk bintang di halaman hadits.' : 'Ketik kata atau nomor hadits.'));
    animasi();
  };
  const atur = () => { cari.hidden = !bab && tab === 'Penanda'; cari.placeholder = bab || tab === 'Cari' ? 'Cari isi atau nomor' : 'Cari kitab'; batas = 30; gambar(); };
  if (!bab) for (const t of ['Daftar Isi', 'Cari', 'Penanda']) tabs.append(tombol(t === tab ? 'aktif' : '', t, e => { tab = t; tabs.querySelector('.aktif').classList.remove('aktif'); e.currentTarget.classList.add('aktif'); cari.value = ''; atur(); }));
  cari.oninput = () => { batas = 30; gambar(); };
  app.replaceChildren(atas(bab ? judul(bab) : KITAB[id], bab ? KITAB[id] : 'Lihat', bab ? `#/hadits/${id}` : '#/hadits'), ...(bab ? [] : [tabs]), cari, isi); atur();
}
function detail(id, bab, list, ke, kitab) {
  const [n, arab, arti, derajat = []] = list[ke], kunci = `${id}:${n}`;
  const info = el('dl', 'hinfo'), dd = el('dd'), a = el('p', 'arab', arab), t = el('p', 'harti', arti); a.lang = 'ar';
  const teks = derajat.length ? derajat : id === 'bukhari' || id === 'muslim' ? ['Shahih'] : ['Belum ada data'];
  dd.append(...teks.map(x => el('span', 'derajat', x)));
  info.append(el('dt', null, 'Derajat'), dd, el('dt', null, 'Kitab'), el('dd', null, kitab));
  const lipat = (nama, x) => { const b = tombol('lipat', `Sembunyikan ${nama}`, () => { x.hidden = !x.hidden; b.textContent = `${x.hidden ? 'Tampilkan' : 'Sembunyikan'} ${nama}`; }); return b; };
  const pergi = i => () => { if (list[i]) location.replace(`#/hadits/${id}/${bab}/${list[i][0]}`); };
  const bintangi = tombol('', tanda().includes(kunci) ? '★ Ditandai' : '☆ Tandai', () => {
    const s = new Set(tanda()); s.has(kunci) ? s.delete(kunci) : s.add(kunci);
    try { localStorage.setItem('tandaHadits', JSON.stringify([...s])); } catch {}
    bintangi.textContent = s.has(kunci) ? '★ Ditandai' : '☆ Tandai';
  });
  const bagiTeks = () => {
    const text = `${arab}\n\n${arti}\n\n(${KITAB[id]} no. ${n})`, S = window.Capacitor?.Plugins?.Share;
    (S ? S.share({ text }) : navigator.clipboard.writeText(text)).catch(() => {});
  };
  const bagi = tombol('', 'Bagikan', () => {
    const tirai = el('div', 'tirai'), kotak = el('div', 'lembar cadang');
    const pilih = (nama, f) => tombol('', nama, async () => { tirai.remove(); try { await f(); } catch (e) { if (!/cancel|abort/i.test(`${e?.name} ${e?.message}`)) alert(`Gagal membagikan. ${e?.message ?? e}`); } });
    tirai.onclick = e => { if (e.target === tirai) tirai.remove(); };
    kotak.append(el('h2', null, 'Bagikan lewat'), pilih('Teks', bagiTeks), pilih('Gambar', () => bagikanGambar({ arab, arti, kitab: KITAB[id], no: n })), pilih('Batal', () => {}));
    tirai.append(kotak); document.body.append(tirai);
  });
  const aksi = el('div', 'haksi'); aksi.append(bintangi, bagi);
  const pindah = el('div', 'hpindah'); pindah.append(tombol('pil', '‹ Sebelum', pergi(ke - 1)), tombol('pil', 'Lanjut ›', pergi(ke + 1)));
  app.replaceChildren(atas(`${KITAB[id]} · ${n}`, kitab, `#/hadits/${id}/${bab}`), info, aksi, ...(arab ? [lipat('teks Arab', a), a] : [el('p', 'galat', 'Teks Arab hadits ini tidak tersedia di sumber data.')]), lipat('terjemah', t), t, pindah);
}
