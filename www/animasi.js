// Penanda halaman untuk animasi masuk.
const app = document.getElementById('app');
const tanda = () => { const h = location.hash.split('/')[1] || 'quran'; app.dataset.hal = /^\d+$/.test(h) ? 'surah' : h; };
try { document.body.classList.toggle('latar-polos', localStorage.getItem('latarPolos') === 'true'); } catch {}
addEventListener('hashchange', tanda);
tanda();
