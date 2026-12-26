// Pilihan ikon aplikasi. Di APK, ikon diganti lewat plugin Ikon.
const DAFTAR = [['default', 'Default', 'ikon.png'], ['dark', 'Gelap', 'ikon-dark.png']];
export function pilihIkon() {
  const kotak = document.createElement('div'); kotak.className = 'ikonpilih';
  const P = window.Capacitor?.Plugins?.Ikon;
  const tandai = nama => [...kotak.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.ikon === nama));
  for (const [nama, label, src] of DAFTAR) {
    const b = document.createElement('button'), img = document.createElement('img');
    b.type = 'button'; b.dataset.ikon = nama; img.src = src; img.alt = ''; b.append(img, label);
    b.onclick = async () => {
      if (!P) return alert('Ganti ikon hanya berjalan di APK.');
      if (b.getAttribute('aria-pressed') === 'true') return;
      try { await P.pilih({ nama }); tandai(nama); } catch { alert('Ikon gagal diganti.'); }
    };
    kotak.append(b);
  }
  tandai('default');
  P?.baca().then(r => tandai(r.nama)).catch(() => {});
  return kotak;
}
