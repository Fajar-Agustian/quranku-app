// Pembaruan dalam aplikasi: cek rilis terbaru di GitHub, unduh APK, lalu buka pemasang Android.
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const cap = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
function pesan(teks) {
  document.querySelector('.toast')?.remove();
  const t = el('div', 'toast', teks); t.setAttribute('role', 'status'); document.body.append(t); setTimeout(() => t.remove(), 3000);
}
export async function cekVersi(diam) {
  const P = cap(); if (!P) return diam || pesan('Pembaruan hanya berjalan di APK.');
  try {
    const { build, version } = await P.App.getInfo();
    const { repo } = await (await fetch('versi.json')).json();
    const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { cache: 'no-store' });
    if (r.status === 404) return diam || pesan('Belum ada rilis, atau repo GitHub masih privat.');
    if (!r.ok) throw new Error(r.status);
    const rilis = await r.json(), apk = rilis.assets.find(a => a.name.endsWith('.apk'));
    if (apk && Number(rilis.tag_name.slice(1)) > Number(build)) return tawarkan(P.Unduh, rilis, apk.browser_download_url);
    if (!diam) pesan(`✓ Belum ada versi baru. Kamu memakai ${version}.`);
  } catch { if (!diam) pesan(navigator.onLine ? 'Gagal memeriksa. Coba lagi sebentar.' : 'Tidak ada internet.'); }
}
// Pecah catatan rilis menjadi [{ judul: 'Versi x', butir: [...] }]
export function pecah(teks) {
  const hasil = [];
  for (const baris of teks.split(/\r?\n/).map(b => b.trim()).filter(Boolean)) {
    if (/^Versi /.test(baris)) hasil.push({ judul: baris, butir: [] });
    else { if (!hasil.length) hasil.push({ judul: 'Yang baru', butir: [] }); hasil.at(-1).butir.push(baris.replace(/^- /, '')); }
  }
  return hasil;
}
function bagian({ judul, butir }) {
  const s = el('section'), ul = el('ul'); ul.append(...butir.map(b => el('li', null, b))); s.append(el('h3', null, judul), ul); return s;
}
async function tawarkan(U, rilis, url) {
  const lama = new Set(pecah(await fetch('catatan.txt').then(r => r.ok ? r.text() : '').catch(() => '')).map(v => v.judul));
  if (document.querySelector('.baru')) return;
  const semua = pecah(rilis.body || 'Perbaikan dan peningkatan.');
  let baru = semua.filter(v => !lama.has(v.judul)); if (!baru.length) baru = semua.slice(0, 1);
  const layar = el('div', 'baru'), kotak = el('div'), kepala = el('header'), isi = el('div', 'isi'), kaki = el('footer');
  const logo = el('img'); logo.src = 'ikon.png'; logo.alt = '';
  const teks = el('div'); teks.append(el('h2', null, 'Pembaruan tersedia'), el('p', null, rilis.name)); kepala.append(logo, teks);
  isi.append(...baru.map(bagian));
  const sisa = semua.filter(v => !baru.includes(v));
  if (sisa.length) { const d = el('details'); d.append(el('summary', null, 'Versi sebelumnya'), ...sisa.map(bagian)); isi.append(d); }
  const status = el('p'), bar = el('progress'), ya = el('button', 'lanjutkan', 'Perbarui sekarang'), nanti = el('button', 'nanti', 'Nanti');
  status.setAttribute('role', 'status'); bar.max = 100; bar.hidden = true;
  let siap = false;
  nanti.onclick = () => layar.remove();
  const pasang = async () => { const { izin } = await U.pasang(); if (!izin) status.textContent = 'Izinkan Quranku memasang aplikasi, kembali ke sini, lalu ketuk Pasang.'; };
  ya.onclick = async () => {
    if (siap) return pasang();
    ya.disabled = true; bar.hidden = false; bar.value = 0; status.textContent = 'Menyiapkan unduhan…';
    const gagal = () => { status.textContent = 'Unduhan gagal. Periksa internet, lalu coba lagi.'; bar.hidden = true; ya.disabled = false; };
    try {
      const { id } = await U.unduhApk({ url });
      const pantau = async () => {
        const s = await U.statusApk({ id });
        if (s.gagal) return gagal();
        if (s.selesai) { siap = true; ya.disabled = false; bar.hidden = true; ya.textContent = 'Pasang'; status.textContent = 'Unduhan selesai.'; return pasang(); }
        bar.value = s.persen; status.textContent = `Mengunduh ${s.persen}%`; setTimeout(() => pantau().catch(gagal), 800);
      };
      await pantau();
    } catch { gagal(); }
  };
  kaki.append(status, bar, ya, nanti); kotak.append(kepala, isi, kaki); layar.append(kotak); document.body.append(layar);
}

// Riwayat perubahan bawaan versi terpasang, bisa dibaca tanpa internet.
export async function infoUpdate() {
  const teks = await fetch('catatan.txt').then(r => r.ok ? r.text() : '').catch(() => '');
  const tirai = document.createElement('div'), lembar = document.createElement('div'), judul = document.createElement('h2'), isi = document.createElement('p'), tutup = document.createElement('button');
  tirai.className = 'tirai'; lembar.className = 'lembar'; judul.textContent = 'Info update'; isi.textContent = teks || 'Belum ada catatan.'; isi.style.whiteSpace = 'pre-line'; tutup.textContent = 'Tutup';
  const buang = () => { tirai.remove(); removeEventListener('hashchange', buang); };
  tutup.onclick = buang; tirai.onclick = e => { if (e.target === tirai) buang(); }; addEventListener('hashchange', buang);
  lembar.append(judul, isi, tutup); tirai.append(lembar); document.body.append(tirai);
}
