// Atur foto sebelum dipakai: geser, cubit atau slider untuk perbesar, dan putar.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
export async function potong(file, lebar, tinggi, bulat) {
  const img = await createImageBitmap(file);
  return new Promise(selesai => {
    const layar = el('div', 'potong'), bingkai = el('div', `bingkai${bulat ? ' bulat' : ''}`), c = el('canvas'), zoom = el('input');
    c.width = lebar; c.height = tinggi; bingkai.style.aspectRatio = `${lebar}/${tinggi}`;
    zoom.type = 'range'; zoom.min = 1; zoom.max = 4; zoom.step = .01; zoom.value = 1; zoom.setAttribute('aria-label', 'Perbesar');
    let x = 0, y = 0, z = 1, putar = 0;
    const gambar = () => {
      const tegak = putar % 2, iw = tegak ? img.height : img.width, ih = tegak ? img.width : img.height;
      const s = Math.max(lebar / iw, tinggi / ih) * z, bx = (iw * s - lebar) / 2, by = (ih * s - tinggi) / 2;
      x = Math.min(Math.max(x, -bx), bx); y = Math.min(Math.max(y, -by), by);
      const g = c.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.translate(lebar / 2 + x, tinggi / 2 + y); g.rotate(putar * Math.PI / 2); g.scale(s, s);
      g.drawImage(img, -img.width / 2, -img.height / 2);
    };
    const perbesar = v => { const lama = z; z = Math.min(Math.max(v, 1), 4); x *= z / lama; y *= z / lama; zoom.value = z; gambar(); };
    const jari = new Map(), jarak = () => { const [a, b] = [...jari.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); jari.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
    c.onpointerup = c.onpointercancel = e => jari.delete(e.pointerId);
    c.onpointermove = e => {
      const lama = jari.get(e.pointerId); if (!lama) return;
      const awal = jari.size === 2 ? jarak() : 0, skala = lebar / c.clientWidth;
      jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (awal) return perbesar(z * jarak() / awal);
      x += (e.clientX - lama.x) * skala; y += (e.clientY - lama.y) * skala; gambar();
    };
    zoom.oninput = () => perbesar(+zoom.value);
    const tutup = hasil => { layar.remove(); removeEventListener('hashchange', batal); img.close(); selesai(hasil); };
    const batal = () => tutup(null); addEventListener('hashchange', batal);
    const tombol = (t, f, kelas = '') => { const b = el('button', kelas, t); b.onclick = f; return b; };
    const aksi = el('div', 'paksi');
    aksi.append(tombol('Batal', batal), tombol('Putar', () => { putar = (putar + 1) % 4; x = y = 0; gambar(); }), tombol('Pakai', () => tutup(c.toDataURL('image/jpeg', .85)), 'utamap'));
    bingkai.append(c); layar.append(el('b', null, 'Atur foto'), bingkai, el('small', null, 'Geser foto, cubit atau pakai slider untuk memperbesar.'), zoom, aksi);
    document.body.append(layar); gambar();
  });
}
