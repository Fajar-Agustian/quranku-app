// Kuis: soal disusun sistem dari bank soal tetap + data surah. Tanpa AI, bisa offline.
import { api, tingkat } from './api.js';
import { soalAI, kunci, aturKunci } from './soal-ai.js';
import { oc } from './oc.js';
const app = document.getElementById('app');
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const tombol = (c, x, f) => { const b = el('button', c, x); b.onclick = f; return b; };
const acak = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
// [soal, jawaban benar, salah, salah]
const BANK = {
  Pemula: ['Rukun Islam ada berapa?|5|6|4', 'Rukun iman ada berapa?|6|5|7', 'Sholat wajib sehari semalam?|5 waktu|3 waktu|7 waktu', 'Jumlah rakaat sholat Subuh?|2|3|4', 'Jumlah rakaat sholat Maghrib?|3|2|4', 'Puasa wajib dilaksanakan di bulan?|Ramadhan|Syawal|Muharram', 'Kitab suci yang diturunkan kepada Nabi Muhammad ﷺ?|Al-Qur’an|Injil|Taurat', 'Arah kiblat adalah ke?|Ka’bah|Masjid Nabawi|Masjidil Aqsa', 'Ucapan sebelum makan?|Bismillah|Alhamdulillah|Astaghfirullah', 'Malaikat penyampai wahyu?|Jibril|Mikail|Israfil'],
  Tahsin: ['Nun sukun bertemu ب dibaca?|Iqlab|Ikhfa|Izhar', 'Huruf qalqalah terkumpul dalam?|قطب جد|يرملون|ء ه ع ح غ خ', 'Panjang mad thabi’i?|2 harakat|4 harakat|6 harakat', 'Nun sukun bertemu ل atau ر dibaca?|Idgham bilaghunnah|Idgham bighunnah|Iqlab', 'Huruf idgham bighunnah?|ي ن م و|ل ر|ب م', 'Nun sukun bertemu ح dibaca?|Izhar halqi|Ikhfa haqiqi|Iqlab', 'Jumlah huruf ikhfa haqiqi?|15|6|4', 'Mim sukun bertemu ب dibaca?|Ikhfa syafawi|Izhar syafawi|Idgham mimi', 'Nun atau mim bertasydid dibaca dengan?|Ghunnah|Qalqalah|Mad', 'Mim sukun bertemu م dibaca?|Idgham mimi|Ikhfa syafawi|Izhar syafawi'],
  Mahir: ['Wahyu pertama ada di surah?|Al-‘Alaq|Al-Fatihah|Al-Muddatstsir', 'Khalifah pertama?|Abu Bakar|Umar bin Khattab|Ali bin Abi Thalib', 'Nabi Muhammad ﷺ hijrah dari Makkah ke?|Madinah|Thaif|Habasyah', 'Tahun kelahiran Nabi ﷺ dikenal sebagai?|Tahun Gajah|Tahun Duka|Tahun Hijrah', 'Surah yang tidak diawali basmalah?|At-Taubah|Al-Anfal|Yunus', 'Perang pertama yang besar dalam Islam?|Badar|Uhud|Khandaq', 'Nabi yang membangun Ka’bah bersama Ismail?|Ibrahim|Nuh|Musa', 'Malam yang lebih baik dari seribu bulan?|Lailatul Qadar|Nisfu Sya’ban|Isra Mi’raj'],
};
const SUSUN = { Pemula: ['Susun urutan rukun Islam', 'Syahadat Sholat Zakat Puasa Haji'], Tahsin: ['Susun huruf qalqalah: qaf, tha, ba, jim, dal', 'ق ط ب ج د'], Mahir: ['Susun urutan khalifah', 'Abu-Bakar Umar Utsman Ali'] };

function buat(level, surah) {
  const soal = acak(BANK[level]).slice(0, 7).map(s => { const [t, b, ...s2] = s.split('|'); return { t, benar: b, opsi: acak([b, ...s2]) }; });
  const pilih = surah.slice(level === 'Pemula' ? 77 : 0); // Pemula: Juz 30
  for (const s of acak(pilih).slice(0, 2)) {
    const lain = acak(pilih.filter(x => x !== s && x.jumlah !== s.jumlah)).slice(0, 2);
    const [t, k] = level === 'Mahir' ? [`Berapa jumlah ayat surah ${s.nama}?`, 'jumlah'] : [`Surah ke-${s.no} dalam Al-Qur’an adalah?`, 'nama'];
    soal.push({ t, benar: String(s[k]), opsi: acak([s, ...lain].map(x => String(x[k]))) });
  }
  const [t, urut] = SUSUN[level];
  soal.push({ t, susun: urut.split(' ') });
  return acak(soal);
}
export function halamanKuis(meta) {
  app.replaceChildren(tombol('pil balik', '‹ Kembali', () => location.hash = '#/beranda'), el('h1', null, 'Kuis Islami'), el('p', 'sub', '10 soal, 5 nyawa. Pilih level.'));
  const ket = app.lastChild, mode = el('div', 'chips');
  for (const [n, ai] of [['Soal bawaan', false], ['Soal AI (bisa keliru)', true]]) mode.append(tombol(pakaiAI === ai ? 'aktif' : '', n, () => { pakaiAI = ai; halamanKuis(meta); }));
  if (pakaiAI) mode.append(tombol('', 'API key', aturKunci));
  app.append(mode);
  for (const [n, k] of [['Pemula', 'Dasar Islam dan Juz 30'], ['Tahsin', 'Hukum tajwid'], ['Mahir', 'Sirah dan Al-Qur’an']]) {
    const b = tombol('klevel', null, () => mulai(meta, n, ket)), t = el('span', null, n); t.append(el('small', null, k)); b.append(api(tingkat({ Pemula: 1, Tahsin: 30, Mahir: 100 }[n])), t); app.append(b);
  }
}
const TOPIK = { Pemula: 'dasar-dasar Islam untuk pemula', Tahsin: 'hukum tajwid riwayat Hafs', Mahir: 'sirah Nabi dan ilmu Al-Qur’an' };
let pakaiAI = false, sibuk = false;
async function mulai(meta, level, ket) {
  if (!pakaiAI) return main(meta, level);
  if (sibuk) return;
  if (!kunci()) aturKunci();
  if (!kunci()) return;
  sibuk = true;
  try {
    const soal = (await soalAI(TOPIK[level], t => ket.textContent = t)).map(s => ({ t: s.t, benar: s.benar, opsi: acak([s.benar, ...s.salah]) }));
    if (ket.isConnected) main(meta, level, soal);
  } catch (e) {
    if (e.message === 'kunci') { ket.textContent = 'API key ditolak. Ketuk “API key” untuk menggantinya.'; }
    else if (ket.isConnected) { alert('AI sedang tidak bisa dipakai (kuota habis atau offline). Memakai soal bawaan.'); main(meta, level); }
  } finally { sibuk = false; }
}
function main(meta, level, soal = buat(level, meta.surah)) {
  const layar = el('div', 'kuis');
  let i = 0, nyawa = 5, benar = 0;
  const tutup = () => { layar.remove(); removeEventListener('hashchange', tutup); };
  addEventListener('hashchange', tutup);
  const tampil = () => {
    const q = soal[i], kepala = el('header'), bar = el('progress'), badan = el('div', 'kbadan'), kaki = el('footer'), jawab = [];
    bar.max = soal.length; bar.value = i;
    const x = tombol('', '✕', tutup); x.ariaLabel = 'Keluar';
    kepala.append(x, bar, el('b', null, `♥ ${nyawa}`));
    const tokoh = el('div', 'tokoh'), balon = el('p', 'balon', q.t); tokoh.append(oc('mungil'), balon);
    const periksa = tombol('lanjutkan', 'Periksa', () => {
      const betul = q.susun ? jawab.join(' ') === q.susun.join(' ') : jawab[0] === q.benar;
      betul ? benar++ : nyawa--;
      badan.inert = true; kaki.className = betul ? 'betul' : 'keliru';
      kaki.replaceChildren(el('b', null, betul ? '✓ Masya Allah, benar!' : '✕ Belum tepat'));
      if (!betul) kaki.append(el('p', null, `Jawaban: ${q.susun ? q.susun.join(' → ') : q.benar}`));
      kaki.append(tombol('lanjutkan', 'Lanjutkan', () => { i++; i < soal.length && nyawa ? tampil() : selesai(); }));
    });
    periksa.disabled = true; badan.append(tokoh);
    if (q.susun) {
      const hasil = el('div', 'ubin garis'), bank = el('div', 'ubin');
      for (const k of acak(q.susun)) {
        const asal = tombol('', k, () => {
          const salin = tombol('', k, () => { salin.remove(); jawab.splice(jawab.indexOf(k), 1); asal.disabled = false; periksa.disabled = true; });
          hasil.append(salin); jawab.push(k); asal.disabled = true; periksa.disabled = jawab.length < q.susun.length;
        });
        bank.append(asal);
      }
      badan.append(hasil, bank);
    } else {
      const opsi = el('div', 'opsi');
      for (const o of q.opsi) opsi.append(tombol('', o, e => { opsi.querySelector('.aktif')?.classList.remove('aktif'); e.currentTarget.classList.add('aktif'); jawab[0] = o; periksa.disabled = false; }));
      badan.append(opsi);
    }
    kaki.append(periksa); layar.replaceChildren(kepala, badan, kaki);
  };
  const selesai = () => {
    const akhir = el('div', 'kbadan hasilk');
    akhir.append(api(tingkat(nyawa ? 30 : 1), !nyawa), el('h1', null, nyawa ? 'Kuis selesai!' : 'Nyawa habis'), el('p', null, `${benar} dari ${soal.length} soal benar · level ${level}`),
      tombol('lanjutkan', 'Main lagi', () => { tutup(); mulai(meta, level, app.querySelector('.sub')); }), tombol('', 'Keluar', tutup));
    layar.replaceChildren(akhir);
  };
  document.body.append(layar); tampil();
}
