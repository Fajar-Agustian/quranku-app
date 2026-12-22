// Panduan tajwid: warna, penjelasan, sakelar per hukum, contoh diambil dari data mushaf aplikasi.
import { tajwid } from './tajwid.js';
const app = document.getElementById('app');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const HUKUM = [
  ['ghunnah', 'Ghunnah', 'Nun atau mim bertasydid. Didengungkan sekitar 2 harakat.'],
  ['bighunnah', 'Idgham Bighunnah', 'Nun mati atau tanwin bertemu ي ن م و di kata berbeda. Dileburkan ke huruf sesudahnya sambil berdengung. Jika masih satu kata, dibaca jelas (izhar).'],
  ['bila', 'Idgham Bilaghunnah', 'Nun mati atau tanwin bertemu ل atau ر. Dileburkan tanpa dengung.'],
  ['mimi', 'Idgham Mimi', 'Mim mati bertemu mim. Dileburkan dan didengungkan sekitar 2 harakat.'],
  ['iqlab', 'Iqlab', 'Nun mati atau tanwin bertemu ب. Bunyinya berubah menjadi mim, didengungkan.'],
  ['ikhfa', 'Ikhfa', 'Nun mati atau tanwin bertemu salah satu dari 15 huruf: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك. Dibaca samar dengan dengung.'],
  ['syafawi', 'Ikhfa Syafawi', 'Mim mati bertemu ب. Dibaca samar di bibir dengan dengung.'],
  ['qalqalah', 'Qalqalah', 'Huruf ق ط ب ج د dalam keadaan mati dipantulkan. Saat berhenti (waqaf) pantulannya lebih kuat (kubra); warna di aplikasi hanya menandai yang bertanda sukun.'],
];
const mati = () => { try { return JSON.parse(localStorage.getItem('tajwidMati')) || []; } catch { return []; } };
export const terapkanTajwid = () => { const m = mati(); for (const [k] of HUKUM) document.body.classList.toggle(`tanpa-${k}`, m.includes(k)); };
export async function halamanPanduan(muat) {
  const h = el('header', 'judulh'), t = el('div'), balik = el('button', 'bulatan', '←');
  balik.ariaLabel = 'Kembali'; balik.onclick = () => history.back(); t.append(el('h1', null, 'Panduan Tajwid'), el('small', null, 'Pelajari warna bacaan')); h.append(balik, t);
  app.replaceChildren(h);
  const tempat = {};
  for (const [k, nama, ket] of HUKUM) {
    const kartu = el('article', 'tj'), atas = el('label', `tjatas t-${k}`, nama), s = el('input', 'saklar'), contoh = el('div', 'tjcontoh');
    s.type = 'checkbox'; s.checked = !mati().includes(k);
    s.onchange = () => { const m = new Set(mati()); s.checked ? m.delete(k) : m.add(k); try { localStorage.setItem('tajwidMati', JSON.stringify([...m])); } catch {} terapkanTajwid(); };
    atas.append(s); kartu.append(atas, el('p', null, ket), contoh); app.append(kartu); tempat[k] = contoh;
  }
  const cari = {};
  for (const no of [1, ...Array.from({ length: 37 }, (_, i) => 114 - i), 2]) {
    if (!app.contains(h) || Object.keys(cari).length === HUKUM.length) break;
    let d; try { d = await muat(no); } catch { continue; }
    d.ayat.forEach(([arab], i) => {
      if (arab.length > 90) return;
      const bagian = tajwid(arab);
      for (const b of bagian) if (tempat[b.k] && !cari[b.k]) {
        cari[b.k] = true;
        const p = el('p', 'arab'); p.lang = 'ar'; for (const x of bagian) p.append(el('span', x.k, x.t));
        const putar = el('button', 'bulatan', '▶'); putar.ariaLabel = 'Dengarkan contoh';
        const id = String(no).padStart(3, '0') + String(i + 1).padStart(3, '0');
        putar.onclick = () => new Audio(`https://everyayah.com/data/Alafasy_128kbps/${id}.mp3`).play().catch(() => alert('Audio perlu internet.'));
        tempat[b.k].append(putar, p, el('small', null, `${d.nama ?? 'Surah ' + no} : ${i + 1}`));
      }
    });
  }
}
