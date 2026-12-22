// Sorotan mengikuti murottal: ayat tepat (audio per ayat), kata berupa perkiraan.
const audio = new Audio();
let henti = () => {};
addEventListener('hashchange', () => henti());
export function pasangIkuti(no, app) {
  henti();
  const baris = [...app.querySelectorAll('.ayat')];
  const tombol = document.createElement('button'); tombol.className = 'ikutib'; tombol.textContent = '▶ Ikuti murottal';
  app.append(tombol);
  let daftar, i = -1, kata = [], batas = [], jalan = false;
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
  henti = () => { jalan = false; audio.pause(); bersih(); tombol.textContent = '▶ Ikuti murottal'; };
  const gagal = () => { henti(); tombol.textContent = 'Gagal. Perlu internet, ketuk lagi'; };
  async function main(n) {
    bersih(); i = n; jalan = true;
    tombol.textContent = '⏸ Berhenti';
    baris[i].classList.add('dibaca'); baris[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
    kata = pecah(baris[i].querySelector('.arab'));
    let jumlah = 0;
    batas = kata.map(k => jumlah += k.textContent.replace(/\p{M}/gu, '').length);
    try {
      if (!daftar) {
        const r = await fetch(`https://equran.id/api/v2/surat/${no}`); if (!r.ok) throw 0;
        daftar = (await r.json()).data.ayat;
      }
      if (!jalan || i !== n) return;
      let q; try { q = JSON.parse(localStorage.getItem('qori')); } catch {}
      audio.src = daftar[n].audio[q || '05'];
      await audio.play();
    } catch (e) { if (e?.name !== 'AbortError' && jalan && i === n) gagal(); }
  }
  const gambar = () => {
    if (!jalan) return;
    const posisi = audio.currentTime / (audio.duration || Infinity) * batas.at(-1);
    kata.forEach((k, n) => k.classList.toggle('sudah', posisi >= (batas[n - 1] ?? 0) && audio.currentTime > 0));
    requestAnimationFrame(gambar);
  };
  audio.onplaying = () => requestAnimationFrame(gambar);
  audio.onended = () => i + 1 < baris.length ? main(i + 1) : henti();
  tombol.onclick = () => {
    if (jalan) return henti();
    const tengah = baris.findIndex(b => b.getBoundingClientRect().bottom > innerHeight * .3);
    main(Math.max(tengah, 0));
  };
  baris.forEach((b, n) => b.querySelector('.arab').onclick = () => jalan && main(n));
}
