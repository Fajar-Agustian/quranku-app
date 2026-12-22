// Sambutan pengguna baru: Si Api menemani keliling aplikasi.
import { api } from './api.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const LANGKAH = [
  ['#/beranda', '', 'Assalamu’alaikum! 👋', 'Aku Si Api. Kecil-kecil begini, aku penjaga semangat ngajimu. Jangan ditiup ya. Keliling sebentar, yuk!'],
  ['#/beranda', '', 'Kamu dipanggil siapa?', 'Biar aku tidak memanggilmu “hei, yang pegang HP”.', 'nama'],
  ['#/beranda', '.utama', 'Sholat berikutnya', 'Kartu hijau ini menunjukkan sholat terdekat. Ketuk untuk melihat jadwal lengkap.'],
  ['#/beranda', '.pintas', 'Tiga jalan pintas', 'Dzikir: ketuk lingkaran untuk menghitung, bisa buat bacaan sendiri. Doa: cari kumpulan doa (buka sekali pakai internet). Murottal: dengarkan Al-Qur’an.'],
  ['#/beranda', '.apikartu', 'Ini rumahku 🔥', 'Baca Al-Qur’an setiap hari supaya aku menyala. Bolos sehari, hitungan beruntun mulai lagi. Aku berubah warna sampai 10.000 hari!'],
  ['#/', '.cari', 'Cari surah', 'Ketik nama surah, nomor, “juz 30”, atau kata dari terjemahan. Chip di bawahnya menyaring Makkiyah, Madaniyah, dan Penanda.'],
  ['#/', '.chips.saring', 'Saat membaca', 'Buka surah, lalu ketuk nomor ayat untuk menandai. Ikon di atas: lompat ayat, gulir otomatis, terjemahan, dan pengaturan (termasuk mode mushaf, geser untuk ganti halaman).'],
  ['#/playlist', '.cover', 'Murottal', 'Pilih qori di kartu geser, ketuk surah untuk memutar. Tombol ⋮ atas: acak, ganti nama dan cover, urutkan, unduh semua.'],
  ['#/hadits', '', 'Hadits', 'Instal kitab sekali, setelah itu bisa dibaca tanpa internet. Satu hadits juga muncul di Beranda tiap hari.'],
  ['#/sholat', '.hero', 'Waktu sholat', 'Pilih kota atau pakai lokasimu di bagian bawah. Cocokkan juga dengan jadwal Kemenag.'],
  ['#/profil', '.avatar', 'Profilmu', 'Ganti foto, banner, dan nama. Di Pengaturan ada ukuran huruf, warna tajwid, mode gelap, pengingat, dan cadangan data.'],
  ['#/beranda', '#tab', 'Trik rahasia ✨', 'Tekan tab bar lalu geser. Lensanya ikut jarimu! Lepas di halaman tujuan.'],
  ['#/beranda', '', 'Lulus! 🎉', 'Kamu resmi kenal semua sudut. Sekarang baca satu ayat saja, biar aku tidak kedinginan.'],
];
export function sambut(paksa) {
  if (document.querySelector('.sambut')) return;
  if (!paksa && ['kenalan', 'akhir', 'hari', 'profil'].some(k => localStorage.getItem(k))) return;
  const latar = el('div', 'sambut'), sorot = el('div', 'sorot'), kartu = el('div', 'bicara');
  latar.append(sorot, kartu); document.body.append(latar);
  const tutup = () => { try { localStorage.setItem('kenalan', '1'); } catch {} latar.remove(); location.hash = '#/beranda'; };
  let i = 0;
  const tampil = () => {
    const [hash, pilih, judul, teks, jenis] = LANGKAH[i];
    if (location.hash !== hash) location.hash = hash;
    sorot.className = 'sorot'; sorot.style.cssText = '';
    const maskot = api([1, '', '#f26a00', '#ffd84d']), tombol = el('div', 'aksi'), isian = el('input', 'cari');
    const lanjut = el('button', 'pil utamab', i === LANGKAH.length - 1 ? 'Mulai mengaji' : i ? 'Lanjut' : 'Ayo!');
    const lewati = el('button', '', i ? '‹ Balik' : 'Lewati');
    lewati.onclick = () => { if (!i) return tutup(); i--; tampil(); };
    lanjut.onclick = () => {
      if (jenis === 'nama' && isian.value.trim()) try {
        const p = JSON.parse(localStorage.getItem('profil')) || {}; p.nama = isian.value.trim(); localStorage.setItem('profil', JSON.stringify(p));
      } catch {}
      ++i < LANGKAH.length ? tampil() : tutup();
    };
    tombol.append(lewati, el('small', null, `${i + 1} / ${LANGKAH.length}`), lanjut);
    kartu.replaceChildren(maskot, el('h2', null, judul), el('p', null, teks));
    if (jenis === 'nama') { isian.placeholder = 'Nama panggilan'; isian.maxLength = 24; kartu.append(isian); }
    kartu.append(tombol);
    const n = i;
    setTimeout(() => {
      const t = n === i && pilih && document.querySelector(pilih);
      if (!t) return;
      if (pilih !== '#tab') t.scrollIntoView({ block: 'start' });
      const r = t.getBoundingClientRect();
      kartu.classList.toggle('atas', r.top + r.height / 2 > innerHeight / 2);
      sorot.className = 'sorot nyala';
      sorot.style.cssText = `top:${r.top - 6}px;left:${r.left - 4}px;width:${r.width + 8}px;height:${r.height + 12}px`;
    }, 450);
    kartu.classList.remove('atas');
  };
  tampil();
}
