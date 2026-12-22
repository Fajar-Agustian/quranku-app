// Jalankan SEKALI: npm run hadits. Sumber: fawazahmed0/hadith-api (cek terjemahannya sebelum disebarkan).
import { writeFile, mkdir } from 'node:fs/promises';
const URL_ = n => `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${n}.min.json`;
const ambil = async n => { const r = await fetch(URL_(n)); if (!r.ok) throw new Error(`${n}: HTTP ${r.status}`); return (await r.json()).hadiths; };
const [arab, indo] = await Promise.all([ambil('ara-bukhari'), ambil('ind-bukhari')]);
const peta = new Map(arab.map(h => [h.hadithnumber, h.text]));
const semua = indo.filter(h => h.text && peta.get(h.hadithnumber)).map(h => [h.hadithnumber, peta.get(h.hadithnumber), h.text]);
if (semua.length < 6000) throw new Error(`Data tidak lengkap: ${semua.length}`);
await mkdir('www/data/hadits', { recursive: true });
const halaman = Math.ceil(semua.length / 50);
for (let i = 0; i < halaman; i++) await writeFile(`www/data/hadits/${i + 1}.json`, JSON.stringify(semua.slice(i * 50, i * 50 + 50)));
await writeFile('www/data/hadits/index.json', JSON.stringify({ halaman, jumlah: semua.length }));
console.log(`Selesai: ${semua.length} hadits, ${indo.length - semua.length} dilewati karena kosong.`);
