// Jalankan SEKALI: npm run data. Hasil disimpan di www/data agar aplikasi offline.
import { writeFile, mkdir } from 'node:fs/promises';
const API = 'https://equran.id/api/v2';
const META = 'https://api.alquran.cloud/v1/meta';
async function ambil(url) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json()).data;
    } catch (e) {
      if (i === 3) throw new Error(`${url}: ${e.message}`);
      await new Promise(s => setTimeout(s, 2000 * i));
    }
  }
}
await mkdir('www/data', { recursive: true });
const meta = await ambil(META);
const daftar = [];
let total = 0;
for (let n = 1; n <= 114; n++) {
  const s = await ambil(`${API}/surat/${n}`);
  if (s.ayat.length !== s.jumlahAyat) throw new Error(`Ayat surah ${n} tidak lengkap`);
  const info = { no: n, nama: s.namaLatin, arab: s.nama, arti: s.arti, turun: s.tempatTurun, jumlah: s.jumlahAyat, audio: s.audioFull?.['05'] };
  daftar.push(info);
  total += s.ayat.length;
  const ayat = s.ayat.map(a => {
    if (!a.teksArab || !a.teksIndonesia) throw new Error(`Data kosong di ${n}:${a.nomorAyat}`);
    return [a.teksArab, a.teksIndonesia];
  });
  await writeFile(`www/data/${n}.json`, JSON.stringify({ ...info, ayat }));
  console.log(`${n}/114 ${s.namaLatin}`);
}
if (total !== 6236) throw new Error(`Total ayat ${total}, seharusnya 6236`);
const titik = k => meta[k].references.map(r => [r.surah, r.ayah]);
await writeFile('www/data/daftar.json', JSON.stringify({ surah: daftar, juz: titik('juzs'), halaman: titik('pages') }));
console.log('Selesai: 114 surah, 6236 ayat.');
