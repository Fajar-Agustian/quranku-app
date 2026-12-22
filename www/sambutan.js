// Sambutan: ditemani OC, ramah dan tanpa menghakimi.
import { oc } from './oc.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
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
      ['Pelan-pelan saja. Sedikit tapi rutin itu berarti. Yang penting besok datang lagi.'],
      [`Bismillah${nama}. Kalau hari ini terasa berat, tidak apa-apa. Aku temani kamu mulai lagi.`],
    ][i];
    const atas = el('header'), balik = el('button', null, '←'), bar = el('progress'), isi = el('div', 'sisi'), lanjut = el('button', 'lanjutkan', i === 4 ? 'Mulai bersama' : 'Lanjut');
    balik.ariaLabel = 'Kembali'; balik.style.visibility = i ? '' : 'hidden'; balik.onclick = () => { i--; tampil(); };
    bar.max = 5; bar.value = i + 1;
    const lewati = el('button', 'lewati', 'Lewati'); lewati.onclick = tutup; atas.append(balik, bar, lewati);
    isi.append(el('p', 'balon', kata), oc('besar', false, ['lambai', '', 'bicara', 'bicara', 'doa'][i]));
    let isian;
    if (i === 1) { isian = el('input', 'cari'); isian.placeholder = 'Nama panggilan (boleh dikosongkan)'; isian.maxLength = 24; isian.value = profil.nama ?? ''; isi.append(isian); }
    if (opsi) { isi.classList.add('pilih'); for (const o of opsi) { const b = el('button', 'opsi1', o); b.setAttribute('aria-pressed', pilih.has(o)); b.onclick = () => { pilih.has(o) ? pilih.delete(o) : pilih.add(o); b.setAttribute('aria-pressed', pilih.has(o)); }; isi.append(b); } }
    lanjut.onclick = () => {
      if (isian) { profil.nama = isian.value.trim(); simpan('profil', profil); }
      if (opsi) simpan('niat', { fokus: [...pilih] });
      ++i < 5 ? tampil() : tutup();
    };
    layar.replaceChildren(atas, isi, lanjut);
  };
  document.body.append(layar); tampil();
}
