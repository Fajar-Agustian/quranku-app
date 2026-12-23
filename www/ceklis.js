// Daftar centang sholat wajib + mode sunnah, dengan sakelar adzan per waktu.
import { sebut, waktuSholat } from './sholat.js';
import { sinkron } from './kunci.js';
import { jadwalkan } from './v3.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const tanggal = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
export function centang(nama, ya, d = new Date()) {
  const c = baca('ceklis', {}), s = new Set(c[tanggal(d)]);
  ya ? s.add(nama) : s.delete(nama); c[tanggal(d)] = [...s]; simpan('ceklis', c);
}
let geser = 0;
export function ceklis(lok) {
  const kartu = el('section', 'ceklis');
  const gambar = () => {
    const hari = new Date(Date.now() + geser * 864e5), w = Object.fromEntries(waktuSholat(hari, lok.lat, lok.lng));
    const tersimpan = baca('ceklis', {})[tanggal(hari)] ?? [], mati = baca('adzanMati', []), sunnah = baca('sunnah', false), ingat = baca('ingat', {});
    const kemarin = Object.fromEntries(waktuSholat(new Date(hari - 864e5), lok.lat, lok.lng));
    const daftar = ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'].map(n => [n, w[n]]);
    if (sunnah) daftar.push(['Tahajud', new Date(w.Subuh - (w.Subuh - kemarin.Maghrib) / 3), 1], ['Dhuha', new Date(+w.Terbit + 20 * 6e4), 1], ['Witir', new Date(+w.Isya + 15 * 6e4), 1]);
    daftar.sort((a, b) => a[1] - b[1]);
    // Waktu yang belum masuk tidak bisa dicentang.
    const belum = jam => geser > 0 || (geser === 0 && Date.now() < jam);
    const sudah = tersimpan.filter(n => daftar.some(x => x[0] === n && !belum(x[1])));
    const kepala = el('header'), t = el('div');
    let hijriah = ''; try { hijriah = new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(hari); } catch {}
    t.append(el('b', null, hari.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })), el('small', null, `${hijriah} · ${sudah.filter(n => daftar.some(x => x[0] === n && !x[2])).length}/5 wajib`));
    const lalu = tombol('bulatan', '‹', () => { geser--; gambar(); }), depan = tombol('bulatan', '›', () => { geser++; gambar(); });
    lalu.ariaLabel = 'Hari sebelumnya'; depan.ariaLabel = 'Hari berikutnya'; kepala.append(t, lalu, depan);
    kartu.replaceChildren(kepala);
    for (const [nama, jam, ringan] of daftar) {
      const ya = sudah.includes(nama), b = el('div', `waktu${ya ? ' sudah' : ''}`);
      const c = tombol('cek', ya ? '✓' : '', () => {
        centang(nama, !ya, hari);
        if (!ya && !ringan && geser === 0) sinkron({ selesai: +jam });
        gambar();
      });
      c.ariaLabel = `Tandai ${sebut(nama, hari)}`; c.disabled = belum(jam); c.setAttribute('aria-pressed', ya);
      b.append(c, el('span', null, sebut(nama, hari)), el('b', null, jam.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })));
      if (!ringan) {
        const bunyi = !mati.includes(nama), s = tombol(`lonceng${bunyi ? '' : ' bisu'}`, '', () => { simpan('adzanMati', bunyi ? [...mati, nama] : mati.filter(x => x !== nama)); jadwalkan(false); gambar(); });
        s.ariaLabel = `Adzan ${sebut(nama, hari)}`; s.innerHTML = `<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 1H4zM10 21h4${bunyi ? '' : 'M4 4l16 16'}"/></svg>`; b.append(s);
      } else b.append(el('small', null, 'Sunnah'));
      kartu.append(b);
    }
    const aksi = el('div', 'deret');
    aksi.append(tombol('pil', ingat.sholat ? 'Adzan aktif ✓' : 'Nyalakan adzan', async () => { simpan('ingat', { ...ingat, sholat: !ingat.sholat }); const pesan = await jadwalkan(true); gambar(); if (pesan) kartu.append(el('p', 'sub tengah', pesan)); }),
      tombol('pil', sunnah ? 'Mode sunnah ✓' : 'Mode sunnah', () => { simpan('sunnah', !sunnah); gambar(); }),
      tombol('pil', 'Kunci aplikasi', () => location.hash = '#/kunci'));
    kartu.append(aksi);
  };
  geser = 0; gambar(); return kartu;
}
