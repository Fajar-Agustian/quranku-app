import { ambil as unduhData } from './jaring.js';
// Arti per kata dari api.quran.com. Disimpan di cache HP setelah dibuka sekali.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
async function ambil(url) {
  const c = await window.caches?.open('perkata'), ada = await c?.match(url);
  if (ada) return ada.json();
  const r = await unduhData(url); if (!r.ok) throw new Error(r.status);
  c?.put(url, r.clone()); return r.json();
}
export async function perKata(no, app) {
  const pertama = app.querySelector('.ayat'); if (!pertama) return;
  const info = el('p', 'sub', 'Memuat arti per kata…'); pertama.before(info);
  try {
    for (let hal = 1; hal && info.isConnected;) {
      const j = await ambil(`https://api.quran.com/api/v4/verses/by_chapter/${no}?language=id&words=true&word_fields=text_uthmani&per_page=50&page=${hal}`);
      if (!info.isConnected) return;
      for (const v of j.verses) {
        const baris = document.getElementById(`a${v.verse_number}`); if (!baris) continue;
        const kotak = el('div', 'kataan'); kotak.dir = 'rtl';
        for (const w of v.words.filter(w => w.char_type_name === 'word')) {
          const b = el('button'), a = el('span', 'arabk', w.text_uthmani ?? w.text); a.lang = 'ar';
          const arti = el('small', null, w.translation?.text ?? ''); arti.dir = 'ltr'; b.append(a, arti);
          if (w.audio_url) b.onclick = () => new Audio(`https://audio.qurancdn.com/${w.audio_url}`).play().catch(() => {});
          kotak.append(b);
        }
        baris.append(kotak);
      }
      hal = j.pagination?.next_page;
    }
    info.remove();
  } catch { info.textContent = 'Arti per kata belum bisa dimuat. Cek internet lalu coba lagi.'; }
}
