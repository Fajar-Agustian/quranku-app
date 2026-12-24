// Panggilan suara antar HP (WebRTC). Supabase hanya dipakai untuk saling memperkenalkan;
// suaranya langsung dari HP ke HP dan tidak direkam.
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
export const MAKS = 6;

export async function panggilan({ id, kirim, berubah }) {
  const mik = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  const teman = new Map(); let selesai = false;
  const kabar = (ke, jenis, data) => kirim({ dari: id, ke, jenis, data });
  function buang(lawan) {
    const t = teman.get(lawan); if (!t) return;
    t.pc.close(); t.suara.srcObject = null; teman.delete(lawan); berubah();
  }
  function sambungkan(lawan) {
    buang(lawan);
    const pc = new RTCPeerConnection(ICE), suara = new Audio(), t = { pc, suara, antre: [], status: 'menyambung', bisu: false };
    suara.autoplay = true; teman.set(lawan, t);
    for (const trek of mik.getTracks()) pc.addTrack(trek, mik);
    pc.onicecandidate = e => e.candidate && kabar(lawan, 'ice', e.candidate.toJSON());
    pc.ontrack = e => { suara.srcObject = e.streams[0]; suara.play().catch(() => {}); };
    pc.onconnectionstatechange = () => { t.status = pc.connectionState === 'connected' ? 'tersambung' : pc.connectionState === 'failed' ? 'gagal' : 'menyambung'; berubah(); };
    berubah();
    return t;
  }
  async function terima({ dari, ke, jenis, data }) {
    if (selesai || typeof dari !== 'string' || dari === id || (ke !== '*' && ke !== id)) return;
    try {
      if (jenis === 'halo') {
        if (teman.size >= MAKS - 1) return;
        const t = sambungkan(dari);
        await t.pc.setLocalDescription(await t.pc.createOffer());
        kabar(dari, 'tawar', t.pc.localDescription.sdp);
      } else if (jenis === 'tawar' || jenis === 'jawab') {
        const t = jenis === 'tawar' ? sambungkan(dari) : teman.get(dari); if (!t) return;
        await t.pc.setRemoteDescription({ type: jenis === 'tawar' ? 'offer' : 'answer', sdp: data });
        for (const c of t.antre.splice(0)) await t.pc.addIceCandidate(c);
        if (jenis === 'tawar') { await t.pc.setLocalDescription(await t.pc.createAnswer()); kabar(dari, 'jawab', t.pc.localDescription.sdp); }
      } else if (jenis === 'ice') {
        const t = teman.get(dari); if (!t) return;
        t.pc.remoteDescription ? await t.pc.addIceCandidate(data) : t.antre.push(data);
      } else if (jenis === 'pamit') buang(dari);
    } catch { buang(dari); }
  }
  kabar('*', 'halo');
  return {
    teman, terima, buang,
    get bisu() { return !mik.getAudioTracks()[0].enabled; },
    set bisu(v) { mik.getAudioTracks()[0].enabled = !v; },
    tutup() { if (selesai) return; kabar('*', 'pamit'); selesai = true; for (const k of [...teman.keys()]) buang(k); mik.getTracks().forEach(t => t.stop()); },
  };
}
