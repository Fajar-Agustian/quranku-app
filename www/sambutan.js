// Sambutan: ditemani OC, ramah dan tanpa menghakimi.
import { pilihanBahasa } from './bahasa.js';
import { oc } from './oc.js';
import { PALET, warna, pilihWarna } from './warna.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const IKON = {
  buku: 'M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14',
  nada: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  tanda: 'M6 3h12v18l-6-4-6 4z', jam: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2',
  hati: 'M12 20S3 15 3 8.5A4.5 4.5 0 0 1 12 6a4.500 4.500 0 0 1 9 2.500C21 15 12 20 12 20z',
  api: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 3 2 3s3-3 2-8z', kotak: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h16v7H4z'
};
const FITUR = {
  3: ['Teman membaca', [['buku', 'Al-Qur’an & mushaf', 'Terjemah, tajwid, cari surah dan juz'], ['nada', 'Murottal offline', 'Unduh surah, atur playlist dan sampulnya'], ['tanda', 'Hadits offline', 'Pilih kitab, pasang, baca kapan saja']]],
  4: ['Teman ibadah', [['jam', 'Waktu sholat', 'Jadwal dan pengingat harian'], ['hati', 'Dzikir & doa', 'Hitung dzikir dan simpan doamu'], ['api', 'Streak', 'Baca tiap hari, apimu naik tingkat'], ['kotak', 'Widget layar utama', 'Sholat, streak, dan lanjut baca']]]
};
function daftarFitur([judul, baris]) {
  const d = el('div', 'fitur'); d.append(el('h1', null, judul));
  for (const [ikon, nama, ket] of baris) {
    const r = el('div', 'fbaris'), i = el('span', 'fikon'), t = el('div');
    i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[ikon]}"/></svg>`;
    t.append(el('b', null, nama), el('small', null, ket)); r.append(i, t); d.append(r);
  }
  return d;
}
export function sambut(paksa) {
  if (document.querySelector('.sambut')) return;
  if (!paksa && ['kenalan', 'akhir', 'hari', 'profil'].some(k => localStorage.getItem(k))) return;
  const layar = el('div', 'sambut'), profil = baca('profil', {}), pilih = new Set(baca('niat', {}).fokus);
  let i = 0;
  const tutup = () => { simpan('kenalan', 1); layar.remove(); location.hash = '#/beranda'; };
  const tampil = () => {
    const nama = profil.nama ? `, ${profil.nama}` : '';
    const [kata, opsi] = [
      ['Assalamu’alaikum. Senang kamu mampir. Tidak perlu jadi sempurna untuk mulai, cukup datang apa adanya.'],
      ['Boleh aku tahu, kamu ingin dipanggil siapa?'],
      [`Kalau boleh jujur pada diri sendiri${nama}, apa yang sedang ingin kamu perbaiki?`, ['Sholat tepat waktu', 'Lebih dekat dengan Al-Qur’an', 'Memperbanyak dzikir', 'Menjaga lisan', 'Menenangkan hati']],
      [''], [''],
      ['Pilih warna yang paling kamu suka. Aplikasi dan widget ikut berubah.'],
      ['Pelan-pelan saja. Sedikit tapi rutin itu berarti. Yang penting besok datang lagi.'],
      [`Bismillah${nama}. Kalau hari ini terasa berat, tidak apa-apa. Aku temani kamu mulai lagi.`],
    ][i];
    const atas = el('header'), balik = el('button', null, '←'), bar = el('progress'), isi = el('div', 'sisi'), lanjut = el('button', 'lanjutkan', i === 7 ? 'Mulai bersama' : 'Lanjut');
    balik.ariaLabel = 'Kembali'; balik.style.visibility = i ? '' : 'hidden'; balik.onclick = () => { i--; tampil(); };
    bar.max = 8; bar.value = i + 1;
    const lewati = el('button', 'lewati', 'Lewati'); lewati.onclick = tutup; atas.append(balik, bar, lewati);
    if (FITUR[i]) isi.append(daftarFitur(FITUR[i]));
    else isi.append(el('p', 'balon', kata), oc('besar', false, ['lambai', '', 'bicara', '', '', 'bicara', 'bicara', 'doa'][i]));
    if (i === 0) isi.append(pilihanBahasa());
    if (i === 5) {
      const rak = el('div', 'fwarna');
      for (const [n, w] of PALET) {
        const b = el('button'); b.style.background = w; b.ariaLabel = n; b.setAttribute('aria-pressed', w === warna());
        b.onclick = () => { pilihWarna(w); for (const x of rak.children) x.setAttribute('aria-pressed', x === b); };
        rak.append(b);
      }
      isi.append(rak);
    }
    let isian;
    if (i === 1) { isian = el('input', 'cari'); isian.placeholder = 'Nama panggilan (opsional)'; isian.maxLength = 24; isian.value = profil.nama ?? ''; isi.append(isian); }
    if (opsi) { isi.classList.add('pilih'); for (const o of opsi) { const b = el('button', 'opsi1', o); b.setAttribute('aria-pressed', pilih.has(o)); b.onclick = () => { pilih.has(o) ? pilih.delete(o) : pilih.add(o); b.setAttribute('aria-pressed', pilih.has(o)); }; isi.append(b); } }
    lanjut.onclick = () => {
      if (isian) { profil.nama = isian.value.trim(); simpan('profil', profil); }
      if (opsi) simpan('niat', { fokus: [...pilih] });
      ++i < 8 ? tampil() : tutup();
    };
    layar.replaceChildren(atas, isi, lanjut);
  };
  document.body.append(layar); tampil();
}
