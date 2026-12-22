// Perpustakaan hadits: kitab > bab > isi. Sumber: fawazahmed0/hadith-api.
const app = document.getElementById('app');
const KITAB = { bukhari: 'Shahih Bukhari', muslim: 'Shahih Muslim', abudawud: 'Sunan Abu Dawud', tirmidhi: 'Jami’ At-Tirmidzi', nasai: "Sunan An-Nasa'i", ibnmajah: 'Sunan Ibnu Majah', malik: 'Muwaththa’ Malik' };
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
const tombol = (cls, teks, aksi) => { const b = el('button', cls, teks); b.onclick = aksi; return b; };
const db = new Promise((ok, no) => { const r = indexedDB.open('hadits', 1); r.onupgradeneeded = () => r.result.createObjectStore('kitab'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const idb = async (mode, aksi) => { const d = await db; return new Promise((ok, no) => { const t = d.transaction('kitab', mode), r = aksi(t.objectStore('kitab')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
const memori = {};
async function unduh(id) {
  const ambil = async l => { const r = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${l}-${id}.min.json`); if (!r.ok) throw new Error(r.status); return r.json(); };
  const [ar, idn] = await Promise.all([ambil('ara'), ambil('ind')]);
  const arab = new Map(ar.hadiths.map(h => [h.hadithnumber, h.text])), bab = {};
  for (const h of idn.hadiths) if (h.text) (bab[h.reference?.book ?? 0] ??= []).push([h.hadithnumber, arab.get(h.hadithnumber) ?? '', h.text]);
  return { nama: idn.metadata.sections ?? {}, bab };
}
const buka = async id => memori[id] ??= (await idb('readonly', s => s.get(id))) ?? await unduh(id);
const baris = (no, judul, ket, aksi) => { const b = tombol('baris', null, aksi), t = el('span', null, judul); t.append(el('small', null, ket)); b.append(el('span', null, no), t); return b; };

async function daftarKitab() {
  const ada = await idb('readonly', s => s.getAllKeys()).catch(() => []);
  app.replaceChildren(el('h1', null, 'Hadits'), el('p', 'sub', 'Pilih kitab. Instal agar bisa dibaca offline.'));
  Object.entries(KITAB).forEach(([id, nama], i) => {
    const punya = ada.includes(id), kotak = el('div', 'kitab');
    const b = tombol('pil', punya ? 'Hapus' : 'Instal', async () => {
      if (punya && !confirm(`Hapus ${nama} dari perangkat?`)) return;
      b.disabled = true; b.textContent = punya ? '…' : 'Mengunduh…';
      try {
        if (punya) { await idb('readwrite', s => s.delete(id)); delete memori[id]; }
        else { const data = memori[id] ?? await unduh(id); await idb('readwrite', s => s.put(data, id)); }
        if (location.hash === '#/hadits') daftarKitab();
      } catch { b.disabled = false; b.textContent = 'Gagal, ulangi'; }
    });
    kotak.append(baris(i + 1, nama, punya ? 'Terpasang · offline' : 'Belum dipasang · baca online', () => location.hash = `#/hadits/${id}`), b);
    app.append(kotak);
  });
}
export async function halamanHadits([id, no], animasi) {
  app.scrollTo(0, 0);
  if (!KITAB[id]) return daftarKitab();
  const alamat = location.hash, kembali = () => location.hash = no ? `#/hadits/${id}` : '#/hadits';
  const atas = [tombol('pil balik', '‹ Kembali', kembali), el('h1', null, KITAB[id])];
  app.replaceChildren(...atas, el('p', 'galat', 'Memuat kitab…'));
  let k;
  try { k = await buka(id); } catch { if (location.hash === alamat) app.lastChild.textContent = 'Gagal memuat. Cek koneksi internet.'; return; }
  if (location.hash !== alamat) return;
  const cari = el('input', 'cari'), isi = el('div'), judul = n => k.nama[n] || `Bab ${n}`;
  let batas = 30;
  cari.placeholder = no ? 'Cari isi atau nomor hadits' : 'Cari bab';
  const gambar = () => {
    const q = cari.value.trim().toLowerCase();
    if (!no) isi.replaceChildren(...Object.keys(k.bab).filter(n => judul(n).toLowerCase().includes(q)).map(n => baris(n, judul(n), `${k.bab[n].length} hadits`, () => location.hash = `#/hadits/${id}/${n}`)));
    else {
      const cocok = (k.bab[no] ?? []).filter(([n, , arti]) => !q || String(n) === q || arti.toLowerCase().includes(q));
      isi.replaceChildren(...cocok.slice(0, batas).map(([n, arab, arti]) => {
        const h = el('article', 'hadits'), a = el('p', 'arab', arab); a.lang = 'ar';
        h.append(el('small', null, `No. ${n}`), a, el('p', 'arti', arti)); return h;
      }));
      if (cocok.length > batas) isi.append(tombol('pil', 'Muat lagi', () => { batas += 30; gambar(); }));
    }
    animasi();
  };
  cari.oninput = () => { batas = 30; gambar(); };
  app.replaceChildren(...atas, ...(no ? [el('p', 'sub', judul(no))] : []), cari, isi); gambar();
}
