// Bacaan dzikir: setelah sholat, pagi, petang.
// Surah dan Ayat Kursi TIDAK diketik di sini: teks Arab dan artinya diambil dari www/data (hasil npm run data).
const b = (ar, latin, arti, kali = 1) => ({ ar, latin, arti, kali });
const d = (bagian, catatan) => ({ bagian: [].concat(bagian), catatan });
const surah = (judul, no, latin, kali = 1) => ({ judul, bagian: [{ surah: no, latin, kali }] });

const BISMILLAH = 'Bismillaahir-rahmaanir-rahiim.';
const ikhlas = kali => surah('Surah Al-Ikhlas', 112, `${BISMILLAH} Qul huwallaahu ahad. Allaahush-shamad. Lam yalid wa lam yuulad. Wa lam yakul lahuu kufuwan ahad.`, kali);
const falaq = kali => surah('Surah Al-Falaq', 113, `${BISMILLAH} Qul a’uudzu birabbil-falaq. Min syarri maa khalaq. Wa min syarri ghaasiqin idzaa waqab. Wa min syarrin-naffaatsaati fil-’uqad. Wa min syarri haasidin idzaa hasad.`, kali);
const nas = kali => surah('Surah An-Nas', 114, `${BISMILLAH} Qul a’uudzu birabbin-naas. Malikin-naas. Ilaahin-naas. Min syarril-waswaasil-khannaas. Alladzii yuwaswisu fii shuduurin-naas. Minal jinnati wan-naas.`, kali);
const kursi = { judul: 'Ayat Kursi', bagian: [{ surah: 2, ayat: 255, kali: 1, latin: 'Allaahu laa ilaaha illaa huwal-hayyul-qayyuum, laa ta’khudzuhuu sinatuw wa laa nauum, lahuu maa fis-samaawaati wa maa fil-ardh, man dzalladzii yasyfa’u ’indahuu illaa bi’idznih, ya’lamu maa baina aidiihim wa maa khalfahum, wa laa yuhiithuuna bisyai’im min ’ilmihii illaa bimaa syaa’, wasi’a kursiyyuhus-samaawaati wal-ardh, wa laa ya’uuduhuu hifzhuhumaa, wa huwal-’aliyyul-’azhiim.' }] };

// Tahlil yang dipakai berulang
const TAHLIL = 'لَا إِلَـهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ';
const TAHLIL_LATIN = 'Laa ilaaha illallaahu wahdahuu laa syariika lah, lahul-mulku wa lahul-hamdu wa huwa ’alaa kulli syai’in qadiir.';
const TAHLIL_ARTI = 'Tidak ada sesembahan yang berhak disembah selain Allah semata, tidak ada sekutu bagi-Nya. Milik-Nya kerajaan dan segala puji, dan Dia Mahakuasa atas segala sesuatu.';
const tahlil = kali => b(TAHLIL, TAHLIL_LATIN, TAHLIL_ARTI, kali);

const SHOLAT = [
  d([
    b('أَسْتَغْفِرُ اللهَ', 'Astaghfirullaah.', 'Aku memohon ampun kepada Allah.', 3),
    b('اَللَّهُمَّ أَنْتَ السَّلاَمُ، وَمِنْكَ السَّلاَمُ، تَبَارَكْتَ يَا ذَا الْجَلاَلِ وَاْلإِكْرَامِ', 'Allaahumma antas-salaam, wa minkas-salaam, tabaarakta yaa dzal-jalaali wal-ikraam.', 'Ya Allah, Engkaulah As-Salam (Yang Mahasejahtera), dari-Mu keselamatan. Mahaberkah Engkau, wahai Pemilik keagungan dan kemuliaan.'),
  ]),
  d([tahlil(), b('اَللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ', 'Allaahumma laa maani’a limaa a’thaita, wa laa mu’thiya limaa mana’ta, wa laa yanfa’u dzal-jaddi minkal-jadd.', 'Ya Allah, tidak ada yang dapat menghalangi apa yang Engkau berikan, tidak ada yang dapat memberi apa yang Engkau halangi, dan kekayaan tidak bermanfaat bagi pemiliknya di hadapan-Mu.')]),
  d([
    tahlil(),
    b('لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ', 'Laa haula wa laa quwwata illaa billaah.', 'Tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.'),
    b('لَا إِلَـهَ إِلَّا اللهُ، وَلَا نَعْبُدُ إِلَّا إِيَّاهُ، لَهُ النِّعْمَةُ وَلَهُ الْفَضْلُ وَلَهُ الثَّنَاءُ الْحَسَنُ', 'Laa ilaaha illallaah, wa laa na’budu illaa iyyaah, lahun-ni’matu wa lahul-fadhlu wa lahuts-tsanaa’ul-hasan.', 'Tidak ada sesembahan yang berhak disembah selain Allah, dan kami tidak menyembah selain kepada-Nya. Milik-Nya segala nikmat, karunia, dan pujian yang baik.'),
    b('لَا إِلَـهَ إِلَّا اللهُ مُخْلِصِيْنَ لَهُ الدِّيْنَ وَلَوْ كَرِهَ الْكَافِرُوْنَ', 'Laa ilaaha illallaahu mukhlishiina lahud-diin, wa lau karihal-kaafiruun.', 'Tidak ada sesembahan yang berhak disembah selain Allah, dengan memurnikan ibadah hanya kepada-Nya, walaupun orang-orang kafir tidak menyukai.'),
  ]),
  d([
    b('سُبْحَانَ اللهِ', 'Subhaanallaah.', 'Mahasuci Allah.', 33),
    b('اَلْحَمْدُ لِلَّهِ', 'Alhamdulillaah.', 'Segala puji bagi Allah.', 33),
    b('اَللهُ أَكْبَرُ', 'Allaahu akbar.', 'Allah Mahabesar.', 33),
    tahlil(),
  ]),
  ikhlas(), falaq(), nas(), kursi,
  d(b('لَا إِلَـهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِي وَيُمِيْتُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ', 'Laa ilaaha illallaahu wahdahuu laa syariika lah, lahul-mulku wa lahul-hamdu yuhyii wa yumiitu wa huwa ’alaa kulli syai’in qadiir.', 'Tidak ada sesembahan yang berhak disembah selain Allah semata, tidak ada sekutu bagi-Nya. Milik-Nya kerajaan dan segala puji. Dia yang menghidupkan dan mematikan, dan Dia Mahakuasa atas segala sesuatu.', 10), 'Dibaca sesudah sholat Maghrib dan Subuh'),
  d(b('اَللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', 'Allaahumma innii as’aluka ’ilman naafi’aa, wa rizqan thayyibaa, wa ’amalan mutaqabbalaa.', 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.'), 'Dibaca setelah sholat Subuh'),
];

// Doa setelah dzikir. Bagian dari Al-Qur'an diambil dari www/data (potong = [kata awal, batas akhir]).
const q = (surah, ayat, latin, potong) => ({ surah, ayat, latin, potong, kali: 1 });
const doa = (judul, ...bagian) => ({ judul, bagian, doa: true });
const DOA = [
  doa('Pujian kepada Allah',
    b('الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ، حَمْدًا شَاكِرِينَ، حَمْدًا نَاعِمِينَ، حَمْدًا يُوَافِي نِعَمَهُ وَيُكَافِئُ مَزِيدَهُ', 'Alhamdulillahi Rabbil ’alamin, hamdan syakirin, hamdan na’imin, hamdan yuwafi ni’amahu wa yukafi’u mazidah.', 'Segala puji bagi Allah, Tuhan seluruh alam, pujian orang yang bersyukur dan yang diberi nikmat, pujian yang sepadan dengan nikmat-Nya dan tambahannya.'),
    b('يَا رَبَّنَا لَكَ الْحَمْدُ كَمَا يَنْبَغِي لِجَلَالِ وَجْهِكَ وَعَظِيمِ سُلْطَانِكَ', 'Ya Rabbana, lakal-hamdu kama yanbaghi lijalali wajhika wa ’azimi sultanik.', 'Wahai Tuhan kami, bagi-Mu segala puji sebagaimana layaknya bagi kemuliaan wajah-Mu dan keagungan kekuasaan-Mu.')),
  doa('Shalawat', b('اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', 'Allahumma salli wa sallim ’ala nabiyyina Muhammad.', 'Ya Allah, limpahkanlah shalawat dan salam kepada Nabi kami Muhammad.')),
  doa('Dengan nama dan sifat-Nya', b('اللَّهُمَّ إِنِّي أَسْأَلُكَ بِأَنِّي أَشْهَدُ أَنَّكَ أَنْتَ اللَّهُ، لَا إِلَهَ إِلَّا أَنْتَ، الْأَحَدُ الصَّمَدُ، الَّذِي لَمْ يَلِدْ وَلَمْ يُولَدْ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ', 'Allahumma inni as’aluka bi-anni ashhadu annaka Antallah, la ilaha illa Anta, Al-Ahadus-Samad, alladzi lam yalid wa lam yulad wa lam yakun lahu kufuwan ahad.', 'Ya Allah, aku memohon kepada-Mu dengan persaksianku bahwa Engkaulah Allah, tiada tuhan selain Engkau, Yang Maha Esa, tempat bergantung, yang tidak beranak dan tidak diperanakkan, dan tidak ada sesuatu pun yang setara dengan-Nya.')),
  doa('Sayyidul Istighfar', b('اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', 'Allahumma Anta Rabbi, la ilaha illa Anta, khalaqtani wa ana ’abduka, wa ana ’ala ’ahdika wa wa’dika mastatha’tu, a’udzu bika min syarri ma shana’tu, abu’u laka bini’matika ’alayya, wa abu’u bidzanbi, faghfir li, fa innahu la yaghfirudz-dzunuba illa Anta.', 'Ya Allah, Engkau Tuhanku, tiada tuhan selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku memegang janji-Mu semampuku. Aku berlindung dari keburukan perbuatanku. Aku mengakui nikmat-Mu dan dosaku, maka ampunilah aku, karena tidak ada yang mengampuni dosa selain Engkau.')),
  doa('Doa Nabi Adam', q(7, 23, 'Rabbana zhalamna anfusana wa in lam taghfir lana wa tarhamna lanakunanna minal-khasirin.', [1, 12])),
  doa('Keselamatan agama dan hidup', b('اللَّهُمَّ إِنَّا نَسْأَلُكَ سَلَامَةً فِي الدِّينِ، وَعَافِيَةً فِي الْجَسَدِ، وَزِيَادَةً فِي الْعِلْمِ، وَبَرَكَةً فِي الرِّزْقِ', 'Allahumma inna nas’aluka salamatan fid-din, wa ’afiyatan fil-jasad, wa ziyadatan fil-’ilm, wa barakatan fir-rizq.', 'Ya Allah, kami memohon keselamatan dalam agama, kesehatan badan, tambahan ilmu, dan keberkahan rezeki.')),
  doa('Keluarga dan keturunan', q(25, 74, 'Rabbana hab lana min azwajina wa dzurriyyatina qurrata a’yunin waj’alna lil-muttaqina imama.', [2, 13])),
  doa('Kebaikan dunia dan akhirat', q(2, 201, 'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ’adzaban-nar.', [3, 14])),
  doa('Pertolongan dan ampunan', q(2, 286, 'Rabbana la tu’akhidzna in nasina aw akhta’na. Rabbana wa la tahmil ’alayna isran kama hamaltahu ’alalladzina min qablina. Rabbana wa la tuhammilna ma la taqata lana bih. Wa’fu ’anna, waghfir lana, warhamna. Anta mawlana fansurna ’alal-qawmil-kafirin.', [14, 54])),
  doa('Untuk kedua orang tua', b('اللَّهُمَّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', 'Allahummaghfir li wa liwalidayya warhamhuma kama rabbayani shaghira.', 'Ya Allah, ampunilah aku dan kedua orang tuaku, dan sayangilah mereka sebagaimana mereka mendidikku waktu kecil.')),
  doa('Untuk kaum muslimin', b('اللَّهُمَّ اغْفِرْ لِلْمُسْلِمِينَ وَالْمُسْلِمَاتِ، وَالْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ، الْأَحْيَاءِ مِنْهُمْ وَالْأَمْوَاتِ', 'Allahummaghfir lil-muslimina wal-muslimat, wal-mu’minina wal-mu’minat, al-ahya’i minhum wal-amwat.', 'Ya Allah, ampunilah kaum muslimin dan muslimat, mukminin dan mukminat, yang masih hidup maupun yang telah wafat.')),
  doa('Menghadapi kematian',
    b('وَتَوْبَةً قَبْلَ الْمَوْتِ، وَرَحْمَةً عِنْدَ الْمَوْتِ، وَمَغْفِرَةً بَعْدَ الْمَوْتِ', 'Wa tawbatan qablal-maut, wa rahmatan ’indal-maut, wa maghfiratan ba’dal-maut.', 'Dan tobat sebelum mati, rahmat ketika mati, serta ampunan sesudah mati.'),
    b('اللَّهُمَّ هَوِّنْ عَلَيْنَا فِي سَكَرَاتِ الْمَوْتِ، وَالنَّجَاةَ مِنَ النَّارِ، وَالْعَفْوَ عِنْدَ الْحِسَابِ', 'Allahumma hawwin ’alayna fi sakaratil-maut, wan-najata minan-nar, wal-’afwa ’indal-hisab.', 'Ya Allah, mudahkanlah kami saat sakaratul maut, (berilah) keselamatan dari neraka, dan ampunan saat perhitungan.')),
  doa('Surga dan perlindungan dari neraka',
    b('اللَّهُمَّ إِنِّي أَسْأَلُكَ الْجَنَّةَ وَأَعُوذُ بِكَ مِنَ النَّارِ', 'Allahumma inni as’alukal-jannah wa a’udzu bika minan-nar.', 'Ya Allah, aku memohon surga kepada-Mu dan berlindung kepada-Mu dari neraka.'),
    b('اللَّهُمَّ إِنَّا نَسْأَلُكَ الْجَنَّةَ وَنَعُوذُ بِكَ مِنَ النَّارِ', 'Allahumma inna nas’alukal-jannah wa na’udzu bika minan-nar.', 'Ya Allah, kami memohon surga kepada-Mu dan berlindung kepada-Mu dari neraka.', 3)),
  doa('Keteguhan iman', b('يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ', 'Ya Muqallibal-qulub, tsabbit qalbi ’ala dinik.', 'Wahai Yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.')),
  doa('Agar doa diterima', q(14, 40, 'Rabbana wa taqabbal du’a.', [6, 9])),
  doa('Penutup doa', q(37, 180, 'Subhana Rabbika Rabbil-’izzati ’amma yashifun.'), q(37, 181, 'Wa salamun ’alal-mursalin.'), q(37, 182, 'Walhamdulillahi Rabbil-’alamin.')),
];

// Pagi dan petang (urutan Hisnul Muslim)
const harian = petang => {
  const p = (pagi, sore) => petang ? sore : pagi;
  return [
    kursi, ikhlas(3), falaq(3), nas(3),
    d(b(
      `${p('أَصْبَحْنَا وَأَصْبَحَ', 'أَمْسَيْنَا وَأَمْسَى')} الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ. رَبِّ أَسْأَلُكَ خَيْرَ مَا فِيْ ${p('هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ', 'هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا')}، وَأَعُوْذُ بِكَ مِنْ شَرِّ مَا فِيْ ${p('هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ', 'هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا')}، رَبِّ أَعُوْذُ بِكَ مِنَ الْكَسَلِ وَسُوْءِ الْكِبَرِ، رَبِّ أَعُوْذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ`,
      `${p('Ashbahnaa wa ashbahal', 'Amsainaa wa amsal')}-mulku lillaah, walhamdu lillaah, laa ilaaha illallaahu wahdahuu laa syariika lah, lahul-mulku wa lahul-hamdu wa huwa ’alaa kulli syai’in qadiir. Rabbi as’aluka khaira maa fii ${p('haadzal-yaumi wa khaira maa ba’dah', 'haadzihil-lailati wa khaira maa ba’dahaa')}, wa a’uudzu bika min syarri maa fii ${p('haadzal-yaumi wa syarri maa ba’dah', 'haadzihil-lailati wa syarri maa ba’dahaa')}. Rabbi a’uudzu bika minal-kasali wa suu’il-kibar. Rabbi a’uudzu bika min ’adzaabin fin-naari wa ’adzaabin fil-qabr.`,
      `Kami memasuki waktu ${p('pagi', 'petang')} dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada sesembahan yang berhak disembah selain Allah semata. Wahai Rabbku, aku memohon kebaikan ${p('hari ini dan sesudahnya', 'malam ini dan sesudahnya')}, dan berlindung dari keburukannya. Aku berlindung dari kemalasan, keburukan di hari tua, siksa neraka, dan siksa kubur.`)),
    d(b(
      p('اَللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوْتُ، وَإِلَيْكَ النُّشُوْرُ', 'اَللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوْتُ، وَإِلَيْكَ الْمَصِيْرُ'),
      p('Allaahumma bika ashbahnaa, wa bika amsainaa, wa bika nahyaa, wa bika namuutu, wa ilaikan-nusyuur.', 'Allaahumma bika amsainaa, wa bika ashbahnaa, wa bika nahyaa, wa bika namuutu, wa ilaikal-mashiir.'),
      `Ya Allah, dengan rahmat-Mu kami memasuki waktu ${p('pagi', 'petang')}, dengan-Mu kami hidup dan mati, dan kepada-Mu ${p('kebangkitan', 'tempat kembali')}.`)),
    d(b('اَللَّهُمَّ أَنْتَ رَبِّيْ لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوْءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوْءُ بِذَنْبِيْ فَاغْفِرْ لِيْ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ', 'Allaahumma anta rabbii laa ilaaha illaa anta, khalaqtanii wa anaa ’abduk, wa anaa ’alaa ’ahdika wa wa’dika mastatha’tu, a’uudzu bika min syarri maa shana’tu, abuu’u laka bini’matika ’alayya, wa abuu’u bidzanbii faghfir lii fa innahuu laa yaghfirudz-dzunuuba illaa anta.', 'Ya Allah, Engkau Rabbku, tidak ada sesembahan selain Engkau. Engkau menciptakanku dan aku hamba-Mu. Aku memegang janji-Mu semampuku. Aku berlindung dari keburukan perbuatanku. Aku mengakui nikmat-Mu dan mengakui dosaku, maka ampunilah aku, karena tidak ada yang mengampuni dosa selain Engkau.'), 'Sayyidul Istighfar'),
    d(b('اَللَّهُمَّ عَافِنِيْ فِيْ بَدَنِيْ، اَللَّهُمَّ عَافِنِيْ فِيْ سَمْعِيْ، اَللَّهُمَّ عَافِنِيْ فِيْ بَصَرِيْ، لَا إِلَهَ إِلَّا أَنْتَ. اَللَّهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوْذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ', 'Allaahumma ’aafinii fii badanii, allaahumma ’aafinii fii sam’ii, allaahumma ’aafinii fii basharii, laa ilaaha illaa anta. Allaahumma innii a’uudzu bika minal-kufri wal-faqr, wa a’uudzu bika min ’adzaabil-qabr, laa ilaaha illaa anta.', 'Ya Allah, sehatkanlah badanku, pendengaranku, dan penglihatanku. Tidak ada sesembahan selain Engkau. Ya Allah, aku berlindung dari kekufuran, kefakiran, dan siksa kubur.', 3)),
    d(b('اَللَّهُمَّ إِنِّيْ أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اَللَّهُمَّ إِنِّيْ أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِيْ دِيْنِيْ وَدُنْيَايَ وَأَهْلِيْ وَمَالِيْ، اَللَّهُمَّ اسْتُرْ عَوْرَاتِيْ وَآمِنْ رَوْعَاتِيْ، اَللَّهُمَّ احْفَظْنِيْ مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِيْ، وَعَنْ يَمِيْنِيْ، وَعَنْ شِمَالِيْ، وَمِنْ فَوْقِيْ، وَأَعُوْذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِيْ', 'Allaahumma innii as’alukal-’afwa wal-’aafiyata fid-dunyaa wal-aakhirah. Allaahumma innii as’alukal-’afwa wal-’aafiyata fii diinii wa dunyaaya wa ahlii wa maalii. Allaahummastur ’auraatii wa aamin rau’aatii. Allaahummahfazhnii min baini yadayya, wa min khalfii, wa ’an yamiinii, wa ’an syimaalii, wa min fauqii, wa a’uudzu bi’azhamatika an ughtaala min tahtii.', 'Ya Allah, aku memohon ampunan dan keselamatan di dunia dan akhirat, dalam agamaku, duniaku, keluargaku, dan hartaku. Tutupilah aibku, tenteramkan rasa takutku, dan jagalah aku dari segala arah.')),
    d(b('اَللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيْكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوْذُ بِكَ مِنْ شَرِّ نَفْسِيْ، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِيْ سُوْءًا، أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ', 'Allaahumma ’aalimal-ghaibi wasy-syahaadah, faathiras-samaawaati wal-ardh, rabba kulli syai’in wa maliikah, asyhadu allaa ilaaha illaa anta, a’uudzu bika min syarri nafsii, wa min syarrisy-syaithaani wa syirkih, wa an aqtarifa ’alaa nafsii suu’an au ajurrahuu ilaa muslim.', 'Ya Allah, Yang Maha Mengetahui yang gaib dan nyata, Pencipta langit dan bumi, Rabb segala sesuatu. Aku bersaksi tidak ada sesembahan selain Engkau. Aku berlindung dari keburukan diriku, dari setan dan ajakan syiriknya, serta dari berbuat buruk kepada diriku atau kepada seorang muslim.')),
    d(b('بِسْمِ اللهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ', 'Bismillaahilladzii laa yadhurru ma’asmihii syai’un fil-ardhi wa laa fis-samaa’i wa huwas-samii’ul-’aliim.', 'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi dan di langit yang dapat membahayakan. Dia Maha Mendengar lagi Maha Mengetahui.', 3)),
    d(b('رَضِيْتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِيْنًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا', 'Radhiitu billaahi rabbaa, wa bil-islaami diinaa, wa bimuhammadin shallallaahu ’alaihi wa sallama nabiyyaa.', 'Aku ridha Allah sebagai Rabb, Islam sebagai agama, dan Muhammad shallallahu ’alaihi wasallam sebagai nabi.', 3)),
    d(b('يَا حَيُّ يَا قَيُّوْمُ بِرَحْمَتِكَ أَسْتَغِيْثُ، أَصْلِحْ لِيْ شَأْنِيْ كُلَّهُ، وَلَا تَكِلْنِيْ إِلَى نَفْسِيْ طَرْفَةَ عَيْنٍ', 'Yaa hayyu yaa qayyuumu birahmatika astaghiits, ashlih lii sya’nii kullah, wa laa takilnii ilaa nafsii tharfata ’ain.', 'Wahai Yang Mahahidup, Yang Maha Berdiri Sendiri, dengan rahmat-Mu aku memohon pertolongan. Perbaikilah seluruh urusanku, dan jangan serahkan aku kepada diriku sendiri walau sekejap mata.')),
    d(b(`${p('أَصْبَحْنَا', 'أَمْسَيْنَا')} عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِيْنِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِيْنَا إِبْرَاهِيْمَ حَنِيْفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِيْنَ`, `${p('Ashbahnaa', 'Amsainaa')} ’alaa fithratil-islaam, wa ’alaa kalimatil-ikhlaash, wa ’alaa diini nabiyyinaa muhammadin shallallaahu ’alaihi wa sallam, wa ’alaa millati abiinaa ibraahiima haniifam muslimaw wa maa kaana minal-musyrikiin.`, `Di waktu ${p('pagi', 'petang')} kami berada di atas fitrah Islam, kalimat ikhlas, agama Nabi kami Muhammad shallallahu ’alaihi wasallam, dan ajaran bapak kami Ibrahim yang lurus, dan ia bukan termasuk orang musyrik.`)),
    d(tahlil(10)),
    d(b('سُبْحَانَ اللهِ وَبِحَمْدِهِ', 'Subhaanallaahi wa bihamdih.', 'Mahasuci Allah dan segala puji bagi-Nya.', 100)),
    ...(petang ? [
      d(b('أَعُوْذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', 'A’uudzu bikalimaatillaahit-taammaati min syarri maa khalaq.', 'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan makhluk yang Dia ciptakan.', 3)),
    ] : [
      d(b('سُبْحَانَ اللهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', 'Subhaanallaahi wa bihamdih, ’adada khalqih, wa ridhaa nafsih, wa zinata ’arsyih, wa midaada kalimaatih.', 'Mahasuci Allah dan segala puji bagi-Nya sebanyak makhluk-Nya, sejauh keridhaan-Nya, seberat ’Arsy-Nya, dan sebanyak tinta kalimat-Nya.', 3)),
      d(b('اَللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا', 'Allaahumma innii as’aluka ’ilman naafi’aa, wa rizqan thayyibaa, wa ’amalan mutaqabbalaa.', 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.')),
    ]),
    d(b('أَسْتَغْفِرُ اللهَ وَأَتُوْبُ إِلَيْهِ', 'Astaghfirullaaha wa atuubu ilaih.', 'Aku memohon ampun kepada Allah dan bertobat kepada-Nya.', 100)),
    d(b('اَللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', 'Allaahumma shalli wa sallim ’alaa nabiyyinaa muhammad.', 'Ya Allah, limpahkanlah shalawat dan salam kepada Nabi kami Muhammad.', 10)),
  ];
};

export const KUMPULAN = {
  sholat: { judul: 'Setelah Sholat', ket: 'Sesudah sholat fardhu', ikon: '🕌', warna: '#1fa855', daftar: [...SHOLAT, ...DOA] },
  pagi: { judul: 'Dzikir Pagi', ket: 'Setelah Subuh hingga terbit matahari', ikon: '🌅', warna: '#ff9f0a', daftar: harian(false) },
  petang: { judul: 'Dzikir Petang', ket: 'Setelah Ashar hingga Maghrib', ikon: '🌙', warna: '#5e5ce6', daftar: harian(true) },
};
