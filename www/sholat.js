// Hitung waktu sholat di perangkat (offline). Sudut Kemenag: Subuh 20°, Isya 18°, ihtiyat 2 menit.
const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R);
const mod = (a, n) => ((a % n) + n) % n;
function matahari(jd) {
  const D = jd - 2451545, g = mod(357.529 + .98560028 * D, 360), q = mod(280.459 + .98564736 * D, 360);
  const L = q + 1.915 * sin(g) + .02 * sin(2 * g), e = 23.439 - 3.6e-7 * D;
  const ra = mod(Math.atan2(cos(e) * sin(L), cos(L)) / R / 15, 24);
  return { dek: Math.asin(sin(e) * sin(L)) / R, eqt: mod(q / 15 - ra + 12, 24) - 12 };
}
// Hari Jumat, Dzuhur ditampilkan sebagai Jumat (nama simpanan tetap 'Dzuhur').
export const sebut = (nama, tgl = new Date()) => nama === 'Dzuhur' && tgl.getDay() === 5 ? 'Jumat' : nama;
export function waktuSholat(tgl, lat, lng) {
  const jd = Date.UTC(tgl.getFullYear(), tgl.getMonth(), tgl.getDate()) / 864e5 + 2440587.5 - lng / 360;
  const { dek, eqt } = matahari(jd + .5), dzuhur = 12 - eqt - lng / 15; // jam UTC
  const sudut = a => Math.acos((sin(a) - sin(lat) * sin(dek)) / (cos(lat) * cos(dek))) / R / 15;
  const ashar = Math.atan(1 / (1 + Math.tan(Math.abs(lat - dek) * R))) / R;
  const buat = (jam, tambah = 2) => new Date(Date.UTC(tgl.getFullYear(), tgl.getMonth(), tgl.getDate()) + Math.ceil(jam * 60 + tambah) * 6e4);
  return [['Subuh', buat(dzuhur - sudut(-20))], ['Terbit', buat(dzuhur - sudut(-.833), -2)], ['Dzuhur', buat(dzuhur)],
    ['Ashar', buat(dzuhur + sudut(ashar))], ['Maghrib', buat(dzuhur + sudut(-.833))], ['Isya', buat(dzuhur + sudut(-18))]];
}
