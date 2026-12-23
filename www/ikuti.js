import { ambil as unduhData } from './jaring.js';
import { daftar as daftarSuara, diam } from './suara.js';
// Sorotan mengikuti murottal: ayat tepat (audio per ayat), kata berupa perkiraan.
const audio = new Audio();
// Qori yang punya waktu per kata di api.quran.com (kode equran -> id rekaman).
const BERWAKTU = { '03': 3, '05': 7 };
// Yasser Al-Dosari: waktu per kata dari github.com/baklarrrr/quran-timings (CC BY 4.0).
const YASSER = 'https://cdn.jsdelivr.net/gh/baklarrrr/quran-timings@main/timings/yasser-dosari/';
const qori = () => { try { return JSON.parse(localStorage.getItem('qori')) || '05'; } catch { return '05'; } };
const geserQori = () => { try { return Number(localStorage.getItem(`geser-${qori()}`)) || 0; } catch { return 0; } };
async function waktuAsli(no) {
  const id = BERWAKTU[qori()]; if (!id && qori() !== '06') return null;
  try {
    const r = await unduhData(id ? `https://api.quran.com/api/v4/chapter_recitations/${id}/${no}?segments=true` : `${YASSER}${no}.json`); if (!r.ok) return null;
    const f = (await r.json()).audio_file;
    return f?.timestamps?.some(t => t.segments?.length) ? f : null;
  } catch { return null; }
}
let henti = () => {};
daftarSuara(audio, () => henti());
addEventListener('hashchange', () => henti());
export function pasangIkuti(no, app) {
  henti();
  const baris = [...app.querySelectorAll('.ayat')];
  const tombol = document.createElement('button'); tombol.className = 'ikutib'; tombol.textContent = 'Ikuti murottal';
  app.append(tombol);
  let daftar, asli, i = -1, kata = [], batas = [], jalan = false;
  // Pecah hanya di spasi, warna tajwid tetap, teks ayat tidak diubah.
  const pecah = p => {
    if (!p.querySelector('.kata')) {
      const hasil = []; let w;
      const baru = () => { w = document.createElement('span'); w.className = 'kata'; };
      baru();
      for (const s of [...p.children]) {
        if (s.classList.contains('akhir')) continue;
        for (const t of s.textContent.split(/( )/)) {
          if (t === ' ') { if (w.textContent) { hasil.push(w, ' '); baru(); } }
          else if (t) { const x = document.createElement('span'); x.className = s.className; x.textContent = t; w.append(x); }
        }
      }
      if (w.textContent) hasil.push(w);
      p.replaceChildren(...hasil, ' ', p.querySelector('.akhir'));
    }
    return [...p.querySelectorAll('.kata')];
  };
  const bersih = () => { baris[i]?.classList.remove('dibaca'); kata.forEach(k => k.classList.remove('sudah')); };
  henti = () => { jalan = false; app.querySelector('.ikutgeser')?.setAttribute('hidden', ''); audio.pause(); bersih(); tombol.textContent = 'Ikuti murottal'; };
  const gagal = () => { henti(); tombol.textContent = navigator.onLine ? 'Gagal memuat audio, ketuk lagi' : 'Tidak ada internet, ketuk lagi'; };
  async function main(n, lanjut) {
    diam(audio); bersih(); i = n; jalan = true;
    tombol.textContent = 'Berhenti';
    baris[i].classList.add('dibaca'); baris[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
    kata = pecah(baris[i].querySelector('.arab'));
    let jumlah = 0;
    // Perkiraan: mad dan tasydid dibaca lebih lama.
    batas = kata.map(k => { const t = k.textContent; return jumlah += t.replace(/\p{M}/gu, '').length + (t.match(/[\u0653\u0670\u06E4]/g)?.length ?? 0) * 2 + (t.match(/\u0651/g)?.length ?? 0); });
    try {
      asli ??= await waktuAsli(no);
      if (!jalan || i !== n) return;
      geser.hidden = !!asli;
      if (asli) {
        const w = asli.timestamps[n]; if (!w) throw 0;
        if (audio.src !== asli.audio_url) audio.src = asli.audio_url;
        if (!lanjut) audio.currentTime = w.timestamp_from / 1000;
        if (audio.paused) await audio.play(); else requestAnimationFrame(gambar);
        return;
      }
      if (!daftar) {
        const r = await unduhData(`https://equran.id/api/v2/surat/${no}`); if (!r.ok) throw 0;
        daftar = (await r.json()).data.ayat;
      }
      if (!jalan || i !== n) return;
      let q; try { q = JSON.parse(localStorage.getItem('qori')); } catch {}
      audio.src = daftar[n].audio[q || '05'];
      await audio.play();
    } catch (e) { if (e?.name !== 'AbortError' && jalan && i === n) gagal(); }
  }
  const gambar = () => {
    if (!jalan || audio.paused) return;
    if (asli) {
      const w = asli.timestamps[i], ms = audio.currentTime * 1000;
      if (ms >= w.timestamp_to) return i + 1 < baris.length ? main(i + 1, true) : henti();
      // Tanda waqaf yang berdiri sendiri tidak dihitung sebagai kata.
      const nyata = kata.filter(k => /\p{L}/u.test(k.textContent)), seg = (w.segments ?? []).filter(s => s.length > 2);
      const jumlah = Math.max(1, ...seg.map(s => s[0]));
      const kini = seg.filter(s => ms >= s.at(-2)).reduce((a, s) => Math.max(a, s[0]), 0);
      const sampai = Math.round(kini / jumlah * nyata.length);
      nyata.forEach((k, n) => k.classList.toggle('sudah', n < sampai));
      return requestAnimationFrame(gambar);
    }
    const posisi = Math.max(audio.currentTime + geserQori() - .25, 0) / Math.max((audio.duration || Infinity) - .6, .1) * batas.at(-1);
    kata.forEach((k, n) => k.classList.toggle('sudah', posisi >= (batas[n - 1] ?? 0) && audio.currentTime > 0));
    requestAnimationFrame(gambar);
  };
  const geser = document.createElement('div'); geser.className = 'ikutgeser'; geser.hidden = true;
  for (const [teks, d] of [['Sorotan kelamaan', .4], ['Sorotan kecepatan', -.4]]) {
    const b = document.createElement('button'); b.textContent = teks;
    b.onclick = () => { try { localStorage.setItem(`geser-${qori()}`, geserQori() + d); } catch {} };
    geser.append(b);
  }
  app.append(geser);
  audio.onplaying = () => requestAnimationFrame(gambar);
  audio.onended = () => !asli && i + 1 < baris.length ? main(i + 1) : henti();
  tombol.onclick = () => {
    if (jalan) return henti();
    const tengah = baris.findIndex(b => b.getBoundingClientRect().bottom > innerHeight * .3);
    main(Math.max(tengah, 0));
  };
  baris.forEach((b, n) => b.querySelector('.arab').onclick = () => jalan && main(n));
}
