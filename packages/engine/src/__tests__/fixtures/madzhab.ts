/**
 * Kasus uji overlay madzhab (bab 18.2). Dibuat SEBELUM logika. Nilai harapan diturunkan dari sel matriks;
 * [SYF] dicocokkan ke bab asal. `saham` = saham akhir per orang (> 0) terhadap `penyebut` akhir.
 */
import type { GrafKeluarga, Ruleset } from '../../types.js';
import { p } from './bab16.js';

export interface KasusMadzhab {
  id: string;
  kode: string;
  menguji: string;
  graf: GrafKeluarga;
  harapan: Partial<Record<Ruleset, { saham: Record<string, bigint>; penyebut: bigint } | 'TIDAK_DIDUKUNG'>>;
}

const penghubung = { statusHidup: 'wafat' as const, penghubung: true };

// ─── K04-2: ayah + ibu ayah (ummul ab) + anak lk ───
// [SYF]/[HNF]/[MLK]: nenek terhijab ayah [R04-10] → ayah 1/6 = 1, anak lk 5 (ashl 6).
// [HNB]: nenek tidak terhijab (Mughni 6/303) → ayah 1, nenek 1, anak lk 4 (ashl 6).
const grafK04_2: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A' }),
    A: p('A', 'L', { idIbu: 'NA' }),
    NA: p('NA', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

// ─── K04-1: ibu ayah (dekat, pihak ayah) + ibu dari ibu dari ibu (jauh, pihak ibu) + anak lk; tanpa ayah & ibu ───
// [SYF]/[MLK]: yang dekat pihak ayah tidak menghijab yang jauh pihak ibu → berbagi 1/6: ashl 6 → tashih 12: NA 1, N3 1, anak lk 10.
// [HNB]/[HNF]: yang dekat menghijab mutlak → NA 1, anak lk 5 (ashl 6).
const grafK04_1: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idIbu: 'NA' }),
    NA: p('NA', 'P'),
    I: p('I', 'P', { ...penghubung, idIbu: 'I2' }),
    I2: p('I2', 'P', { ...penghubung, idIbu: 'N3' }),
    N3: p('N3', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

// ─── K03-1 (a): ibu kakek (ummul jadd) + anak lk; ayah & kakek wafat ───
// [SYF]/[HNB]/[HNF]: ahli waris 1/6 → nenek 1, anak lk 5 (ashl 6).
// [MLK]: hanya ummul umm & ummul ab → dzawil arham → anak lk seluruhnya (1/1).
const grafK03_1a: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'K' }),
    K: p('K', 'L', { ...penghubung, idIbu: 'UK' }),
    UK: p('UK', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

// ─── K03-1 (b): ibu ayah kakek (umm abil jadd) + anak lk ───
// [SYF]/[HNF]: ahli waris → nenek 1, anak lk 5 (ashl 6).  [HNB]/[MLK]: dzawil arham → anak lk 1/1.
const grafK03_1b: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'K' }),
    K: p('K', 'L', { ...penghubung, idAyah: 'KB' }),
    KB: p('KB', 'L', { ...penghubung, idIbu: 'UKB' }),
    UKB: p('UKB', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

// ─── K04-3: satu nenek lewat ayah sekaligus lewat ibu (ayah & ibu pewaris sama-sama anak G) + anak lk ───
// [K04-3] M1: G sendirian (tanpa nenek lain) → bagian nenek biasa 1/6 di semua ruleset [R04-8]
// → G 1, anak lk 5 (ashl 6) di semua ruleset, [MLK] juga (penolakan [MLK] hanya untuk M2: lihat MZ5b).
const grafK04_3: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idIbu: 'G' }),
    I: p('I', 'P', { ...penghubung, idIbu: 'G' }),
    G: p('G', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

// ─── K04-3 pihak yang sama: G nenek dari dua jalur, keduanya lewat ayah (B & C sepupu, ibu mereka kakak-adik) ───
// Jalur PW→A→B→E→G (L L P, 2 lk) dan PW→A→C→F→G (L P P, 1 lk); keduanya shahihah.
// [K04-3] M1 (G sendirian): [SYF]/[HNB]/[HNF] → G 1, anak lk 5. [HNB] (batas 2 lk): dua jalur sah → dua qarabah, tetap 1/6.
// [MLK] (batas 1 lk): jalur pertama lewat batas, tinggal satu qarabah → G 1, anak lk 5.
const grafK04_3SatuPihak: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'B', idIbu: 'C' }),
    B: p('B', 'L', { ...penghubung, idIbu: 'E' }),
    C: p('C', 'P', { ...penghubung, idIbu: 'F' }),
    E: p('E', 'P', { ...penghubung, idIbu: 'G' }),
    F: p('F', 'P', { ...penghubung, idIbu: 'G' }),
    G: p('G', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

// ─── Jalur terpendek fasidah, jalur lain shahihah: G tetap nenek shahihah lewat jalur ibu ───
// PW→A→B→C→G (L P L: fasidah, 4 generasi) dan PW→I→J→K→G (P P P: shahihah, 4 generasi). [SYF]: G 1, anak lk 5.
// [HNF]/[MLK] tertahan gerbang R14-4 karena C (jadd fasid) ada di graf; [HNB] R14-4 'ya' (18.4).
const grafNenekJalurKedua: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idIbu: 'B' }),
    B: p('B', 'P', { ...penghubung, idAyah: 'C' }),
    C: p('C', 'L', { ...penghubung, idIbu: 'G' }),
    I: p('I', 'P', { ...penghubung, idIbu: 'J' }),
    J: p('J', 'P', { ...penghubung, idIbu: 'K' }),
    K: p('K', 'P', { ...penghubung, idIbu: 'G' }),
    G: p('G', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

// ─── K04-3 M2: G dua qarabah (ibu dari ibu ayah & ibu dari ibu ibu) berkumpul dengan H (ibu dari ibu ayah dari ayah) + anak lk ───
// Jalur G: PW→A→C→G dan PW→I→D→G (tingkat 3); H: PW→A→B→H (tingkat 3, 2 lk di jalur: batas [HNB] 2 terpenuhi).
// 1/6 dibagi antar nenek: [SYF]/[HNF] bawaan (Abu Yusuf) rata per badan → G 1, H 1 (ashl 6 → tashih 12, anak lk 10).
// [HNB]/[HNF] opsi Muhammad: per jihat → G 2, H 1 (ashl 6 → tashih 18, anak lk 15). [MLK]: TIDAK_DIDUKUNG.
export const grafK04_3Berkumpul: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'B', idIbu: 'C' }),
    I: p('I', 'P', { ...penghubung, idIbu: 'D' }),
    B: p('B', 'L', { ...penghubung, idIbu: 'H' }),
    C: p('C', 'P', { ...penghubung, idIbu: 'G' }),
    D: p('D', 'P', { ...penghubung, idIbu: 'G' }),
    G: p('G', 'P'),
    H: p('H', 'P'),
    AL: p('AL', 'L', { idAyah: 'PW' }),
  },
  pernikahan: [],
};

const sendiri ={ saham: { AL: 1n }, penyebut: 1n };

export const KASUS_NENEK: KasusMadzhab[] = [
  { id: 'MZ1', kode: 'K04-2', menguji: 'ummul ab bersama ayah', graf: grafK04_2, harapan: {
    syafii: { saham: { A: 1n, AL: 5n }, penyebut: 6n }, hanafi: { saham: { A: 1n, AL: 5n }, penyebut: 6n },
    maliki: { saham: { A: 1n, AL: 5n }, penyebut: 6n }, hanbali: { saham: { A: 1n, NA: 1n, AL: 4n }, penyebut: 6n } } },
  { id: 'MZ2', kode: 'K04-1', menguji: 'nenek dekat pihak ayah vs jauh pihak ibu', graf: grafK04_1, harapan: {
    syafii: { saham: { NA: 1n, N3: 1n, AL: 10n }, penyebut: 12n }, maliki: { saham: { NA: 1n, N3: 1n, AL: 10n }, penyebut: 12n },
    hanbali: { saham: { NA: 1n, AL: 5n }, penyebut: 6n }, hanafi: { saham: { NA: 1n, AL: 5n }, penyebut: 6n } } },
  { id: 'MZ3', kode: 'K03-1', menguji: 'ummul jadd', graf: grafK03_1a, harapan: {
    syafii: { saham: { UK: 1n, AL: 5n }, penyebut: 6n }, hanbali: { saham: { UK: 1n, AL: 5n }, penyebut: 6n },
    hanafi: { saham: { UK: 1n, AL: 5n }, penyebut: 6n }, maliki: sendiri } },
  { id: 'MZ4', kode: 'K03-1', menguji: 'umm abil jadd', graf: grafK03_1b, harapan: {
    syafii: { saham: { UKB: 1n, AL: 5n }, penyebut: 6n }, hanafi: { saham: { UKB: 1n, AL: 5n }, penyebut: 6n },
    hanbali: sendiri, maliki: sendiri } },
  { id: 'MZ5', kode: 'K04-3', menguji: 'nenek dua qarabah', graf: grafK04_3, harapan: {
    syafii: { saham: { G: 1n, AL: 5n }, penyebut: 6n }, hanbali: { saham: { G: 1n, AL: 5n }, penyebut: 6n },
    hanafi: { saham: { G: 1n, AL: 5n }, penyebut: 6n }, maliki: { saham: { G: 1n, AL: 5n }, penyebut: 6n } } },
  { id: 'MZ6', kode: 'K04-3', menguji: 'nenek dua qarabah, pihak yang sama', graf: grafK04_3SatuPihak, harapan: {
    syafii: { saham: { G: 1n, AL: 5n }, penyebut: 6n }, maliki: { saham: { G: 1n, AL: 5n }, penyebut: 6n },
    hanbali: { saham: { G: 1n, AL: 5n }, penyebut: 6n }, hanafi: { saham: { G: 1n, AL: 5n }, penyebut: 6n } } },
  { id: 'MZ5b', kode: 'K04-3', menguji: 'nenek dua qarabah berkumpul dengan nenek lain (M2)', graf: grafK04_3Berkumpul, harapan: {
    syafii: { saham: { G: 1n, H: 1n, AL: 10n }, penyebut: 12n }, hanafi: { saham: { G: 1n, H: 1n, AL: 10n }, penyebut: 12n },
    hanbali: { saham: { G: 2n, H: 1n, AL: 15n }, penyebut: 18n }, maliki: 'TIDAK_DIDUKUNG' } },
  { id: 'MZ7', kode: 'R03-5', menguji: 'jalur terpendek fasidah, jalur lain shahihah', graf: grafNenekJalurKedua, harapan: {
    syafii: { saham: { G: 1n, AL: 5n }, penyebut: 6n },
    // [HNB]: R14-4 (penanda dzawil arham pada jalur fasidah) kini berlaku (KB 18.4), R03-5 juga; hasil sama dengan [SYF].
    hanbali: { saham: { G: 1n, AL: 5n }, penyebut: 6n },
    hanafi: 'TIDAK_DIDUKUNG', maliki: 'TIDAK_DIDUKUNG' } },
];

// ─── K07-1: suami, ibu, 2 saudara seibu, saudara lk kandung (bab 7 contoh) ───
// [SYF]/[MLK] tasyrik: ashl 6 → tashih 18: suami 9, ibu 3, tiap saudara (3 orang) 2.
// [HNB]/[HNF] tanpa tasyrik: suami 3, ibu 1, tiap saudara seibu 1, saudara kandung 0 (ashl 6).
const grafK07_1: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'P', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', penghubung),
    AT: p('AT', 'L', penghubung),
    I: p('I', 'P'),
    H: p('H', 'L'),
    SI1: p('SI1', 'L', { idAyah: 'AT', idIbu: 'I' }),
    SI2: p('SI2', 'P', { idAyah: 'AT', idIbu: 'I' }),
    SK: p('SK', 'L', { idAyah: 'A', idIbu: 'I' }),
  },
  pernikahan: [{ idSuami: 'H', idIstri: 'PW', status: 'utuh' }],
};

export const KASUS_MUSYARRAKAH: KasusMadzhab[] = [
  { id: 'MZ8', kode: 'K07-1', menguji: 'musyarrakah', graf: grafK07_1, harapan: {
    syafii: { saham: { H: 9n, I: 3n, SI1: 2n, SI2: 2n, SK: 2n }, penyebut: 18n },
    maliki: { saham: { H: 9n, I: 3n, SI1: 2n, SI2: 2n, SK: 2n }, penyebut: 18n },
    hanbali: { saham: { H: 3n, I: 1n, SI1: 1n, SI2: 1n }, penyebut: 6n },
    hanafi: { saham: { H: 3n, I: 1n, SI1: 1n, SI2: 1n }, penyebut: 6n } } },
];

// ─── K05-1: istri, kakek, saudara lk kandung ───
// [SYF]/[HNB]/[MLK] (bab 08): istri 1/4; sisa 3/4, muqasamah 3/8 terbaik → tashih 8: istri 2, kakek 3, saudara 3.
// [HNF]: kakek menghijab saudara (Mabsuth 29/180) → istri 1, kakek 3 (ashl 4).
const grafK05_1: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'K' }),
    I: p('I', 'P', penghubung),
    K: p('K', 'L'),
    W: p('W', 'P'),
    SK: p('SK', 'L', { idAyah: 'A', idIbu: 'I' }),
  },
  pernikahan: [{ idSuami: 'PW', idIstri: 'W', status: 'utuh' }],
};

// ─── K08-1 akdariyyah: suami, ibu, kakek, saudari kandung (= bab 16 kasus 12) ───
// [SYF]/[HNB]/[MLK]: 27 → suami 9, ibu 6, saudari 4, kakek 8. [HNF]: saudari terhijab → suami 3, ibu 2, kakek 1.
const grafAkdariyyah: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'P', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'K' }),
    K: p('K', 'L'),
    I: p('I', 'P'),
    H: p('H', 'L'),
    SK: p('SK', 'P', { idAyah: 'A', idIbu: 'I' }),
  },
  pernikahan: [{ idSuami: 'H', idIstri: 'PW', status: 'utuh' }],
};

// ─── K08-1 mu'addah: kakek, saudari kandung, saudara lk sebapak ───
// [SYF]/[HNB]/[MLK]: muqasamah 5 kepala, kakek 2/5; saudari 1/2; sebapak sisanya 1/10 → kakek 4, saudari 5, sebapak 1 (10).
// [HNF]: kakek menghijab keduanya → kakek seluruhnya.
const grafMuaddah: GrafKeluarga = {
  idPewaris: 'PW',
  orang: {
    PW: p('PW', 'L', { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'K' }),
    I: p('I', 'P', penghubung),
    IT: p('IT', 'P', penghubung),
    K: p('K', 'L'),
    SK: p('SK', 'P', { idAyah: 'A', idIbu: 'I' }),
    SB: p('SB', 'L', { idAyah: 'A', idIbu: 'IT' }),
  },
  pernikahan: [],
};

// ─── K08-1 kakek + saudari saja + anak pr [R08-3]: kakek seperti saudara lk, saudari ikut muqasamah (bukan ma'al ghair sendiri) ───
// Angka [SYF]/[HNB]/[MLK] dari Mughni 6/316–317; prinsipnya Raudhah 6/24–25. [HNF]: kakek menghijab saudari → 1/6 + sisa.
const keluargaKakekSaudari = (
  pewaris: 'L' | 'P', anakPr: string[], saudariKandung: string[], tambahan: { pasangan?: true; ibu?: true; saudariSebapak?: true } = {},
): GrafKeluarga => ({
  idPewaris: 'PW',
  orang: {
    PW: p('PW', pewaris, { statusHidup: 'wafat', idAyah: 'A', idIbu: 'I' }),
    A: p('A', 'L', { ...penghubung, idAyah: 'K' }),
    I: p('I', 'P', tambahan.ibu ? {} : penghubung),
    K: p('K', 'L'),
    ...Object.fromEntries(anakPr.map(id => [id, p(id, 'P', pewaris === 'L' ? { idAyah: 'PW' } : { idIbu: 'PW' })])),
    ...Object.fromEntries(saudariKandung.map(id => [id, p(id, 'P', { idAyah: 'A', idIbu: 'I' })])),
    ...(tambahan.saudariSebapak ? { IT: p('IT', 'P', penghubung), SB: p('SB', 'P', { idAyah: 'A', idIbu: 'IT' }) } : {}),
    ...(tambahan.pasangan ? { PS: p('PS', pewaris === 'L' ? 'P' : 'L') } : {}),
  },
  pernikahan: tambahan.pasangan
    ? [{ idSuami: pewaris === 'L' ? 'PW' : 'PS', idIstri: pewaris === 'L' ? 'PS' : 'PW', status: 'utuh' }]
    : [],
});

const tigaMadzhab = (hasil: { saham: Record<string, bigint>; penyebut: bigint }) => ({ syafii: hasil, hanbali: hasil, maliki: hasil });

export const KASUS_KAKEK: KasusMadzhab[] = [
  { id: 'MZ9', kode: 'K05-1', menguji: 'kakek bersama saudara kandung', graf: grafK05_1, harapan: {
    ...tigaMadzhab({ saham: { W: 2n, K: 3n, SK: 3n }, penyebut: 8n }), hanafi: { saham: { W: 1n, K: 3n }, penyebut: 4n } } },
  { id: 'MZ10', kode: 'K08-1', menguji: 'akdariyyah', graf: grafAkdariyyah, harapan: {
    ...tigaMadzhab({ saham: { H: 9n, I: 6n, SK: 4n, K: 8n }, penyebut: 27n }), hanafi: { saham: { H: 3n, I: 2n, K: 1n }, penyebut: 6n } } },
  { id: 'MZ11', kode: 'K08-1', menguji: "mu'addah", graf: grafMuaddah, harapan: {
    ...tigaMadzhab({ saham: { K: 4n, SK: 5n, SB: 1n }, penyebut: 10n }), hanafi: { saham: { K: 1n }, penyebut: 1n } } },
  { id: 'MZ12', kode: 'K08-1', menguji: 'anak pr, saudari, kakek: muqasamah 2:1 atas sisa', graf: keluargaKakekSaudari('L', ['AP'], ['SK']), harapan: {
    ...tigaMadzhab({ saham: { AP: 3n, K: 2n, SK: 1n }, penyebut: 6n }), hanafi: { saham: { AP: 3n, K: 3n }, penyebut: 6n } } },
  { id: 'MZ13', kode: 'K08-1', menguji: 'dua anak pr, saudari, kakek → 9', graf: keluargaKakekSaudari('L', ['AP1', 'AP2'], ['SK']), harapan: {
    ...tigaMadzhab({ saham: { AP1: 3n, AP2: 3n, K: 2n, SK: 1n }, penyebut: 9n }), hanafi: { saham: { AP1: 2n, AP2: 2n, K: 2n }, penyebut: 6n } } },
  { id: 'MZ14', kode: 'K08-1', menguji: 'istri, anak pr, saudari, kakek → 8', graf: keluargaKakekSaudari('L', ['AP'], ['SK'], { pasangan: true }), harapan: {
    ...tigaMadzhab({ saham: { PS: 1n, AP: 4n, K: 2n, SK: 1n }, penyebut: 8n }), hanafi: { saham: { PS: 3n, AP: 12n, K: 9n }, penyebut: 24n } } },
  { id: 'MZ15', kode: 'K08-1', menguji: 'anak pr, lima saudari, kakek: kakek 1/6', graf: keluargaKakekSaudari('L', ['AP'], ['SK1', 'SK2', 'SK3', 'SK4', 'SK5']), harapan: {
    ...tigaMadzhab({ saham: { AP: 15n, K: 5n, SK1: 2n, SK2: 2n, SK3: 2n, SK4: 2n, SK5: 2n }, penyebut: 30n }), hanafi: { saham: { AP: 3n, K: 3n }, penyebut: 6n } } },
  { id: 'MZ16', kode: 'K08-1', menguji: "suami, ibu, dua anak pr, saudari, kakek: 'aul 15, saudari gugur",
    graf: keluargaKakekSaudari('P', ['AP1', 'AP2'], ['SK'], { pasangan: true, ibu: true }), harapan: {
      ...tigaMadzhab({ saham: { PS: 3n, I: 2n, AP1: 4n, AP2: 4n, K: 2n }, penyebut: 15n }), hanafi: { saham: { PS: 3n, I: 2n, AP1: 4n, AP2: 4n, K: 2n }, penyebut: 15n } } },
  { id: 'MZ17', kode: 'K08-1', menguji: "anak pr, saudari kandung, saudari sebapak, kakek: mu'addah, sebapak tidak mendapat",
    graf: keluargaKakekSaudari('L', ['AP'], ['SK'], { saudariSebapak: true }), harapan: {
      ...tigaMadzhab({ saham: { AP: 2n, K: 1n, SK: 1n }, penyebut: 4n }), hanafi: { saham: { AP: 3n, K: 3n }, penyebut: 6n } } },
];

export const KASUS_MADZHAB: KasusMadzhab[] = [...KASUS_NENEK, ...KASUS_MUSYARRAKAH, ...KASUS_KAKEK];
