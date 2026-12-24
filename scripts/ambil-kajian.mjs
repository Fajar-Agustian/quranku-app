// Ambil video terbaru channel pilihan ke www/kajian.json (butuh YT_API_KEY).
import fs from 'node:fs';
const KUNCI = process.env.YT_API_KEY;
if (!KUNCI) { console.error('Secret YT_API_KEY belum diisi'); process.exit(1); }
const lama = JSON.parse(fs.readFileSync('www/kajian.json'));
const api = async (jalur, p) => {
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${jalur}?${new URLSearchParams({ ...p, key: KUNCI })}`);
  if (!r.ok) throw new Error(`${jalur} ${r.status}`);
  return (await r.json()).items ?? [];
};
const isi = async (playlistId, short) => (await api('playlistItems', { part: 'snippet,contentDetails', playlistId, maxResults: 50 }))
  .filter(x => x.contentDetails.videoPublishedAt)
  .map(x => ({ id: x.contentDetails.videoId, judul: x.snippet.title, tgl: x.contentDetails.videoPublishedAt.slice(0, 10), short }));
const channel = [], video = [];
for (const c of lama.channel) {
  const [d] = await api('channels', { part: 'snippet', forHandle: c.h });
  if (!d) throw new Error(`Channel ${c.h} tidak ditemukan`);
  channel.push({ ...c, foto: d.snippet.thumbnails.medium?.url });
  const ekor = d.id.slice(2);
  const panjang = await isi(`UULF${ekor}`, false).catch(() => isi(`UU${ekor}`, false));
  const pendek = await isi(`UUSH${ekor}`, true).catch(() => []);
  for (const v of [...panjang, ...pendek]) video.push({ ...v, ch: c.h });
}
video.sort((a, b) => b.tgl.localeCompare(a.tgl));
fs.writeFileSync('www/kajian.json', JSON.stringify({ channel, video }));
console.log(`${video.length} video`);
