# Jalankan sekali: python3 scripts/perbaiki-font.py  (butuh: pip install fonttools)
# 1) Kasrah pada huruf bertasydid turun ke bawah huruf (fitur cv62 dibuat selalu aktif).
# 2) Tanda ە yang berdiri sendiri dibuat kecil dan terangkat agar tidak terbaca sebagai huruf.
# Font dasar Scheherazade New (SIL OFL), maka nama keluarga wajib diganti.
import copy
from fontTools.ttLib import TTFont
P = 'www/fonts/lpmq.ttf'
f = TTFont(P)
if f['name'].getDebugName(1) == 'Quranku Arab':
    raise SystemExit('Font sudah diperbaiki.')
# Font menggabungkan tasydid + kasrah/kasratan menjadi satu bentuk (kasrah di atas).
# Aturan gabungan itu dihapus, sehingga kasrah menempel di bawah huruf seperti biasa.
dihapus = 0
for L in f['GSUB'].table.LookupList.Lookup:
    for s in L.SubTable:
        s = getattr(s, 'ExtSubTable', s)
        if type(s).__name__ != 'LigatureSubst':
            continue
        for awal, daftar in list(s.ligatures.items()):
            sisa = []
            for l in daftar:
                isi = [awal, *l.Component]
                if any(x.startswith('uni0651') for x in isi) and any(x.startswith(('uni0650', 'uni064D')) for x in isi):
                    dihapus += 1
                else:
                    sisa.append(l)
            if sisa:
                s.ligatures[awal] = sisa
            else:
                del s.ligatures[awal]
assert dihapus, 'Aturan gabungan tidak ditemukan'
print('Aturan gabungan dihapus:', dihapus)
# Salinan terpisah: glif asli dipakai juga oleh ة dan ه, jadi TIDAK boleh diubah.
asal = f.getBestCmap()[0x6D5]
glyf = f['glyf']
g = copy.deepcopy(glyf[asal])
g.expand(glyf)
assert not g.isComposite()
x0 = g.xMin
g.coordinates.translate((-x0, 0))
g.coordinates.scale((0.6, 0.6))
g.coordinates.translate((x0, 500))
g.coordinates.toInt()
urutan = f.getGlyphOrder() + ['tandaHeh']
f.setGlyphOrder(urutan)
glyf.setGlyphOrder(urutan)
glyf['tandaHeh'] = g
g.recalcBounds(glyf)
f['hmtx']['tandaHeh'] = f['hmtx'][asal]
if 'vmtx' in f:
    f['vmtx']['tandaHeh'] = f['vmtx'][asal]
for t in f['cmap'].tables:
    if 0x6D5 in t.cmap:
        t.cmap[0x6D5] = 'tandaHeh'
for r in f['name'].names:
    if r.nameID in (1, 3, 4, 6, 16):
        r.string = 'QurankuArab' if r.nameID == 6 else 'Quranku Arab'
f.save(P)
print('Selesai.')
