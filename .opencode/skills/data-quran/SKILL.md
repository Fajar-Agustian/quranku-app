---
name: data-quran
description: Ambil dan periksa data ayat, terjemahan, juz, dan halaman. Pakai saat menyentuh scripts/ambil-data.mjs atau www/data.
---
- Sumber: equran.id API v2 (teks dan terjemahan), api.alquran.cloud/v1/meta (batas juz dan halaman).
- Jalankan `npm run data`. Skrip harus melaporkan 114 surah dan 6236 ayat.
- Format `www/data/N.json`: info surah + `ayat: [[arab, arti], ...]`.
- Jika bentuk respons API berubah, ubah skripnya, bukan datanya. Validasi jangan dihapus.
- Cek acak minimal 10 ayat terhadap quran.kemenag.go.id.
- Periksa apakah basmalah (ayat 1:1) dan awal surah tidak tampil dobel.
- Nomor halaman memakai mushaf 604 halaman; cocokkan beberapa surah dengan acuan.
