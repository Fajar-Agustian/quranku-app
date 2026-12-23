// Ambil ukuran status bar & navigasi dari Android (juga setelah halaman dimuat ulang)
const nilai = window.InsetHP && InsetHP.nilai();
if (nilai) nilai.split(',').forEach((v, i) =>
  document.documentElement.style.setProperty('--safe-area-inset-' + ['top', 'bottom', 'left', 'right'][i], v + 'px'));
