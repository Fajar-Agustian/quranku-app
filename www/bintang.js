// Pemuat khas: bintang delapan (rub el hizb) yang terisi, bukan lingkaran berputar.
export function bintang(persen) {
  const s = document.createElement('span');
  s.className = persen == null ? 'bintang tunggu' : 'bintang';
  s.setAttribute('role', 'progressbar'); s.ariaLabel = 'Mengunduh';
  s.style.setProperty('--p', `${100 - (persen ?? 0)}%`);
  const d = 'M12 1l3.2 3.2h4.6v4.6L23 12l-3.2 3.2v4.6h-4.6L12 23l-3.2-3.2H4.2v-4.6L1 12l3.2-3.2V4.2h4.6z';
  s.innerHTML = `<svg viewBox="0 0 24 24"><path class="isi" d="${d}"/><path class="tepi" pathLength="100" d="${d}"/></svg>`;
  return s;
}
