// Kirim data dan warna tema ke widget Android.
import { data, tingkat } from './api.js';
import { waktuSholat, sebut } from './sholat.js';
import { warna } from './warna.js';
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let daftar, tunda;
async function kirim() {
  if (!window.WidgetHP) return;
  daftar ??= await fetch('data/daftar.json').then(r => r.json()).catch(() => undefined);
  const s = data(), t = tingkat(s.kini), l = baca('lokasi', { nama: 'Jakarta', lat: -6.2, lng: 106.82 }), a = baca('akhir');
  const css = getComputedStyle(document.body), c = n => css.getPropertyValue(n).trim().replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3');
  const hex = n => (/^#[0-9a-f]{6}$/i.test(c(n)) ? c(n) : undefined);
  const hariKe = i => { const d = new Date(); d.setDate(d.getDate() + i); return d; };
  const kunci = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const sholat = [];
  for (let i = 0; i < 30; i++) for (const [n, w] of waktuSholat(hariKe(i), l.lat, l.lng)) sholat.push([sebut(n, w), w.getTime()]);
  const nama = a && daftar?.surah[a[0] - 1]?.nama, semua = new Set(baca('hari', []));
  let aksen = hex('--aksen') || warna();
  WidgetHP.simpan(JSON.stringify({
    bg: hex('--bg'), teks: hex('--teks'), redup: hex('--redup'), kartu: hex('--kartu'), aksen,
    kota: l.nama || '', sholat, streak: s.kini, akhirHari: s.kini ? kunci(hariKe(s.sudah ? 0 : -1)) : '',
    tingkat: `Tingkat ${t[1]}`, api: t[2], api2: t[3], pekan: [-6, -5, -4, -3, -2, -1, 0].map(i => kunci(hariKe(i))).filter(k => semua.has(k)),
    surah: nama || undefined, ayat: nama ? `Ayat ${a[1]}` : '', rute: nama ? `${a[0]}/${a[1]}` : 'beranda'
  }));
}
const nanti = () => { clearTimeout(tunda); tunda = setTimeout(kirim, 400); };
new MutationObserver(nanti).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
for (const e of ['hashchange', 'pagehide', 'click']) addEventListener(e, nanti);
document.addEventListener('visibilitychange', kirim);
const rute = window.WidgetHP?.rute();
if (rute) location.hash = `#/${rute}`;
nanti();
