// Sambungan kecil ke Supabase Realtime (broadcast + presence), tanpa pustaka tambahan.
export function sambung({ url, kunci, ruang, id, data, pesan, anggota, status }) {
  const topik = `realtime:quranku-${ruang}`;
  let lacakan = data, tundaLacak, terakhirLacak = 0;
  let ws, detak, ulang, ref = 0, joinRef, selesai = false, coba = 0, siap = false, orang = new Map();
  const kirimMentah = (event, payload, topic = topik) => {
    if (ws?.readyState === 1) ws.send(JSON.stringify({ topic, event, payload, ref: String(++ref), join_ref: topic === topik ? joinRef : null }));
  };
  const lapor = () => anggota([...orang].map(([k, m]) => ({ id: k, ...m })));
  const isiOrang = daftar => { for (const [k, v] of Object.entries(daftar ?? {})) if (v.metas?.length) orang.set(k, v.metas.at(-1)); };
  function buka() {
    status('menyambung');
    ws = new WebSocket(`${url.replace(/^http/, 'ws').replace(/\/+$/, '')}/realtime/v1/websocket?apikey=${encodeURIComponent(kunci)}&vsn=1.0.0`);
    ws.onopen = () => {
      joinRef = String(ref + 1);
      kirimMentah('phx_join', { config: { broadcast: { self: false, ack: false }, presence: { key: id, enabled: true }, private: false } });
      detak = setInterval(() => kirimMentah('heartbeat', {}, 'phoenix'), 25000);
    };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.topic !== topik) return;
      const p = m.payload ?? {};
      if (m.event === 'phx_reply' && m.ref === joinRef) {
        if (p.status !== 'ok') { status('ditolak'); return tutup(); }
        siap = true; coba = 0; status('tersambung');
        kirimLacak();
      } else if (m.event === 'presence_state') { orang = new Map(); isiOrang(p); lapor(); }
      else if (m.event === 'presence_diff') { for (const k of Object.keys(p.leaves ?? {})) orang.delete(k); isiOrang(p.joins); lapor(); }
      else if (m.event === 'broadcast') pesan(p.event, p.payload ?? {});
      else if (m.event === 'phx_error') ws.close();
    };
    ws.onclose = () => {
      clearInterval(detak); siap = false; terakhirLacak = 0;
      if (selesai) return;
      status('terputus'); ulang = setTimeout(buka, Math.min(1000 * 2 ** coba++, 15000));
    };
  }
  // Supabase membatasi pembaruan presence, jadi diberi jarak minimal 7 detik.
  function kirimLacak() {
    clearTimeout(tundaLacak); if (!lacakan || !siap) return;
    const sisa = terakhirLacak + 7000 - Date.now();
    if (sisa > 0) { tundaLacak = setTimeout(kirimLacak, sisa); return; }
    terakhirLacak = Date.now(); kirimMentah('presence', { type: 'presence', event: 'track', payload: lacakan });
  }
  function tutup() { selesai = true; clearTimeout(tundaLacak); clearInterval(detak); clearTimeout(ulang); ws?.close(); }
  buka();
  return { lacak: d => { lacakan = d; kirimLacak(); }, kirim: (event, payload) => siap && kirimMentah('broadcast', { type: 'broadcast', event, payload }), tutup };
}
