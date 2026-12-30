// Hitungan streak dan pemulihan. Hari yang dipulihkan menyambung rantai, tetapi tidak menambah angka.
export const JATAH = 5, BATAS_HARI = 3;
export const kunciHari = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const geser = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const nomor = s => { const [y, m, t] = String(s).split('-').map(Number); return Date.UTC(y, m - 1, t) / 864e5; };
export function hitung(hari, pulih, kini = new Date()) {
  const h = new Set(hari), semua = new Set([...hari, ...pulih]);
  const sudah = h.has(kunciHari(kini));
  let n = 0;
  for (let d = sudah ? kini : geser(kini, -1); semua.has(kunciHari(d)); d = geser(d, -1)) n += h.has(kunciHari(d)) ? 1 : 0;
  let panjang = 0, r = 0, lalu;
  for (const [w, k] of [...semua].map(k => [nomor(k), k]).sort((a, b) => a[0] - b[0])) {
    r = w - lalu === 1 ? r : 0; r += h.has(k) ? 1 : 0; lalu = w; panjang = Math.max(panjang, r);
  }
  return { kini: n, sudah, panjang, total: h.size };
}
// Hari terlewat yang bisa dipulihkan (kosong bila tidak ada atau sudah terlalu lama).
export function celah(hari, pulih, kini = new Date()) {
  const semua = new Set([...hari, ...pulih]), lewat = [];
  let d = geser(kini, -1);
  while (!semua.has(kunciHari(d)) && lewat.length <= BATAS_HARI) { lewat.push(kunciHari(d)); d = geser(d, -1); }
  return lewat.length <= BATAS_HARI && semua.has(kunciHari(d)) ? lewat : [];
}
export const sisaJatah = (j, kini = new Date()) => JATAH - (j?.bulan === `${kini.getFullYear()}-${kini.getMonth() + 1}` ? j.pakai : 0);
