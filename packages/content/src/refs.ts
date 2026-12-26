/// <reference path="./raw.d.ts" />
// Rujukan fikih diambil langsung dari tabel "Dasar dan Rujukan" tiap bab KB (tidak disalin manual):
//   1. bacaRujukan         → baris R01-1, R04-2, ... dari markdown tiap bab
//   2. bacaPerluVerifikasi → kode yang masih ditandai di bab 17.4
//   3. bacaAyat            → teks ayat dari bab 1.2
//   4. dalilUntuk          → gabungan ketiganya untuk ditampilkan di bawah tiap baris penjelasan
import bab01 from '../../../docs/kb/01_pendahuluan_dan_tirkah.md?raw';
import bab02 from '../../../docs/kb/02_asas_kewarisan.md?raw';
import bab03 from '../../../docs/kb/03_daftar_ahli_waris.md?raw';
import bab04 from '../../../docs/kb/04_ashabul_furudh.md?raw';
import bab05 from '../../../docs/kb/05_ashabah.md?raw';
import bab06 from '../../../docs/kb/06_hajb.md?raw';
import bab07 from '../../../docs/kb/07_masalah_khusus_furudh.md?raw';
import bab08 from '../../../docs/kb/08_jadd_wal_ikhwah.md?raw';
import bab09 from '../../../docs/kb/09_hisab_ashl_aul_radd.md?raw';
import bab10 from '../../../docs/kb/10_tashih.md?raw';
import bab11 from '../../../docs/kb/11_qismah_dan_takharuj.md?raw';
import bab12 from '../../../docs/kb/12_munasakhat.md?raw';
import bab13 from '../../../docs/kb/13_kasus_khusus.md?raw';
import bab13a from '../../../docs/kb/13a_haml.md?raw';
import bab13b from '../../../docs/kb/13b_mafqud.md?raw';
import bab13c from '../../../docs/kb/13c_khuntsa.md?raw';
import bab13d from '../../../docs/kb/13d_gharqa.md?raw';
import bab14 from '../../../docs/kb/14_dzawil_arham.md?raw';
import bab16 from '../../../docs/kb/16_kasus_uji.md?raw';
import bab17 from '../../../docs/kb/17_daftar_rujukan.md?raw';
import bab18 from '../../../docs/kb/18_matriks_khilaf.md?raw';
// Bab 19 (harta pasangan) belum pernah diimpor: akibatnya kode R19-x ditolak pemeriksa materi
// meski sah di tabel "Dasar dan Rujukan" bab 19 [R19-5]. Keputusan pemilik 2026-12-01 (G-Luar).
import bab19 from '../../../docs/kb/19_harta_pasangan.md?raw';

/** Kode jenis dalil KB (bab 00 konvensi 3). */
export type JenisDalil = 'Q' | 'H' | 'A' | 'IJ' | 'RDH' | 'KH';

export interface RujukanTerbaca {
  kode: string;
  bab: number;
  klaim: string;
  /** Isi kolom Jenis apa adanya, mis. "Q + RDH", "H (dha'if)", "—". */
  jenis: string;
  daftarJenis: JenisDalil[];
  sumber: string;
  kutipan: string;
  /** Teks dalam «…» dari kolom Kutipan — teks Arab dari KB, bukan dari luar. */
  arab: string[];
}

export interface EntriRujukan extends RujukanTerbaca {
  /** 'perluVerifikasi' bila tercantum di tabel bab 17.4. */
  status: 'terverifikasi' | 'perluVerifikasi';
  dhaif: boolean;
  /** Token tautan (shamela/hadits/quran/islamqa) yang ditemukan di kolom Sumber, bab 00 konvensi 5 & bab 17.1. */
  tautan: TautanRujukan[];
}

// ─── Token tautan rujukan (bab 00 konvensi 5, bab 17.1) ───────────────────────

export type JenisTautan = 'shamela' | 'hadits' | 'quran' | 'islamqa';

export interface TautanRujukan {
  jenis: JenisTautan;
  url: string;
  label: string;
}

/** Slug koleksi hadits di sunnah.com yang dikenal (bab 17.1). */
const KOLEKSI_HADITS = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'ahmad', 'malik'];

/** Uraikan satu token tautan (mis. "shamela:5423/5974") menjadi jenis, URL, dan label. Token salah = throw. */
export function uraiTokenTautan(token: string): TautanRujukan {
  const pemisah = token.indexOf(':');
  const jenis = pemisah === -1 ? token : token.slice(0, pemisah);
  const sisa = pemisah === -1 ? '' : token.slice(pemisah + 1);
  if (jenis === 'shamela') {
    const cocok = /^(\d+)\/(\d+)$/.exec(sisa);
    if (!cocok) throw new Error(`Token shamela tidak valid: "${token}"`);
    return { jenis, url: `https://shamela.ws/book/${cocok[1]}/${cocok[2]}`, label: token };
  }
  if (jenis === 'hadits') {
    const cocok = /^([a-z]+):(\d+)$/.exec(sisa);
    if (!cocok || !KOLEKSI_HADITS.includes(cocok[1]!)) throw new Error(`Token hadits tidak valid: "${token}"`);
    return { jenis, url: `https://sunnah.com/${cocok[1]}:${cocok[2]}`, label: token };
  }
  if (jenis === 'quran') {
    const cocok = /^(\d{1,3}):(\d+)(?:-(\d+))?$/.exec(sisa);
    if (!cocok) throw new Error(`Token quran tidak valid: "${token}"`);
    const url = cocok[3] !== undefined
      ? `https://quran.com/${cocok[1]}/${cocok[2]}-${cocok[3]}` : `https://quran.com/${cocok[1]}/${cocok[2]}`;
    return { jenis, url, label: token };
  }
  if (jenis === 'islamqa') {
    const cocok = /^(\d+)$/.exec(sisa);
    if (!cocok) throw new Error(`Token islamqa tidak valid: "${token}"`);
    return { jenis, url: `https://islamqa.info/ar/answers/${cocok[1]}`, label: token };
  }
  throw new Error(`Jenis token tautan tidak dikenal: "${token}"`);
}

/** Cari semua token tautan (shamela:/hadits:/quran:/islamqa:) di sebuah teks, mis. kolom Sumber. */
export function uraiTautan(teks: string): TautanRujukan[] {
  return [...teks.matchAll(/\b(?:shamela|hadits|quran|islamqa):\S+/g)]
    .map(cocok => uraiTokenTautan(cocok[0].replace(/[.,;)\]]+$/, '')));
}

const JENIS_DALIL: JenisDalil[] = ['Q', 'H', 'A', 'IJ', 'RDH', 'KH'];
const sel = (baris: string) => baris.split('|').slice(1, -1).map(isi => isi.trim());

/** Baris tabel di bagian "## Dasar dan Rujukan" sebuah bab (sampai judul `##` berikutnya). */
export function bacaRujukan(teksMarkdown: string, bab: number): RujukanTerbaca[] {
  const refs: RujukanTerbaca[] = [];
  let diDalamBagian = false;
  for (const baris of teksMarkdown.split('\n')) {
    if (baris.startsWith('## ')) diDalamBagian = baris.startsWith('## Dasar dan Rujukan');
    if (!diDalamBagian || !/^\| R\d{2}-\d+ /.test(baris)) continue;
    const [kode = '', klaim = '', jenis = '', sumberTertulis = '', kutipan = ''] = sel(baris);
    // "Idem" / "Idem, far'" di KB = sumber sama dengan baris di atasnya.
    const sumber = sumberTertulis.startsWith('Idem') && refs.length > 0
      ? refs[refs.length - 1]!.sumber + sumberTertulis.slice('Idem'.length) : sumberTertulis;
    const daftarJenis = jenis.split('+').map(kodeJenis => kodeJenis.trim().split(/[\s(]/)[0] as JenisDalil).filter(kodeJenis => JENIS_DALIL.includes(kodeJenis));
    const arab = [...kutipan.matchAll(/«([^»]*)»/g)].map(hasilCocok => hasilCocok[1]!);
    refs.push({ kode, bab, klaim, jenis, daftarJenis, sumber, kutipan, arab });
  }
  return refs;
}

/** Sel tiap baris tabel di bagian `## <awalanJudul>…` sampai judul `##` berikutnya, tanpa baris kepala & pemisah. */
export function barisTabelBagian(teksMarkdown: string, awalanJudul: string): string[][] {
  let diDalamBagian = false;
  const daftarBaris: string[][] = [];
  let sudahLewatKepala = false;
  for (const baris of teksMarkdown.split('\n')) {
    if (baris.startsWith('## ')) { diDalamBagian = baris.startsWith(`## ${awalanJudul}`); sudahLewatKepala = false; }
    if (!diDalamBagian || !baris.startsWith('|')) continue;
    if (/^\|[\s|:-]+\|$/.test(baris)) { sudahLewatKepala = true; continue; }
    if (sudahLewatKepala) daftarBaris.push(sel(baris));
  }
  return daftarBaris;
}

/** Kode di tabel bab 17.4 ("Titik yang Masih Ditandai [perlu verifikasi lanjut]"). */
export const bacaPerluVerifikasi = (teksMarkdown: string): string[] =>
  barisTabelBagian(teksMarkdown, '17.4').map(([kode = '']) => kode).filter(kode => /^R\d{2}-\d+$/.test(kode));

export interface Keberlakuan { token: string; hanbali: boolean; hanafi: boolean; maliki: boolean; dasar: string }

/** Tabel bab 18.4: token engine yang berlaku untuk tiap madzhab non-[SYF]. */
export const bacaKeberlakuan = (teksMarkdown: string): Keberlakuan[] =>
  barisTabelBagian(teksMarkdown, '18.4')
    .filter(([token = '']) => /^R\d{2}[a-d]?-\d+$/.test(token))
    .map(([token = '', hanbali = '', hanafi = '', maliki = '', dasar = '']) => ({
      token, hanbali: hanbali === 'ya', hanafi: hanafi === 'ya', maliki: maliki === 'ya', dasar,
    }));

export const KEBERLAKUAN: Keberlakuan[] = bacaKeberlakuan(bab18);

type Ruleset = 'syafii' | 'hanbali' | 'hanafi' | 'maliki';

export interface TitikKhilaf {
  kode: string; titik: string; bab: string;
  sel: Record<Ruleset, string>;
  tautan: Record<Ruleset, TautanRujukan[]>;
}

/** Baris matriks bab 18.2 (beberapa sub-tabel ###; baris kepala ulang tersaring oleh pola kode). */
export const MATRIKS_KHILAF: TitikKhilaf[] = barisTabelBagian(bab18, '18.2')
  .filter(([kode = '']) => /^K\d{2}[a-d]?-\d+$/.test(kode))
  .map(([kode = '', titik = '', syafii = '', hanbali = '', hanafi = '', maliki = '', bab = '']) => {
    const sel = { syafii, hanbali, hanafi, maliki };
    const tautan = { syafii: uraiTautan(syafii), hanbali: uraiTautan(hanbali), hanafi: uraiTautan(hanafi), maliki: uraiTautan(maliki) };
    return { kode, titik, bab, sel, tautan };
  });

const titikMenurutKode = new Map(MATRIKS_KHILAF.map(titik => [titik.kode, titik]));
export const cariTitikKhilaf = (kode: string): TitikKhilaf | undefined => titikMenurutKode.get(kode);

const DAFTAR_BAB: Array<[number, string]> = [
  [1, bab01], [2, bab02], [3, bab03], [4, bab04], [5, bab05], [6, bab06], [7, bab07], [8, bab08],
  [9, bab09], [10, bab10], [11, bab11], [12, bab12],
  // Bab 13 dipecah ke 13a–d; digabung agar kode R13-x tetap satu bab dan judulnya dari berkas induk.
  [13, [bab13, bab13a, bab13b, bab13c, bab13d].join('\n')], [14, bab14], [16, bab16], [19, bab19],
];
const perluVerifikasi = new Set(bacaPerluVerifikasi(bab17));

/** Judul bab dari frontmatter `judul:` tiap berkas KB. */
export const JUDUL_BAB: Record<number, string> = Object.fromEntries(
  DAFTAR_BAB.map(([bab, teksBab]) => [bab, /^judul: (.+)$/m.exec(teksBab)?.[1] ?? `Bab ${bab}`]),
);

// ─── Daftar pustaka (KB bab 17) ───────────────────────────────────────────────

export interface Kitab { kode: string; judul: string; penulis: string; keterangan: string }
export interface Hadits { hadits: string; takhrij: string; status: string }
export interface TitikDikaji { kode: string; topik: string; yangDibutuhkan: string }

const tanpaMiring = (teks: string) => teks.replace(/\*/g, '');
export const DAFTAR_KITAB: Kitab[] = barisTabelBagian(bab17, '17.2')
  .map(([kode = '', judul = '', penulis = '', keterangan = '']) => ({ kode, judul: tanpaMiring(judul), penulis, keterangan }));
export const DAFTAR_HADITS: Hadits[] = barisTabelBagian(bab17, '17.3')
  .map(([hadits = '', takhrij = '', status = '']) => ({ hadits, takhrij, status }));
export const TITIK_DIKAJI: TitikDikaji[] = barisTabelBagian(bab17, '17.4')
  .map(([kode = '', topik = '', yangDibutuhkan = '']) => ({ kode, topik, yangDibutuhkan }));

export const RUJUKAN: EntriRujukan[] = DAFTAR_BAB.flatMap(([bab, teksBab]) => bacaRujukan(teksBab, bab)).map(rujukan => ({
  ...rujukan,
  status: perluVerifikasi.has(rujukan.kode) ? 'perluVerifikasi' : 'terverifikasi',
  dhaif: rujukan.jenis.includes("dha'if"),
  tautan: uraiTautan(rujukan.sumber),
}));

const menurutKode = new Map(RUJUKAN.map(rujukan => [rujukan.kode, rujukan]));
export const cariRujukan = (kode: string): EntriRujukan | undefined => menurutKode.get(kode);

// ─── Teks ayat (KB bab 1.2) ───────────────────────────────────────────────────

export interface Ayat { surah: string; ayat: number; teks: string; terjemah?: string; catatan?: string }

const AWALAN_TERJEMAH = 'Terjemah Kemenag RI: ';
const AWALAN_CATATAN = 'Catatan: ';

/** Blok ayat bab 1.2: baris `**Surah: N** ...`, kutipan `> teks`, lalu boleh `Terjemah Kemenag RI: ...` dan `Catatan: ...`. */
export function bacaAyat(teksMarkdown: string): Ayat[] {
  const daftarBaris = teksMarkdown.split('\n');
  return daftarBaris.flatMap((baris, indeks) => {
    const judul = /^\*\*([A-Z][\w'-]*): (\d+)\*\*/.exec(baris);
    const barisBerikutnya = daftarBaris[indeks + 1];
    if (!judul || !barisBerikutnya?.startsWith('> ')) return [];
    const ambil = (selisih: number, awalan: string) => daftarBaris[indeks + selisih]?.startsWith(awalan) ? daftarBaris[indeks + selisih]!.slice(awalan.length).trim() : undefined;
    const terjemah = ambil(2, AWALAN_TERJEMAH);
    const catatan = terjemah === undefined ? undefined : ambil(3, AWALAN_CATATAN);
    return [{ surah: judul[1]!, ayat: Number(judul[2]), teks: barisBerikutnya.slice(2).trim(), ...(terjemah && { terjemah }), ...(catatan && { catatan }) }];
  });
}

// Syahid di konten ditulis rasm imla'i, teks ayat di KB rasm Utsmani: dibandingkan tanpa harakat, tanda waqf,
// alif (biasa, madd, wasl, khanjariyah) dan dengan alif maqshurah = ya'. Huruf lain tetap harus sama persis.
const DIABAIKAN = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0622\u0627\u0671]/;
const SERAGAMKAN: Record<string, string> = { '\u0649': '\u064A' };

/** Posisi [awal, akhir) syahid di teks ayat, setelah keduanya diseragamkan; undefined bila tidak ada. */
export function posisiSyahid(teksAyat: string, syahid: string): [number, number] | undefined {
  const seragam = (teks: string) => {
    const huruf: string[] = []; const asal: number[] = [];
    [...teks].forEach((karakter, indeks) => {
      if (DIABAIKAN.test(karakter)) return;
      if (/\s/.test(karakter)) { if (huruf.at(-1) !== ' ' && huruf.length > 0) { huruf.push(' '); asal.push(indeks); } return; }
      huruf.push(SERAGAMKAN[karakter] ?? karakter); asal.push(indeks);
    });
    while (huruf.at(-1) === ' ') { huruf.pop(); asal.pop(); }
    return { teks: huruf.join(''), asal };
  };
  const ayat = seragam(teksAyat);
  const cari = seragam(syahid).teks;
  const mulai = cari ? ayat.teks.indexOf(cari) : -1;
  if (mulai < 0) return undefined;
  const awal = ayat.asal[mulai]!;
  const akhirSeragam = mulai + cari.length;
  // Tanda yang menempel pada huruf terakhir (harakat, mad) ikut disorot sampai huruf berikutnya.
  const akhir = akhirSeragam < ayat.asal.length ? ayat.asal[akhirSeragam]! : teksAyat.length;
  return [awal, teksAyat.slice(awal, akhir).trimEnd().length + awal];
}

export const DAFTAR_AYAT: Ayat[] = bacaAyat(bab01);

/** Bagian Al-Qur'an di kolom Sumber (sebelum "·"): "An-Nisa' 11, 12, 176", "Al-Anfal 75; Al-Ahzab 6". */
export function rujukanAyat(sumber: string): Array<{ surah: string; ayat: number }> {
  // Token tautan (mis. "quran:4:11") boleh disisipkan di kolom Sumber (bab 17.1); abaikan saat menguraikan nama surah + ayat.
  const tanpaToken = sumber.replace(/\bquran:[\d:-]+/g, '').trim();
  return tanpaToken.split('·')[0]!.split(';').flatMap(porsi => {
    const cocok = /^\s*([A-Z][A-Za-z'-]+)\s+([\d,\s]+?)\s*$/.exec(porsi);
    return cocok ? cocok[2]!.split(',').map(nomor => ({ surah: cocok[1]!, ayat: Number(nomor.trim()) })) : [];
  });
}

const kunciSurah = (surah: string) => surah.replace(/['’]/g, '').toLowerCase();
const cariAyat = (surah: string, ayat: number) => DAFTAR_AYAT.find(ayatIni => kunciSurah(ayatIni.surah) === kunciSurah(surah) && ayatIni.ayat === ayat);

// ─── Lapis 3: dalil per baris penjelasan ──────────────────────────────────────

const LABEL_JENIS: Record<JenisDalil, string> = {
  Q: "Al-Qur'an", H: 'Hadits', A: 'Atsar sahabat', IJ: "Ijma'", RDH: 'Raudhah ath-Thalibin (an-Nawawi)', KH: 'Kaidah hisab',
};

export interface TampilanDalil {
  kode: string;
  klaim: string;
  label: string[];
  sumber: string;
  arab: string[];
  /** Untuk dalil Al-Qur'an: teks ayat dari KB bab 1.2; `teks` kosong bila belum ada di KB. */
  ayat: Array<{ label: string; teks?: string }>;
  kutipan: string;
  peringatan: string[];
}

/** Singkatan kitab KB bab 17.2 yang muncul di kolom Sumber ("RDH 6/16"); awam tidak membaca kode, jadi dibuka jadi nama kitabnya. */
const NAMA_KITAB_SINGKAT: Record<string, string> = {
  RDH: 'Raudhah ath-Thalibin', BHQ: 'as-Sunan al-Kubra (al-Baihaqi)', SSM: "Sunan Sa'id bin Manshur", MAR: "Mushannaf 'Abdurrazzaq",
  MIS: 'Mushannaf Ibnu Abi Syaibah', MBS: 'al-Mabsuth', MGN: 'al-Mughni', BHR: "al-Bahr ar-Ra'iq", IQD: "'Iqd al-Jawahir ats-Tsaminah",
  BMZ: 'Bahr al-Madzhab', LHM: "Kitab al-Fara'idh (al-Lahim)", ITH: "al-'Urudh at-Taqdimiyyah", IMN: "al-Ijma' (Ibnu al-Mundzir)",
  IQN: "al-Iqna' (Ibnu al-Qaththan)", TSH: "Tashil al-Fara'idh", MYS: "al-Fara'idh al-Muyassar",
};
const bukaSingkatanKitab = (sumber: string) => sumber.replace(/\b([A-Z]{3}) (?=\d)/g, (utuh, kode: string) => (NAMA_KITAB_SINGKAT[kode] ? `${NAMA_KITAB_SINGKAT[kode]} ` : utuh));

/** Token mesin (shamela:499/2307, hadits:bukhari:2742) milik tautan, bukan bacaan awam. */
const tanpaTokenTautan = (sumber: string) => bukaSingkatanKitab(sumber).replace(/\b(?:shamela|hadits|quran|islamqa):\S+/g, '').replace(/\s*·\s*$/, '').replace(/\s{2,}/g, ' ').trim();
const KODE_KHILAF = /^K\d+-\d+$/;
const NAMA_MADZHAB: Record<string, string> = { SYF: "Syafi'i", HNB: 'Hanbali', HNF: 'Hanafi', MLK: 'Maliki' };
/** Penanda KB "[SYF]" tidak dipahami awam; ganti dengan nama madzhab. */
const namaMadzhabDiKlaim = (klaim: string) => klaim.replace(/\[(SYF|HNB|HNF|MLK)\]/g, (_, kode: string) => NAMA_MADZHAB[kode] ?? kode);

/**
 * Engine-contract lapis 3: `KH` dilabeli kaidah hisab, `perluVerifikasi` diberi peringatan,
 * baris tanpa rujukan KB ditandai.
 */
export function dalilUntuk(daftarKode: string[]): { daftarEntri: TampilanDalil[]; catatan: string[] } {
  if (daftarKode.length === 0) return { daftarEntri: [], catatan: ['Langkah ini belum punya rujukan.'] };
  const daftarEntri: TampilanDalil[] = [];
  const catatan: string[] = [];
  for (const kode of daftarKode) {
    const rujukan = cariRujukan(kode);
    if (!rujukan) {
      // Kode khilaf (K07-1 dst.) hidup di matriks KB 18, bukan di tabel "Dasar dan Rujukan"; kalimatnya sudah tampil di baris khilaf.
      if (KODE_KHILAF.test(kode)) continue;
      catatan.push(`Rujukan ${kode} belum tersedia.`);
      continue;
    }
    const peringatan: string[] = [];
    if (rujukan.daftarJenis.length === 1 && rujukan.daftarJenis[0] === 'KH') peringatan.push("Kaidah hisab (cara menghitung), bukan dalil syar'i.");
    if (rujukan.daftarJenis.length === 0 && rujukan.status !== 'perluVerifikasi') peringatan.push('Keterangan tambahan, bukan dalil.');
    // Yang kurang ditulis apa adanya dari tabel bab 17.4: ada yang belum dicek ke teks asli, ada yang nash persisnya belum ditemukan.
    const titikDikaji = TITIK_DIKAJI.find(titik => titik.kode === kode);
    if (titikDikaji) peringatan.push(`Masih dikaji. Yang masih dibutuhkan: ${titikDikaji.yangDibutuhkan}.`);
    if (rujukan.dhaif) peringatan.push("Sanad hadits ini dha'if (lemah).");
    const ayat = rujukan.daftarJenis.includes('Q')
      ? rujukanAyat(rujukan.sumber).map(({ surah, ayat: nomor }) => {
        const ketemu = cariAyat(surah, nomor);
        return { label: `${surah} ${nomor}`, ...(ketemu ? { teks: ketemu.teks } : {}) };
      })
      : [];
    const tanpaTeks = ayat.filter(ayatIni => ayatIni.teks === undefined).map(ayatIni => ayatIni.label);
    if (tanpaTeks.length > 0) peringatan.push(`Teks ayat ${tanpaTeks.join(', ')} belum tersedia.`);
    daftarEntri.push({
      kode, klaim: namaMadzhabDiKlaim(rujukan.klaim), label: rujukan.daftarJenis.map(kodeJenis => LABEL_JENIS[kodeJenis]), sumber: tanpaTokenTautan(rujukan.sumber),
      arab: rujukan.arab, ayat, kutipan: rujukan.kutipan, peringatan,
    });
  }
  return { daftarEntri, catatan };
}

/** Isi tabel `daftar_refs` (supabase/seed.sql) dari kode rujukan KB; urut & tanpa duplikat supaya diff seed stabil. */
export function sqlDaftarRefs(daftar: { kode: string; bab: number }[]): string {
  const unik = [...new Map(daftar.map(rujukan => [rujukan.kode, rujukan.bab])).entries()]
    .sort(([kodeA], [kodeB]) => kodeA.localeCompare(kodeB, 'en', { numeric: true }));
  const baris = unik.map(([kode, bab]) => `  ('${kode}', ${bab})`).join(',\n');
  return `insert into daftar_refs (kode, bab) values\n${baris}\non conflict (kode) do update set bab = excluded.bab;\n`;
}
