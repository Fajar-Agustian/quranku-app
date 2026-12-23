// Warna tampilan: satu warna pilihan menurunkan semua warna aksen.
export const PALET = [['Hijau', '#1FA855'], ['Toska', '#0B7A75'], ['Biru', '#1D63C9'], ['Nila', '#4B4FC4'], ['Ungu', '#7E3FB5'], ['Raspberry', '#BE285F'], ['Merah', '#C62F35'], ['Jingga', '#C2560C'], ['Emas', '#9A7100'], ['Grafit', '#4A4F57']];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const campur = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v * t + rgb(b)[i] * (1 - t)).toString(16).padStart(2, '0')).join('');
export const warna = () => { try { const w = localStorage.getItem('warna'); return /^#[0-9a-f]{6}$/i.test(w) ? w.toUpperCase() : PALET[0][1]; } catch { return PALET[0][1]; } };
export function terapkan() {
  const s = document.body.style, w = warna(), nama = ['--aksen', '--chip', '--hijau', '--hijautua'];
  const gelap = document.body.classList.contains('gelap');
  if (w === PALET[0][1] && !gelap) return nama.forEach(n => s.removeProperty(n));
  // Teks putih harus tetap terbaca, jadi warna yang terlalu muda digelapkan.
  let a = w;
  while (rgb(a).reduce((t, v, i) => t + v * [.299, .587, .114][i], 0) > 150) a = campur(a, '#000000', .9);
  const lembut = gelap ? campur(a, '#101112', .3) : campur(a, '#ffffff', .17);
  [a, lembut, lembut, gelap ? campur(a, '#ffffff', .4) : campur(a, '#000000', .65)].forEach((v, i) => s.setProperty(nama[i], v));
}
export function pilihWarna(w) { try { localStorage.setItem('warna', w); } catch {} terapkan(); }
new MutationObserver(terapkan).observe(document.body, { attributes: true, attributeFilter: ['class'] });
terapkan();
