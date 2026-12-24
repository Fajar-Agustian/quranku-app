// Performa: hemat, seimbang, maksimal, atau otomatis sesuai kemampuan HP.
export const PILIHAN = [['auto', 'Otomatis'], ['hemat', 'Hemat'], ['seimbang', 'Seimbang'], ['maks', 'Maksimal']];
const NAMA = Object.fromEntries(PILIHAN);
let pilihan = 'auto', sekarang = 'seimbang', lambat = false, baterai, sudahUkur = false;

export function nilaiHp({ ram = 4, inti = 4, lemah = false } = {}) {
  if (lemah || ram <= 3 || inti <= 4) return 'hemat';
  return ram >= 8 && inti >= 8 ? 'maks' : 'seimbang';
}
const otomatis = () => {
  const irit = baterai && !baterai.charging && baterai.level <= 0.2;
  const dasar = nilaiHp({ ram: navigator.deviceMemory, inti: navigator.hardwareConcurrency, lemah: irit });
  if (!lambat) return dasar;
  return dasar === 'maks' ? 'seimbang' : 'hemat';
};
function pakai() {
  sekarang = pilihan === 'auto' ? otomatis() : pilihan;
  document.body.dataset.perf = sekarang;
}
// Mode otomatis: kalau layar ternyata tersendat, turunkan satu tingkat.
function ukur() {
  if (sudahUkur) return;
  sudahUkur = true;
  setTimeout(() => {
    const jeda = []; let lalu;
    const langkah = t => {
      if (document.hidden) { sudahUkur = false; return; }
      if (lalu) jeda.push(t - lalu);
      lalu = t;
      if (jeda.length < 90) return requestAnimationFrame(langkah);
      jeda.sort((a, b) => a - b);
      lambat = jeda[45] > 25; pakai(); // di bawah ±40 fps
    };
    requestAnimationFrame(langkah);
  }, 4000);
}
export function performa(p) {
  pilihan = NAMA[p] ? p : 'auto';
  pakai();
  if (pilihan === 'auto') ukur();
}
export const ketPerforma = () => pilihan === 'auto' ? `Otomatis memilih: ${NAMA[sekarang]}` : ({ hemat: 'Animasi dan efek dimatikan, lebih irit baterai.', seimbang: 'Tampilan standar.', maks: 'Semua efek menyala. Baterai lebih boros.' })[sekarang];

navigator.getBattery?.().then(b => { baterai = b; const cek = () => pakai(); b.onlevelchange = b.onchargingchange = cek; cek(); }).catch(() => {});

// Maksimal: riak cahaya di titik sentuh.
document.addEventListener('pointerdown', e => {
  if (sekarang !== 'maks' || !e.target.closest('button') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = document.createElement('i');
  r.className = 'riak'; r.style.left = `${e.clientX}px`; r.style.top = `${e.clientY}px`;
  r.onanimationend = () => r.remove();
  document.body.append(r);
}, true);
