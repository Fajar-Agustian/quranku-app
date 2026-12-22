// Teman (OC): gambar asli, hanya digerakkan: napas, miring kepala, kedip, senyum.
const gbr = n => `<image href="oc/${n}.webp" width="1024" height="1536"/>`;
export function oc(kelas = '', senyum = false, pose) {
  const d = document.createElement('div');
  if (pose) { d.className = `oc pose ${kelas}`; const i = document.createElement('img'); i.src = `oc/${pose}.webp`; i.alt = 'Teman Quranku'; d.append(i); return d; }
  d.className = `oc ${kelas}${senyum ? ' senyum' : ''}`;
  d.innerHTML = `<svg viewBox="250 90 560 1400" role="img" aria-label="Teman Quranku"><g class="napas">${gbr('badan')}<g class="kpl">${gbr('kepala')}
<g class="kedip"><path d="M353 390Q390 362 436 396Q436 458 394 459Q354 458 353 390ZM487 412Q530 381 589 426Q580 478 535 477Q490 476 487 412Z"/><path class="garis" d="M359 420Q393 444 430 422M495 442Q536 466 579 444"/></g>
<g class="mulut"><ellipse cx="448" cy="512" rx="34" ry="14"/><path d="M424 506Q448 528 474 508"/></g></g></g></svg>`;
  d.onclick = () => { d.classList.add('senyum'); setTimeout(() => d.classList.remove('senyum'), 1800); };
  return d;
}
