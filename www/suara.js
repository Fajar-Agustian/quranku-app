// Hanya satu bacaan yang boleh berbunyi.
const semua = new Map();
export function diam(kecuali) {
  for (const [a, dipotong] of semua) if (a !== kecuali && !a.paused) { dipotong?.(); a.pause(); }
}
export function daftar(a, dipotong) { semua.set(a, dipotong); a.addEventListener('play', () => diam(a)); }
