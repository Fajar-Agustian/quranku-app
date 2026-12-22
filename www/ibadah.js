// Checklist sholat harian + mode Sunnah + pengingat bawel.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const hari = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const WAJIB = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'];
const SUNNAH = ['Tahajud', 'Dhuha', 'Qabliyah Subuh', 'Rawatib Dzuhur', 'Ba’diyah Maghrib', 'Ba’diyah Isya', 'Witir'];
const PESAN = ['Si Api mengintip: sudah sholat {n}?', '{n} belum dicentang. Aku tungguin, lho.', 'Halo? {n}-nya masih menunggu. Habis sholat, centang ya.'];
export const sudah = (nama, d = new Date()) => baca('ibadah', {})[hari(d)]?.includes(nama);
const atur = async minta => (await import('./v3.js')).jadwalkan(minta);
export function ceklis() {
  const kotak = el('div');
  const gambar = () => {
    const sunnah = baca('sunnah', false), semua = baca('ibadah', {}), kini = hari(new Date()), ada = new Set(semua[kini]);
    const daftar = sunnah ? [...WAJIB, ...SUNNAH] : WAJIB, n = daftar.filter(x => ada.has(x)).length;
    const grup = el('section', 'grup'), bar = el('progress'); bar.max = daftar.length; bar.value = n;
    const baris = (nama, nyala, ubah) => { const l = el('label', 'set', nama), i = el('input', 'saklar'); i.type = 'checkbox'; i.checked = nyala; i.onchange = () => ubah(i.checked); l.append(i); grup.append(l); };
    for (const nama of daftar) baris(nama, ada.has(nama), v => {
      v ? ada.add(nama) : ada.delete(nama);
      semua[kini] = [...ada];
      simpan('ibadah', Object.fromEntries(Object.entries(semua).slice(-90)));
      gambar(); atur(false);
    });
    baris('Mode Sunnah', sunnah, v => { simpan('sunnah', v); gambar(); atur(false); });
    baris('Pengingat bawel 🔔', baca('bawel', false), async v => { simpan('bawel', v); const t = await atur(v); if (v && t) ket.textContent = t; });
    const ket = el('p', 'sub', 'Bawel: diingatkan 3 kali sampai dicentang. Bisa dimatikan kapan saja.');
    kotak.replaceChildren(el('p', 'judul', `Checklist hari ini · ${n}/${daftar.length}${n === daftar.length ? ' · Alhamdulillah!' : ''}`), bar, grup, ket);
  };
  gambar(); return kotak;
}
export function bawel(waktuSholat, l) {
  if (!baca('bawel', false)) return [];
  const hasil = [];
  for (let d = 0; d < 3; d++) {
    const tgl = new Date(Date.now() + d * 864e5);
    const jadwal = waktuSholat(tgl, l.lat, l.lng).filter(([n]) => n !== 'Terbit');
    if (baca('sunnah', false)) for (const [n, j, m] of [['Tahajud', 3, 30], ['Dhuha', 8, 0]]) { const t = new Date(tgl); t.setHours(j, m, 0, 0); jadwal.push([n, t]); }
    jadwal.forEach(([n, at], i) => {
      if (sudah(n, tgl)) return;
      PESAN.forEach((p, k) => { const t = new Date(+at + (k + 1) * 6e5); if (t > new Date()) hasil.push({ id: 1000 + d * 100 + i * 10 + k, title: `🔥 ${n}`, body: p.replace('{n}', n), schedule: { at: t, allowWhileIdle: true } }); });
    });
  }
  return hasil;
}
