# Menyalakan "Belajar Bareng" (Supabase)

1. Buka supabase.com, buat akun, lalu **New project** (paket Free cukup untuk mulai).
2. Salin **Project URL** (bentuknya `https://xxxx.supabase.co`).
3. Di pengaturan proyek, bagian **API Keys**, salin **Publishable key** (atau `anon`).
   JANGAN pakai `secret` atau `service_role`.
4. Tempel keduanya di `www/konfig-bareng.js`.
5. Di **Realtime > Settings**, pastikan "Allow public access to channels" menyala (bawaannya menyala).
6. Buat APK seperti biasa. Coba dengan dua HP: satu "Buat ruang", satu "Gabung".

Tidak perlu membuat tabel atau menjalankan SQL.

## Hal yang perlu diketahui
- Obrolan tidak disimpan: pesan hanya terlihat oleh yang sedang online. Tidak ada moderator; pengguna bisa
  menyembunyikan pengirim, dan tuan rumah bisa mengeluarkan orang dari ruang. Nama dan id pesan bisa dipalsukan.
- Panggilan suara (maks. 6 orang, hanya ruang tertutup) langsung antar HP, jadi alamat IP terlihat oleh
  peserta. Di sebagian jaringan seluler panggilan gagal tersambung; itu butuh server TURN (berbayar).
- Daftar "Ruang aktif" hanya berisi ruang yang tuan rumahnya memilih tampil.
- Paket Free: 200 sambungan bersamaan, 2 juta pesan per bulan, proyek dijeda bila 1 minggu tidak dipakai
  (buka dashboard untuk menyalakan lagi).
- Ruang dilindungi kode saja. Orang yang tahu kode bisa masuk. Kunci publik ada di dalam APK,
  jadi orang iseng bisa memakai kuota proyekmu. Untuk disebarkan luas, tambahkan login dan kanal privat.
