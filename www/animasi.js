// Penanda halaman untuk animasi masuk.
const app = document.getElementById('app');
const tanda = () => { const h = location.hash.split('/')[1] || 'quran'; app.dataset.hal = /^\d+$/.test(h) ? 'surah' : h; };
addEventListener('hashchange', tanda);
tanda();
