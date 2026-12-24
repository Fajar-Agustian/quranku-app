# Aturan untuk AI (proyek Quranku)
Jawab dalam bahasa Indonesia yang sederhana; pengguna bukan programmer berpengalaman.

## Proyek
Aplikasi Al-Qur'an Android, offline. HTML/CSS/JS tanpa framework di `www/`, dibungkus Capacitor 8.
Acuan tampilan: `acuan/target.png`. Daftar fitur: `FITUR.md`.

## Larangan keras
- Jangan mengetik, mengubah, melengkapi, atau "memperbaiki" teks ayat dan terjemahan. Semua berasal dari `npm run data`.
- Jangan mengedit `www/data/` dengan tangan.
- Jangan menambah server, login, iklan, atau pelacak. Pengecualian atas permintaan pemilik: "Belajar Bareng" memakai Supabase Realtime (kunci publik saja, tanpa tabel).

## Cara kerja
1. Baca skill yang sesuai di `.opencode/skills/`.
2. Kerjakan satu perubahan kecil, lalu `npm test`.
3. Cek di browser (`npm run web`, lebar 393 px) dan bandingkan dengan acuan.
4. Laporkan apa yang sudah dicek dan yang belum. Jangan mengaku berhasil tanpa menjalankan.
