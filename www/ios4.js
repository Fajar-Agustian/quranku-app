// Judul ringkas ala navigation bar iOS. Hanya di halaman tab; dibaca dari judul besar yang sedang tampil.
const app = document.getElementById('app');
const bilah = document.createElement('div');
bilah.id = 'juduli'; bilah.setAttribute('aria-hidden', 'true');
document.body.append(bilah);
function cek() {
  const h = app.querySelector('h1');
  const tampil = document.body.classList.contains('bertab') && h && h.getClientRects().length && h.getBoundingClientRect().bottom < 44;
  if (tampil) bilah.textContent = h.textContent;
  bilah.classList.toggle('tampil', !!tampil);
}
addEventListener('scroll', cek, { capture: true, passive: true });
addEventListener('hashchange', () => bilah.classList.remove('tampil'));
