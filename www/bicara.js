// Suara petunjuk dan terjemahan. Di APK memakai mesin suara HP (plugin Bicara), di browser speechSynthesis.
const hp = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.Bicara : null;
let nomor = 0;
export async function bicara(teks, laju = 1) {
  const n = ++nomor, p = hp();
  if (p) return p.bicara({ teks, laju }).then(() => n === nomor, () => false);
  const s = window.speechSynthesis;
  if (!s) return false;
  s.cancel();
  return new Promise(selesai => {
    const u = new SpeechSynthesisUtterance(teks); u.lang = 'id-ID'; u.rate = laju;
    u.onend = () => selesai(n === nomor); u.onerror = () => selesai(false); s.speak(u);
  });
}
export function hentiBicara() { nomor++; const p = hp(); p ? p.henti().catch(() => {}) : window.speechSynthesis?.cancel(); }
