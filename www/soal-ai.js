// Soal dari OpenRouter. Kunci milik pengguna, hanya disimpan di HP ini. Model gagal/habis → coba model berikutnya.
const API = 'https://openrouter.ai/api/v1';
export const kunci = () => { try { return localStorage.getItem('kunciAI') || ''; } catch { return ''; } };
export function aturKunci() {
  const k = prompt('Tempel API key OpenRouter (kosongkan untuk menghapus)', '');
  if (k != null) try { localStorage.setItem('kunciAI', k.trim()); } catch {}
}
async function daftarModel() {
  try {
    const { data } = await (await fetch(`${API}/models`)).json();
    return ['openrouter/free', ...data.map(m => m.id).filter(id => id.endsWith(':free')).slice(0, 4)];
  } catch { return ['openrouter/free']; }
}
export async function soalAI(topik, lapor) {
  const model = await daftarModel();
  for (let i = 0; i < model.length; i++) {
    lapor(`AI menyusun soal… (model ${i + 1}/${model.length})`);
    const henti = new AbortController(), waktu = setTimeout(() => henti.abort(), 30000);
    try {
      const r = await fetch(`${API}/chat/completions`, {
        method: 'POST', signal: henti.signal,
        headers: { Authorization: `Bearer ${kunci()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: model[i], messages: [{ role: 'user', content: `Buat 10 soal pilihan ganda berbahasa Indonesia tentang ${topik}. Hanya fakta yang disepakati, hindari khilafiyah. Jangan mengutip teks ayat atau hadits. Balas HANYA array JSON: [{"t":"soal","benar":"...","salah":["...","..."]}]` }] }),
      });
      if (r.status === 401) throw new Error('kunci');
      if (!r.ok) continue;
      const teks = (await r.json()).choices[0].message.content;
      const soal = JSON.parse(teks.slice(teks.indexOf('['), teks.lastIndexOf(']') + 1))
        .filter(s => typeof s.t === 'string' && typeof s.benar === 'string' && s.salah?.length === 2 && new Set([s.benar, ...s.salah]).size === 3);
      if (soal.length >= 5) return soal.slice(0, 10);
    } catch (e) { if (e.message === 'kunci') throw e; } finally { clearTimeout(waktu); }
  }
  throw new Error('habis');
}
