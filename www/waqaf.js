// Tanda waqaf diberi jarak dari huruf terakhir (hanya tampilan, data ayat tidak diubah).
// Tanpa jarak, garis bawah tanda waqaf menempel di huruf dan terlihat seperti fathah.
export const jarakWaqaf = t => t.replace(/([^\s\u00a0\u06D6-\u06DB])([\u06D6-\u06DB]+)/g, '$1\u00a0$2');
function rapikan(akar) {
  const jalan = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT);
  for (let n = akar.nodeType === 3 ? akar : jalan.nextNode(); n; n = jalan.nextNode()) {
    const baru = jarakWaqaf(n.data);
    if (baru !== n.data) n.data = baru;
  }
}
if (globalThis.document) new MutationObserver(daftar => {
  for (const m of daftar) for (const n of m.addedNodes) {
    const induk = n.nodeType === 1 ? n : n.parentElement;
    if (!induk) continue;
    if (induk.closest('.arab')) rapikan(n);
    else induk.querySelectorAll('.arab').forEach(rapikan);
  }
}).observe(document.documentElement, { childList: true, subtree: true });
