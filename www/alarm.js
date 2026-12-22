const app = document.getElementById('app');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], dua = n => String(n).padStart(2, '0');
let ubah = false;
export async function halaman() {
  const P = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins;
  const semua = P ? (await P.Jam.daftar()).alarm : [];
  const simpan = async () => {
    if (!P) return alert('Alarm hanya berjalan di APK.');
    try {
      const izin = await P.LocalNotifications.requestPermissions();
      if (izin.display !== 'granted') alert('Izinkan notifikasi supaya tombol Matikan muncul.');
      await P.Jam.atur({ alarm: semua }); await halaman();
    } catch { alert('Alarm GAGAL dipasang. Coba lagi.'); }
  };
  const kepala = el('div', 'abar');
  kepala.append(tombol('', ubah ? 'Selesai' : 'Edit', () => { ubah = !ubah; halaman(); }), tombol('plus', '+', () => form()));
  app.replaceChildren(kepala, el('h1', null, 'Alarm'));
  for (const a of [...semua].sort((x, y) => x.jam * 60 + x.menit - y.jam * 60 - y.menit)) {
    const baris = el('div', 'alarm'), isi = tombol('', null, () => form(a));
    isi.append(el('b', null, `${dua(a.jam)}:${dua(a.menit)}`), el('small', null, [a.label, a.hari.map(h => HARI[h - 1]).join(' ')].filter(Boolean).join(', ')));
    const s = el('input', 'saklar'); s.type = 'checkbox'; s.checked = a.aktif; s.onchange = () => { a.aktif = s.checked; simpan(); };
    baris.append(isi, ubah ? tombol('hapus', 'Hapus', () => { semua.splice(semua.indexOf(a), 1); simpan(); }) : s);
    app.append(baris);
  }
  function form(a) {
    const isian = (nama, tipe, nilai) => { const l = el('label', 'set', nama), i = el('input'); i.type = tipe; if (nilai != null) i.value = nilai; l.append(i); app.append(l); return i; };
    app.replaceChildren(tombol('pil balik', '‹ Batal', halaman), el('h1', null, a ? 'Ubah alarm' : 'Alarm baru'));
    const waktu = isian('Jam', 'time', a ? `${dua(a.jam)}:${dua(a.menit)}` : '03:30'), label = isian('Nama', 'text', a?.label ?? 'Tahajud');
    const cek = HARI.map((n, i) => { const c = isian(n, 'checkbox'); c.checked = !!a?.hari.includes(i + 1); return c; });
    const file = isian('Suara sendiri (kosong = alarm bawaan HP)', 'file'); file.accept = 'audio/*';
    app.append(tombol('pil', 'Simpan alarm', async () => {
      if (!waktu.value) return;
      const [jam, menit] = waktu.value.split(':').map(Number);
      let suara = a?.suara ?? '';
      const f = file.files[0];
      if (f && P) try {
        const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
        suara = (await P.Filesystem.writeFile({ path: `alarm/${Date.now()}`, directory: 'DATA', data, recursive: true })).uri;
      } catch { return alert('Suara tidak bisa disimpan.'); }
      const baru = { id: a?.id ?? Math.floor(Date.now() / 1000) % 1e9, jam, menit, label: label.value.trim() || 'Alarm', hari: cek.flatMap((c, i) => c.checked ? [i + 1] : []), aktif: true, suara };
      a ? Object.assign(a, baru) : semua.push(baru);
      simpan();
    }));
  }
}
