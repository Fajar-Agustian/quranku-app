// Ambil data: pakai simpanan dulu, coba ulang saat sinyal lemah, lalu coba alamat cadangan.
export async function ambil(...alamat) {
  let simpanan;
  try { simpanan = await caches.open('bacaan-1'); const ada = await simpanan.match(alamat[0]); if (ada) return ada; } catch {}
  let galat;
  for (let coba = 0; coba < 3; coba++) for (const url of alamat) {
    const batal = new AbortController(), waktu = setTimeout(() => batal.abort(), 15000 * (coba + 1));
    try {
      const r = await fetch(url, { signal: batal.signal });
      if (r.status === 404) return r;
      if (!r.ok) throw new Error(r.status);
      const isi = await r.blob(), hasil = () => new Response(isi, { headers: { 'content-type': 'application/json' } });
      try { await simpanan?.put(alamat[0], hasil()); } catch {}
      return hasil();
    } catch (e) { galat = e; } finally { clearTimeout(waktu); }
  }
  throw galat;
}
