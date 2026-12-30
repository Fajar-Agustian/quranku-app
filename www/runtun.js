import { api, tingkat, data } from './api.js';
import { megah } from './megah.js';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
export function minggu() {
  let h = []; try { h = JSON.parse(localStorage.getItem('hari')) || []; } catch {}
  let p = []; try { p = JSON.parse(localStorage.getItem('pulih')) || []; } catch {}
  const w = el('div', 'minggu');
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() - d.getDay() + i);
    const ya = h.includes(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`), k = el('span', ya ? 'ya' : '');
    const balik = !ya && p.includes(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
    if (balik) k.classList.add('ya');
    if (d.toDateString() === new Date().toDateString()) k.classList.add('kini');
    k.append(el('small', null, ['Mg', 'Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb'][i]), el('i', null, balik ? '↺' : ya ? '✓' : ''));
    w.append(k);
  }
  return w;
}
export function rayakan() {
  const n = data().kini; if (!n || document.querySelector('.rayakan')) return;
  const t = tingkat(n), naik = n > 1 && t !== tingkat(n - 1);
  const layar = el('div', 'rayakan'), panggung = el('div', 'panggung'), angka = el('div', 'rol'), rol = el('div');
  layar.setAttribute('role', 'dialog'); layar.style.setProperty('--api', t[2]);
  rol.append(el('b', null, n - 1), el('b', null, n)); angka.append(rol);
  panggung.append(api(naik ? tingkat(n - 1) : t, true), megah(n));
  layar.style.setProperty('--b', t[3]);
  const lanjut = el('button', 'lanjutkan', 'Lanjutkan'); lanjut.onclick = () => layar.remove();
  layar.append(el('p', 'balon', naik ? `Apimu naik tingkat: ${t[1]}!` : n === 1 ? 'Streak baru! Baca tiap hari agar makin panjang.' : 'Masya Allah, streak bertambah!'),
    panggung, angka, el('strong', null, `hari beruntun · ${t[1]}`), minggu(), lanjut);
  document.body.append(layar);
  window.Capacitor?.Plugins?.Haptics?.impact({ style: 'MEDIUM' }).catch(() => {});
}
