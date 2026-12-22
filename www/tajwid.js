// Pewarnaan tajwid berbasis aturan (nun/tanwin, mim sukun, ghunnah, qalqalah).
const SUKUN = /[\u0652\u06E1]/, TASYDID = /\u0651/;
const TANWIN = /[\u064B-\u064D\u08F0-\u08F2\u0656\u0657\u065E]/;
const HARAKAT = /[\u064B-\u0652\u0670\u06E1\u08F0-\u08F2\u0656\u0657\u065E]/;
const HURUF = /[\u0621-\u063A\u0641-\u064A\u0671\u06CC]/;
const TENGGOROKAN = 'ءأإؤئآٱاهعحغخ';

function pecah(teks) {
  const g = []; let kata = 0;
  for (const c of teks) {
    if (/\s/.test(c)) { kata++; g.push({ t: c, b: '', m: '', kata }); }
    else if (HURUF.test(c)) g.push({ t: c, b: c, m: '', kata });
    else if (g.length) { const x = g[g.length - 1]; x.t += c; x.m += c; }
    else g.push({ t: c, b: '', m: c, kata });
  }
  return g;
}

export function tajwid(teks) {
  const g = pecah(teks);
  const berikut = i => {
    for (let j = i + 1; j < g.length; j++) {
      const x = g[j];
      if (!x.b) continue;
      // lewati alif/ya penopang fathatain
      if (TANWIN.test(g[i].m) && 'اىٱ'.includes(x.b) && !HARAKAT.test(x.m)) continue;
      return j;
    }
    return -1;
  };
  const warnai = (k, ...idx) => idx.forEach(i => { g[i].k = k; });
  g.forEach((x, i) => {
    if (!x.b) return;
    if ('نم'.includes(x.b) && TASYDID.test(x.m)) x.k ??= 'ghunnah';
    if ('قطبجد'.includes(x.b) && SUKUN.test(x.m)) x.k ??= 'qalqalah';
    const nunMati = (x.b === 'ن' && SUKUN.test(x.m)) || TANWIN.test(x.m);
    const mimMati = x.b === 'م' && SUKUN.test(x.m);
    if (!nunMati && !mimMati) return;
    const j = berikut(i);
    if (j < 0) return;
    const h = g[j].b, bedaKata = g[j].kata !== x.kata;
    if (mimMati) {
      if (h === 'ب') warnai('syafawi', i, j);
      else if (h === 'م') warnai('mimi', i, j);
    } else if (h === 'ب') warnai('iqlab', i, j);
    else if ('ينمويی'.includes(h)) { if (bedaKata) warnai('bighunnah', i, j); }
    else if ('لر'.includes(h)) { if (bedaKata) warnai('bila', i, j); }
    else if (!TENGGOROKAN.includes(h)) warnai('ikhfa', i, j);
  });
  // gabungkan huruf berurutan yang warnanya sama
  const out = [];
  for (const x of g) {
    const last = out[out.length - 1];
    if (last && last.k === x.k) last.t += x.t; else out.push({ t: x.t, k: x.k });
  }
  return out;
}
