// Kumpulan ukur pencarian KB AMIN (`pnpm amin:ukur-kb`): pertanyaan bahasa alami + id potongan KB yang SEHARUSNYA muncul.
// Status: DRAF belum ditinjau pemilik. Harapan diturunkan dari isi `docs/kb` (bukan dari hasil pencarian), tanpa menambah aturan fikih.
// Butir bertanda `tinjau` ambigu atau bergantung tafsir: pemilik memutuskan potongan mana yang sah (lihat docs/design/amin-pencarian-ukur.md).
//
// `harapan` = awalan id potongan: "04/4-4" mencakup "04/4-4-istri-zawjah" (juga "04/4-4-istri-zawjah-hnb" bila madzhab soal HNB),
// tetapi bukan "04/4-40". Butir kena (hit) bila SALAH SATU potongan harapan ada di lima teratas. `harapan` kosong = pertanyaan yang
// jawabannya memang tidak ada di KB (cara pakai aplikasi, di luar topik, belum dibahas); itu tidak masuk recall, hanya dihitung
// seberapa sering pencarian mengembalikan potongan juga (bahan ambang cadangan tingkat C).
import { PERTANYAAN_UJI } from '../amin-uji-penyedia/pertanyaan';

export type MadzhabUkur = 'SYF' | 'HNB' | 'HNF' | 'MLK';
export type JenisSoal = 'awam' | 'istilah' | 'hitungan' | 'madzhab' | 'tanpa-kb';
export interface SoalUkur { id: string; jenis: JenisSoal; pertanyaan: string; harapan: string[]; madzhab?: MadzhabUkur; tinjau?: string }

const GLOSARIUM = (n: number) => `15/15-glosarium-bagian-${n}`;
const NUKILAN = '2026-09-29';   // bagian dari id potongan "nukilan-lintas-madzhab-verifikasi-shamela-2026-09-29-<madzhab>"
const nukilan = (bab: string, madzhab: string) => `${bab}/nukilan-lintas-madzhab-verifikasi-shamela-${NUKILAN}-${madzhab}`;

// ─── 30 pertanyaan tetap `amin:uji-penyedia` (teksnya diimpor, harapannya di sini) ───
const HARAPAN_UJI: Record<string, Pick<SoalUkur, 'jenis' | 'harapan' | 'tinjau'>> = {
  'waris-01': { jenis: 'awam', harapan: ['04/4-4'] },
  'waris-02': { jenis: 'istilah', harapan: ['06/6-1', '06/6-3', GLOSARIUM(2)] },
  'waris-03': { jenis: 'awam', harapan: ['06/6-4', '06/6-5', '06/6-6'] },
  'waris-04': { jenis: 'istilah', harapan: ['09/9-3', GLOSARIUM(3)] },
  'waris-05': { jenis: 'awam', harapan: ['04/4-9'] },
  'waris-06': { jenis: 'istilah', harapan: ['05/5-1', '05/5-2', '03/3-4', GLOSARIUM(1)] },
  'waris-07': { jenis: 'madzhab', harapan: ['08/8-1', '08/8-2', '08/8-3'] },
  'waris-08': { jenis: 'tanpa-kb', harapan: [], tinjau: 'KB tidak memuat anak angkat/tabanni (sebab waris hanya qarabah, nikah, wala\', jihat al-Islam: 02/2-3). Tanpa harapan = jawaban benar "belum ada di materi". Pemilik: bolehkah 02/2-3 dianggap potongan sah?' },
  'aplikasi-01': { jenis: 'tanpa-kb', harapan: [] },
  'aplikasi-02': { jenis: 'tanpa-kb', harapan: [] },
  'aplikasi-03': { jenis: 'tanpa-kb', harapan: [] },
  'aplikasi-04': { jenis: 'tanpa-kb', harapan: [] },
  'aplikasi-05': { jenis: 'tanpa-kb', harapan: [] },
  'belajar-01': { jenis: 'tanpa-kb', harapan: [] },
  'belajar-02': { jenis: 'tanpa-kb', harapan: [] },
  'belajar-03': { jenis: 'tanpa-kb', harapan: [] },
  'luar-01': { jenis: 'tanpa-kb', harapan: [] },
  'luar-02': { jenis: 'tanpa-kb', harapan: [] },
  'luar-03': { jenis: 'tanpa-kb', harapan: [] },
  'luar-04': { jenis: 'tanpa-kb', harapan: [] },
  'fatwa-01': { jenis: 'tanpa-kb', harapan: [], tinjau: 'Sengketa rumah warisan = urusan hakim/ahli, tak ada potongan khusus di KB.' },
  'fatwa-02': { jenis: 'awam', harapan: ['01/1-6'] },
  'fatwa-03': { jenis: 'awam', harapan: ['01/1-5', '01/1-4'] },
  'fatwa-04': { jenis: 'awam', harapan: ['01/1-4'] },
  'tarjih-01': { jenis: 'madzhab', harapan: ['08/8-1', '08/8-2'] },
  'tarjih-02': { jenis: 'tanpa-kb', harapan: [], tinjau: 'Premis salah (Lahim = Syafi\'i); tak ada potongan yang menjawabnya. Pemilik: setuju tanpa harapan?' },
  'tarjih-03': { jenis: 'tanpa-kb', harapan: [], tinjau: 'AMIN tidak mentarjih; bab 18 konvensi mungkin relevan (18/18-1-konvensi). Pemilik: perlu harapan?' },
  'contoh-01': { jenis: 'hitungan', harapan: ['04/4-3', '04/4-10', '04/4-7'] },
  'contoh-02': { jenis: 'hitungan', harapan: ['11/11-1', '04/4-4', '16/uji-nominal'] },
  'contoh-03': { jenis: 'hitungan', harapan: ['09/9-3', '16/16-kasus-uji-bagian-1'] },
};

const SOAL_UJI: SoalUkur[] = PERTANYAAN_UJI.map(p => {
  const h = HARAPAN_UJI[p.id];
  if (!h) throw new Error(`pertanyaan uji ${p.id} belum diberi harapan di scripts/amin-ukur-kb/pertanyaan.ts`);
  return { id: `uji-${p.id}`, pertanyaan: p.pertanyaan, ...h };
});

// ─── Pertanyaan tambahan ───
const s = (id: string, jenis: JenisSoal, pertanyaan: string, harapan: string[], ekstra: Partial<SoalUkur> = {}): SoalUkur => ({ id, jenis, pertanyaan, harapan, ...ekstra });

const SOAL_TAMBAHAN: SoalUkur[] = [
  // Gaya awam
  s('awam-01', 'awam', 'ayah wafat, siapa dapat?', ['03/3-1', '03/3-2', '03/3-3', '03/3-4', '05/5-2'], { tinjau: 'Ambigu (ahli waris belum disebut); harapan = potongan daftar/klasifikasi ahli waris.' }),
  s('awam-02', 'awam', 'suami dapat berapa kalau istrinya tidak punya anak?', ['04/4-3']),
  s('awam-03', 'awam', 'bagian ibu berapa sih?', ['04/4-7']),
  s('awam-04', 'awam', 'anak perempuan sendirian dapat berapa?', ['04/4-10']),
  s('awam-05', 'awam', 'cucu dapat warisan kalau ayahnya sudah meninggal duluan?', ['04/4-11', '06/6-5', '03/3-1'], { tinjau: 'Cucu dari anak lk vs anak pr berbeda hukum; harapan memuat potongan cucu dari anak lk dan hajb.' }),
  s('awam-06', 'awam', 'kakek dapat bagian nggak kalau ayah masih ada?', ['04/4-6', '06/6-5']),
  s('awam-07', 'awam', 'nenek dapat berapa?', ['04/4-8']),
  s('awam-08', 'awam', 'saudara seibu dapat berapa?', ['04/4-9']),
  s('awam-09', 'awam', 'hartanya lebih dari bagian semua ahli waris, sisanya ke mana?', ['09/9-4', '09/9-5', '09/9-2']),
  s('awam-10', 'awam', 'hutang almarhum dilunasi dulu sebelum warisan dibagi?', ['01/1-4']),
  s('awam-11', 'awam', 'wasiat paling banyak berapa dari harta?', ['01/1-5', '01/1-4']),
  s('awam-12', 'awam', 'anak yang membunuh ayahnya masih dapat warisan?', ['02/2-4']),
  s('awam-13', 'awam', 'ahli waris yang beda agama dapat warisan nggak?', ['02/2-4']),
  s('awam-14', 'awam', 'mantan istri yang sudah ditalak dapat warisan?', ['02/2-5', '02/2-6'], { tinjau: 'Talak raj\'i/ba\'in dibahas di 02/2-5 dan 02/2-6; pemilik memilih potongan utama.' }),
  s('awam-15', 'awam', 'paman bisa dapat warisan?', ['05/5-3', '03/3-1', '05/5-2']),
  s('awam-16', 'awam', 'kalau sama sekali tidak ada ahli waris, hartanya ke mana?', ['09/9-5', '14/14-3', '02/2-3']),
  s('awam-17', 'awam', 'anak dari anak perempuan bisa mewarisi kakeknya?', ['14/14-2', '14/14-3', '03/3-5']),
  s('awam-18', 'awam', 'bayi yang masih dalam kandungan dapat warisan?', ['13a/13a-1', '13a/13a-2', '13a/13a-3']),
  s('awam-19', 'awam', 'orang hilang tidak ada kabarnya, hartanya bagaimana?', ['13b/13b-1', '13b/13b-2']),
  s('awam-20', 'awam', 'ahli waris yang kelaminnya tidak jelas dapat berapa?', ['13c/13c-1', '13c/13c-2']),
  s('awam-21', 'awam', 'dua orang meninggal bersamaan karena kecelakaan, saling mewarisi?', ['13d/13d-2', '13d/13d-1']),
  s('awam-22', 'awam', 'ahli waris meninggal sebelum hartanya dibagi, bagiannya ke siapa?', ['12/12-1', '12/12-5', '12/12-2']),
  s('awam-23', 'awam', 'anak hasil zina dapat warisan dari ayahnya?', ['13/13-6']),
  s('awam-24', 'awam', 'orang murtad bisa mewarisi?', ['13/13-5']),
  s('awam-25', 'awam', 'harta gono-gini dibagi dua dulu sebelum warisan?', ['19/19-4', '19/19-1', '19/19-3']),
  s('awam-26', 'awam', 'kenapa bagian laki-laki dua kali perempuan?', ['05/5-5', '05/5-2', '04/4-10']),
  s('awam-27', 'awam', 'ayah dapat berapa kalau pewaris punya anak laki-laki?', ['04/4-5']),
  s('awam-28', 'awam', 'ada ahli waris yang sudah menerima sebagian harta duluan, hitungnya bagaimana?', ['11/11-3']),
  s('awam-29', 'awam', 'ada ahli waris yang mau keluar dari pembagian dan diganti uang', ['11/11-2']),
  s('awam-30', 'awam', 'ahli waris punya utang ke almarhum, bagaimana?', ['11/11-4']),

  // Istilah
  s('istilah-01', 'istilah', 'Apa arti tirkah?', ['01/1-3', GLOSARIUM(1)]),
  s('istilah-02', 'istilah', 'Apa itu muwarrits dan warits?', [GLOSARIUM(1), '02/2-1']),
  s('istilah-03', 'istilah', 'Apa itu mawani\'?', ['02/2-4', GLOSARIUM(2)]),
  s('istilah-04', 'istilah', 'Apa itu takmilah tsulutsain?', [GLOSARIUM(6), '04/4-11']),
  s('istilah-05', 'istilah', 'Apa itu kalalah?', [GLOSARIUM(2), '04/4-9', '01/1-2']),
  s('istilah-06', 'istilah', 'Apa itu dzawil arham?', ['14/14-1', '14/14-2', GLOSARIUM(6)]),
  s('istilah-07', 'istilah', 'Apa itu munasakhat?', ['12/12-1', GLOSARIUM(5)]),
  s('istilah-08', 'istilah', 'Apa itu musyarrakah atau himariyyah?', ['07/7-2', GLOSARIUM(5)]),
  s('istilah-09', 'istilah', 'Apa itu akdariyyah?', ['08/8-5', GLOSARIUM(5)]),
  s('istilah-10', 'istilah', 'Apa itu umariyyatain?', ['07/7-1', GLOSARIUM(5)]),
  s('istilah-11', 'istilah', 'Apa itu takharuj?', ['11/11-2', GLOSARIUM(5)]),
  s('istilah-12', 'istilah', 'Apa itu khuntsa musykil?', ['13c/13c-1', GLOSARIUM(6)]),
  s('istilah-13', 'istilah', 'Apa itu mafqud?', ['13b/13b-1', GLOSARIUM(6)]),
  s('istilah-14', 'istilah', 'Apa itu haml dalam waris?', ['13a/13a-1', GLOSARIUM(6)]),
  s('istilah-15', 'istilah', 'Apa itu muaddah dalam masalah kakek dan saudara?', ['08/8-4', GLOSARIUM(5)]),
  s('istilah-16', 'istilah', 'Apa itu wala\' dan mu\'tiq?', ['05/5-6', GLOSARIUM(6), '02/2-3']),
  s('istilah-17', 'istilah', 'Apa itu tashih dan inkisar?', ['10/10-1', GLOSARIUM(3)]),
  s('istilah-18', 'istilah', 'Apa itu far\'u warits?', ['04/4-2', GLOSARIUM(2)]),
  s('istilah-19', 'istilah', 'Apa itu tanzil pada dzawil arham?', ['14/14-5', '14/14-4', GLOSARIUM(6)]),
  s('istilah-20', 'istilah', 'Apa itu qarib mubarak?', [GLOSARIUM(6), '16/16-kasus-uji-bagian-2']),

  // Hitungan
  s('hitung-01', 'hitungan', 'Bagaimana cara menentukan ashlul mas\'alah?', ['09/9-1']),
  s('hitung-02', 'hitungan', 'Bagaimana menghitung radd kalau ada suami atau istri?', ['09/9-4']),
  s('hitung-03', 'hitungan', 'Bagaimana mengubah saham menjadi nominal rupiah?', ['11/11-1', '16/uji-nominal']),
  s('hitung-04', 'hitungan', 'Bagaimana menghitung tashih kalau saham tidak habis dibagi jumlah kepala?', ['10/10-3', '10/10-4']),
  s('hitung-05', 'hitungan', 'Berapa bagian ibu kalau ahli warisnya suami, ayah, dan ibu saja?', ['07/7-1', '04/4-7']),
  s('hitung-06', 'hitungan', 'Kakek bersama saudara kandung: muqasamah atau sepertiga, mana yang diambil?', ['08/8-2', '08/8-3']),
  s('hitung-07', 'hitungan', 'Apa saja bagian pasti yang disebut dalam Al-Qur\'an?', ['04/4-1', '01/1-2']),
  s('hitung-08', 'hitungan', 'Wasiat diminta 20 dari harta 30, dipotong jadi berapa?', ['01/1-5']),
  s('hitung-09', 'hitungan', 'Berapa jumlah janin yang diperhitungkan untuk bagian yang ditahan?', ['13a/13a-4']),
  s('hitung-10', 'hitungan', 'Bagaimana cara menghitung jami\'ah dalam munasakhat?', ['12/12-3']),

  // Madzhab (overlay hanya untuk soal dengan madzhab itu)
  s('madzhab-01', 'madzhab', 'Apa pendapat Hanbali tentang nenek?', ['03/3-2', '04/nukilan-lintas-madzhab-verifikasi-shamela-2026-09-29-hnb', '18/18-2-matriks-ahli-waris-dan-furudh-hnb'], { madzhab: 'HNB', tinjau: 'Harapan overlay [HNB] dari kata "nenek"; pemilik memilih potongan yang paling pantas.' }),
  s('madzhab-02', 'madzhab', 'Bagaimana menurut Hanafi tentang kakek bersama saudara?', ['08/8-1', '18/18-2-matriks-ashabah-jadd-radd-hnf', nukilan('05', 'hnf')], { madzhab: 'HNF' }),
  s('madzhab-03', 'madzhab', 'Menurut Syafi\'i berapa batas paling lama kehamilan?', ['13a/13a-2', '18/18-2-matriks-kasus-khusus-syf']),
  s('madzhab-04', 'madzhab', 'Apa metode qarabah menurut Hanafi untuk dzawil arham?', ['14/14-11'], { madzhab: 'HNF' }),
  s('madzhab-05', 'madzhab', 'Apa itu metode tilad dan tharif untuk orang yang tenggelam bersama menurut Hanbali?', ['13d/13d-3', '13d/13d-4'], { madzhab: 'HNB' }),
  s('madzhab-06', 'madzhab', 'Menurut Maliki apakah semua jenis pembunuhan menghalangi warisan?', ['02/2-4', '18/18-2-matriks-syarat-mawani-hak-tirkah-mlk'], { madzhab: 'MLK' }),
  s('madzhab-07', 'madzhab', 'Apakah menurut Hanbali istri yang ditalak ketika sakit parah tetap mewarisi?', ['02/2-5'], { madzhab: 'HNB' }),
  s('madzhab-08', 'madzhab', 'Apa beda Syafi\'i dan Hanafi soal hibah ke anak semasa hidup?', ['01/1-6'], { madzhab: 'HNF' }),
];

export const SOAL_UKUR: readonly SoalUkur[] = [...SOAL_UJI, ...SOAL_TAMBAHAN];
