// Terjemahan tampilan: hanya teks yang cocok persis. Ayat dan hadits tidak disentuh.
const EN = Object.fromEntries(`Beranda=Home|Profil=Profile|Sholat=Prayer|Hadits=Hadith|Pengaturan=Settings|Kembali=Back|‹ Kembali=‹ Back|Lanjut=Next|Lewati=Skip|Mulai bersama=Start together|Tutup=Close|Batal=Cancel|Buka=Open|Lihat=View|Hapus=Delete|Instal=Install|Semua=All|Atur=Set up|Periksa=Check|Ekspor=Export|Impor=Import|Putar=Play|Jeda=Pause|Unduh=Download|Mengunduh…=Downloading…|Memuat…=Loading…
Assalamu’alaikum. Senang kamu mampir. Tidak perlu jadi sempurna untuk mulai, cukup datang apa adanya.=Assalamu’alaikum. Glad you stopped by. You don’t need to be perfect to begin, just come as you are.
Boleh aku tahu, kamu ingin dipanggil siapa?=What would you like to be called?|Nama panggilan (opsional)=Nickname (optional)
Sholat tepat waktu=Pray on time|Lebih dekat dengan Al-Qur’an=Get closer to the Qur’an|Memperbanyak dzikir=More dhikr|Menjaga lisan=Guard my speech|Menenangkan hati=Calm my heart
Pilih warna yang paling kamu suka. Aplikasi dan widget ikut berubah.=Pick your favourite colour. The app and widgets follow it.
Pelan-pelan saja. Sedikit tapi rutin itu berarti. Yang penting besok datang lagi.=Take it slowly. Small but regular counts. Just come back tomorrow.
Teman membaca=Reading companion|Teman ibadah=Worship companion|Al-Qur’an & mushaf=Qur’an & mushaf|Terjemah, tajwid, cari surah dan juz=Translation, tajweed, surah and juz search|Murottal offline=Offline recitation|Unduh surah, atur playlist dan sampulnya=Download surahs, manage playlists|Hadits offline=Offline hadith|Pilih kitab, pasang, baca kapan saja=Pick a book, install, read anytime|Waktu sholat=Prayer times|Jadwal dan pengingat harian=Daily schedule and reminders|Dzikir & doa=Dhikr & dua|Hitung dzikir dan simpan doamu=Count dhikr and save your duas|Baca tiap hari, apimu naik tingkat=Read daily and level up your flame|Widget layar utama=Home screen widgets|Sholat, streak, dan lanjut baca=Prayer, streak and continue reading
Cari surah, arti, atau juz=Search surah, meaning or juz|Penanda=Bookmarks|Daftar Isi=Contents|Cari=Search|Cari kitab=Search books|Cari isi atau nomor=Search text or number|Terpasang=Installed|Baca online=Read online|Instal kitab agar bisa dibaca offline=Install a book to read offline|Memuat kitab…=Loading book…
Derajat=Grade|Kitab=Book|☆ Tandai=☆ Bookmark|★ Ditandai=★ Bookmarked|Bagikan=Share|Bagikan lewat=Share as|Teks=Text|Gambar=Image|‹ Sebelum=‹ Previous|Lanjut ›=Next ›|Sembunyikan teks Arab=Hide Arabic text|Tampilkan teks Arab=Show Arabic text|Sembunyikan terjemah=Hide translation|Tampilkan terjemah=Show translation|Teks Arab hadits ini tidak tersedia di sumber data.=Arabic text for this hadith is not available in the data source.
Tampilan=Display|Mode baca=Reading mode|Per ayat + terjemah=Verse + translation|Ukuran huruf=Font size|Getar saat tombol ditekan=Vibrate on tap|Warna tajwid=Tajweed colours|Terjemahan=Translation|Arti per kata=Word by word|Mode gelap=Dark mode|Pilih qori=Choose reciter|Pengingat=Reminders|Notifikasi waktu sholat=Prayer time alerts|Aksesibilitas=Accessibility|Ibadah=Worship|Panduan tajwid=Tajweed guide|Kunci aplikasi saat waktu sholat=Lock apps at prayer time|Warna tampilan=Theme colour|Pembaruan=Updates|Info update=What’s new|Cari versi baru=Check for updates|Beri tahu saat ada pembaruan=Notify me about updates|Bantuan=Help|Kenalan dengan fitur=Feature tour|Putar ulang=Replay|Data saya=My data|Simpan / bagikan cadangan=Save / share backup|Pulihkan dari file=Restore from file
Cadangkan data=Back up data|Simpan / bagikan file=Save / share file|Simpan ke folder Documents=Save to Documents folder|Salin teks (tanpa foto)=Copy text (no photos)|Pulihkan data=Restore data|Pilih file cadangan=Choose backup file|Pulihkan dari teks=Restore from text|Waktu Sholat=Prayer Times|Sholat berikutnya=Next prayer|Pakai lokasi saya=Use my location|Pilih kota=Choose city|Hadits hari ini=Hadith of the day|Bahasa=Language`
  .split(/[|\n]/).map(x => x.trim().split('=')));
let bahasa = 'id';
try { bahasa = JSON.parse(localStorage.getItem('bahasa')) || 'id'; } catch {}
export function pilihanBahasa() {
  const d = document.createElement('div'); d.className = 'pilih-bahasa'; d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0';
  for (const [kode, nama] of [['id', 'Indonesia'], ['en', 'English'], ['', 'العربية (segera)']]) {
    const b = document.createElement('button'); b.className = 'pil'; b.textContent = (kode === bahasa ? '✓ ' : '') + nama; b.disabled = !kode;
    b.onclick = () => { if (kode === bahasa) return; try { localStorage.setItem('bahasa', JSON.stringify(kode)); } catch { return; } location.reload(); };
    d.append(b);
  }
  return d;
}
const ubah = (s = '') => { const k = s.trim(); return Object.hasOwn(EN, k) ? s.replace(k, () => EN[k]) : s; };
function atribut(n) {
  if (!n?.getAttribute) return;
  for (const a of ['placeholder', 'aria-label', 'title']) { const v = n.getAttribute(a); if (v && ubah(v) !== v) n.setAttribute(a, ubah(v)); }
}
function terjemah(n) {
  if (n.nodeType === 3) { if (!n.parentElement?.closest('.arab,.harti,textarea,.pilih-bahasa')) { const t = ubah(n.data); if (t !== n.data) n.data = t; } return; }
  if (n.nodeType !== 1) return;
  atribut(n);
  n.childNodes.forEach(terjemah);
}
if (bahasa === 'en') {
  document.documentElement.lang = 'en'; terjemah(document.body);
  new MutationObserver(l => { for (const m of l) m.type === 'childList' ? m.addedNodes.forEach(terjemah) : m.type === 'attributes' ? atribut(m.target) : terjemah(m.target); })
    .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'aria-label', 'title'] });
}
