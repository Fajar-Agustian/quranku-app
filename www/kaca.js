// Tombol gaya kaca (bisa diatur) dan penanda halaman untuk animasi.
const AWAL = { on: false, t: 45, b: 12, k: 40 };
const baca = () => { try { return { ...AWAL, ...JSON.parse(localStorage.getItem('kaca')) }; } catch { return { ...AWAL }; } };
const app = document.getElementById('app'), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
// Semua tombol yang punya warna isi otomatis jadi kaca, warnanya tetap dipertahankan.
const SASARAN = 'button, #tab, .pintas button > :first-child';
const LEWATI = '.kaca-lewati, .fwarna button, [style*="background"]';
const pengamat = new MutationObserver(() => nanti());
const amati = () => pengamat.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'hidden'] });
let antre;
function sapu() {
  antre = 0; const s = baca(); pengamat.disconnect();
  document.body.classList.add('kc-ukur');
  const semua = [...document.querySelectorAll(SASARAN)].filter(e => !e.matches(LEWATI));
  for (const e of semua) e.classList.remove('kc', 'kc-terang');
  document.body.classList.toggle('kaca', s.on);
  if (s.on) {
    const hasil = semua.map(e => { const c = getComputedStyle(e); return [e, c.backgroundImage.includes('gradient') && e.matches('button') && /^rgba\(0, 0, 0, 0\)$|^transparent$/.test(c.backgroundColor) ? 'var(--aksen)' : c.backgroundColor, c.color]; });
    for (const [e, latar, teks] of hasil) {
      if (latar === 'transparent' || /, ?0\)$|\/ ?0\)$/.test(latar)) continue;
      e.style.setProperty('--kcw', latar); e.classList.add('kc');
      const rgb = teks.match(/[\d.]+/g);
      if (s.t > 45 && rgb && +rgb[0] + +rgb[1] + +rgb[2] > 690) e.classList.add('kc-terang');
    }
  }
  void document.body.offsetWidth; document.body.classList.remove('kc-ukur'); amati();
}
const nanti = () => { antre ||= requestAnimationFrame(sapu); };
function terapkan() {
  const s = baca(), v = document.documentElement.style;
  v.setProperty('--kaca-isi', `${100 - s.t}%`); v.setProperty('--kaca-buram', `${s.b}px`);
  v.setProperty('--kaca-tepi', `${.4 + s.k / 40}px`); v.setProperty('--kaca-kilau', .12 + s.k / 180); v.setProperty('--kaca-dalam', `${1 + s.k / 10}px`);
  nanti();
}
export function panelKaca() {
  let s = baca();
  const kotak = el('div', 'kc-panel'), contoh = el('div', 'kc-contoh'), pilihan = el('div', 'kc-pilihan'), geser = el('div');
  contoh.append(el('button', 'pil', 'Contoh tombol'), el('button', 'pil', '▶'));
  const simpan = () => { try { localStorage.setItem('kaca', JSON.stringify(s)); } catch {} terapkan(); tandai(); };
  const GAYA = [['Default', { on: false }], ['Jernih', { on: true, t: 75, b: 2, k: 70 }], ['Buram', { on: true, t: 45, b: 20, k: 25 }], ['Frosted', { on: true, t: 60, b: 30, k: 55 }]];
  const tandai = () => GAYA.forEach(([, g], i) => pilihan.children[i].classList.toggle('aktif', g.on ? s.on && g.t === s.t && g.b === s.b && g.k === s.k : !s.on));
  for (const [n, g] of GAYA) pilihan.append(Object.assign(el('button', 'kaca-lewati', n), { onclick: () => { s = { ...s, ...g }; simpan(); isiGeser(); } }));
  const isiGeser = () => geser.replaceChildren(...[['t', 'Transparansi', 90], ['b', 'Keburaman', 30], ['k', 'Ketebalan kaca', 100]].map(([k, n, max]) => {
    const l = el('label', 'kc-geser', n), i = el('input'); i.type = 'range'; i.min = 0; i.max = max; i.value = s[k];
    i.oninput = () => { s[k] = +i.value; s.on = true; simpan(); }; l.append(i); return l;
  }));
  kotak.append(pilihan, contoh, geser); isiGeser(); tandai(); return kotak;
}
const tanda = () => { const h = location.hash.split('/')[1] || 'quran'; app.dataset.hal = /^\d+$/.test(h) ? 'surah' : h; };
addEventListener('hashchange', () => { tanda(); nanti(); });
tanda(); amati(); terapkan();
