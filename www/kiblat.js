// Arah kiblat: sudut dihitung offline, jarum mengikuti kompas HP.
const R = Math.PI / 180;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
export function arahKiblat(lat, lng) {
  const k = 21.4225 * R, d = (39.8262 - lng) * R, p = lat * R;
  return (Math.atan2(Math.sin(d), Math.cos(p) * Math.tan(k) - Math.sin(p) * Math.cos(d)) / R + 360) % 360;
}
let dengar = null;
const lepas = () => { if (!dengar) return; removeEventListener('deviceorientationabsolute', dengar); removeEventListener('deviceorientation', dengar); dengar = null; };
export function kartuKiblat(lok) {
  lepas();
  const q = arahKiblat(lok.lat, lok.lng), kartu = el('section', 'grup kiblat'), piring = el('div', 'piring'), jarum = el('i');
  const ket = el('p', null, `${Math.round(q)}° dari utara (${lok.nama})`), b = el('button', 'pil', 'Cari kiblat');
  piring.append(el('span', null, 'U'), jarum); jarum.style.transform = `rotate(${q}deg)`;
  b.onclick = async () => {
    lepas();
    if (window.DeviceOrientationEvent?.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return;
    let dapat = false;
    dengar = e => {
      if (!kartu.isConnected) return lepas();
      const h = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
      if (h == null) return;
      dapat = true;
      const hadap = (h + (screen.orientation?.angle ?? 0)) % 360, beda = ((q - hadap + 540) % 360) - 180;
      piring.style.transform = `rotate(${-hadap}deg)`;
      kartu.classList.toggle('pas', Math.abs(beda) < 5);
      ket.textContent = Math.abs(beda) < 5 ? 'Sudah menghadap kiblat' : `Putar ${Math.round(Math.abs(beda))}° ke ${beda > 0 ? 'kanan' : 'kiri'}`;
    };
    addEventListener('deviceorientationabsolute', dengar); addEventListener('deviceorientation', dengar);
    ket.textContent = 'Letakkan HP mendatar, jauhkan dari logam dan magnet.';
    setTimeout(() => { if (!dapat && kartu.isConnected) ket.textContent = `Kompas tidak tersedia. Kiblat ${Math.round(q)}° dari utara.`; }, 3000);
  };
  kartu.append(el('b', null, 'Arah kiblat'), piring, ket, b);
  return kartu;
}
