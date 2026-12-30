// Satu sumber daftar pertanyaan keluarga: yang tampil di layar = yang ditagih = yang diringkas.
// Menerima Kasus; menyerahkan satu kartu per almarhum berisi deret Pertanyaan. Urutan pertanyaan di kartu ada di `susunKartu`.

import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { batasJumlah, daftarDzawilArham, hitungIsian } from '../checklist';
import { TANDA_DARI_LUAR, type Kasus } from '../kasus';
import { daftarAlmarhum, daftarPemilikHarta, keadaanOrang, sekali } from '../keadaanDasar';
import { calonIbuJanin } from '../keadaanOrang';
import { t } from '../terjemah';
import { adaJatahDzawilArham } from '../ujiHipotetis';
import {
  barisOrang, belumBertempat, dicentang, gabungNama, kurangOrang, nilaiPilihan, MAKS_NAMA_DI_KALIMAT, SEBUTAN_TETAP, sebutCalon, semuaTerjawab, sebutTetap, sudahTercatat,
  sebutDiKalimat, tambahPertanyaan, tanyaCentang, tanyaOrang, tanyaPilih, tanyaTetap, tandaLewatDzawil, type Kartu, type Lembar, type Pertanyaan, type Susunan,
} from './bentukPertanyaan';
import { anakDari, ditanyaDiKartuSendiri, idKehamilan, janinLainDari, kartuPenyebut, mungkinOrangTuanya, orangDenganKunci, orangNyata, orangTetap, pasanganBerlaku, pasanganDari, singkirkan, sudahWafatSaat, tandaDisebut, tandaHamil, tandaKehamilanSama, tanpaJanin, tentangKehamilan } from './kerabat';
import { gabung, kapital, sebutan, sebutDiKartu, sebutPeran } from './sebutan';
import { calonIbuDiKartu, dikurangiOleh, perluDitanya, perluJanin, perluJaninLain, samaSiapaPunAyahnya, saatWafat } from './siapaDitanya';
import { alasanTahun, alasanWaktu, keadaanDi, kelompokBersama, labelBersama } from './waktuWafat';

export { dicentang, kurangOrang, nilaiPilihan, petunjukOrang, sebutCalon, sebutTetap, SEBUTAN_TETAP } from './bentukPertanyaan';
export type { Bentuk, Kartu, KurangOrang, Pertanyaan } from './bentukPertanyaan';

const SAUDARA: KunciAhliWaris[] = ['SAUDARA_KANDUNG', 'SAUDARI_KANDUNG', 'SAUDARA_SEBAPAK', 'SAUDARI_SEBAPAK', 'SAUDARA_SEIBU', 'SAUDARI_SEIBU'];
const JAUH: KunciAhliWaris[] = ['KEPONAKAN_KANDUNG', 'KEPONAKAN_SEBAPAK', 'PAMAN_KANDUNG', 'PAMAN_SEBAPAK', 'SEPUPU_KANDUNG', 'SEPUPU_SEBAPAK'];
const KAKEK_NENEK: KunciAhliWaris[] = ['KAKEK', 'NENEK_DARI_AYAH', 'NENEK_DARI_IBU'];

/** Orang tetap di pertanyaan tempat ia ditambahkan (`tempat:`). Bila pertanyaan itu sudah tidak ada, ia dicarikan tempat lain. */
export const daftarKartu: (kasus: Kasus) => Kartu[] = sekali((kasus: Kasus) => susunSemua(sesuaikanLama(kasus)));

/** Pertanyaan tempat seseorang dijawab, dan almarhum pemilik kartunya; tujuan tautan "ubah" dari Periksa dan Hasil. */
export function tempatOrang(kasus: Kasus, id: IdOrang): { idTanya: string; milik: IdOrang } | undefined {
  for (const kartu of daftarKartu(kasus)) {
    // Janin tidak tercatat di daftar orang pertanyaan mana pun: tempatnya pertanyaan kehamilan.
    const orang = kasus.graf.orang[id];
    const adalahTempatJanin = (satu: Pertanyaan) => orang?.statusHidup === 'dalamKandungan' && tentangKehamilan(satu.id)
      && (janinLainDari(kasus, orang.idAyah ?? '')?.id === id ? dicentang(kasus, satu).includes(orang.idAyah!)
        : satu.calon!.includes(orang.idIbu!) && kasus.jawaban?.[tandaHamil(kartu.milik, orang.idIbu!)] !== 'tidak');
    const p = kartu.daftar.find(satu => satu.orang.includes(id) || adalahTempatJanin(satu));
    if (p) return { idTanya: p.id, milik: kartu.milik };
  }
  return undefined;
}

/** Daftar "Ubah" di Periksa: yang menerima orang, ditambah semua yang sudah terjawab (agama, penyebab wafat, hamil, dan lainnya). */
export const bisaDiubah = (p: Pertanyaan): boolean => p.kurang === null || p.bentuk === 'orang' || p.bentuk === 'tetap';

/**
 * Jawaban migrasi dari isian lama yang tidak punya padanan di susunan kartu ini: "ya" pada pertanyaan yang orangnya
 * tercatat di kartu lain dibaca "tidak ada lagi", dan jawaban hamil untuk yang tak pernah ditanya dibuang.
 */
export function sesuaikanLama(kasus: Kasus): Kasus {
  if (kasus.jawaban?.[TANDA_DARI_LUAR] !== 'ya') return kasus;
  const ditanyaHamil = (milik: IdOrang, idIbu: IdOrang) => !!kasus.graf.orang[milik]
    && calonIbuJanin(saatWafat(tanpaJanin(kasus), milik), milik).some(calon => calon.idIbu === idIbu);
  const jawaban = Object.fromEntries(Object.entries(kasus.jawaban).filter(([kunci]) => {
    const [jenis, milik, idIbu] = kunci.split(':');
    return jenis !== 'hamil' || ditanyaHamil(milik!, idIbu!);
  }));
  for (;;) {
    const kosong = susunSemua({ ...kasus, jawaban }).flatMap(kartu => kartu.daftar)
      .filter(p => p.bentuk === 'orang' && !p.orang.length && jawaban[p.id] === 'ya');
    if (!kosong.length) return { ...kasus, jawaban };
    kosong.forEach(p => { jawaban[p.id] = 'tidak'; });
  }
}

function susunSemua(kasus: Kasus): Kartu[] {
  const bersama: Susunan = { kasus, jawab: kasus.jawaban ?? {}, tercatat: new Set([kasus.graf.idPewaris]), ditanyaAgama: new Set(), ditanyaAnakSiapa: new Set(), janinLainDisebut: new Set(), anakDiketahui: new Set() };
  const lembar = daftarPemilikHarta(kasus).map((milik, urutan) => susunKartu(bersama, milik, urutan));
  // Sesudah semua kartu: yang sudah punya tempat (cucu di pertanyaan anak almarhum berikutnya) tidak direbut.
  tanyaDzawilArham(lembar[0]!);
  tanyaKamu(lembar);
  const daftar = lembar.map(({ milik, daftar }): Kartu => ({ milik, daftar }));
  const bertempat = new Set(daftar.flatMap(kartu => kartu.daftar.flatMap(p => p.orang)));
  const terlantar = Object.keys(bersama.jawab).filter(kunci => kunci.startsWith('tempat:') && !bertempat.has(kunci.slice('tempat:'.length)));
  if (!terlantar.length) return daftar;
  return susunSemua({ ...kasus, jawaban: Object.fromEntries(Object.entries(bersama.jawab).filter(([kunci]) => !terlantar.includes(kunci))) });
}

function susunKartu(bersama: Susunan, milik: IdOrang, urutan: number): Lembar {
  const { kasus } = bersama;
  const l: Lembar = { ...bersama, milik, urutan, M: sebutan(kasus, milik), laki: kasus.graf.orang[milik]!.jenisKelamin === 'L',
    sudahLewat: new Set(daftarPemilikHarta(kasus).slice(0, urutan + 1)), daftar: [] };
  tanyaUrutan(l);
  const menikahDulu = pasanganWafatDulu(l);
  tanyaPasangan(l, menikahDulu);
  tanyaAnakBersama(l);
  tanyaAnak(l, milik);
  tanyaIbuAtauAyah(l);
  tanyaOrangTua(l);
  tanyaSaudaraSeayahSeibu(l);
  tanyaOrangTuaDariOrangTua(l);
  tanyaKakekNenek(l);
  tanyaSaudara(l);
  tanyaAnakKerabat(l, SAUDARA);
  tanyaKerabatJauh(l);
  tanyaAnakKerabat(l, JAUH, saudaraKakek(l.kasus, l.milik));
  tanyaSaudaraKakek(l);
  tanyaHalLain(l);
  return l;
}

// ─── Urutan wafat ─────────────────────────────────────────────────────────────

/** Hanya bila ada dua orang yang wafat sesudah almarhum pertama. */
function tanyaUrutan(l: Lembar): void {
  const rantai = daftarAlmarhum(l.kasus);
  const giliran = rantai.indexOf(l.milik);
  if (giliran < 2) return;
  const sebelumnya = rantai[giliran - 1]!;
  const pasangan = [sebelumnya, l.milik].sort();
  const [a, b] = pasangan.map(id => kapital(sebutan(l.kasus, id))) as [string, string];
  const id = `urutan:${pasangan.join(':')}`;
  // Satu kelompok dibagi dengan satu keadaan [R13-10], sama seperti pilihan waktu di baris orang.
  const alasanKunci: Array<[string, string | null]> = [[sebelumnya, alasanTahun(l.kasus, sebelumnya, l.milik)], [l.milik, alasanTahun(l.kasus, l.milik, sebelumnya)],
    ...(['serentak', 'tidakDiketahui'] as const).map((waktu): [string, string | null] => [waktu, alasanWaktu(l.kasus, l.milik, sebelumnya, waktu)])];
  const terkunci = Object.fromEntries(alasanKunci.flatMap(([nilai, alasan]) => (alasan ? [[nilai, alasan]] : [])));
  tanyaPilih(l, {
    id, terkunci, bentuk: 'pilih', pendek: t('hitung.kanvas.judul_urutan'), teks: t('hitung.isian.tanya.urutan', { a: sebutan(l.kasus, sebelumnya), b: l.M }),
    pilihan: [...pasangan.map((satu, i) => [satu, [a, b][i]!] as [string, string]),
      ['serentak', labelBersama('serentak')], ['tidakDiketahui', labelBersama('tidakDiketahui')]],
    singkat: {
      serentak: t('hitung.isian.ringkas.bersamaan', { a, b }), tidakDiketahui: t('hitung.isian.ringkas.tak_diketahui', { a, b }),
      [sebelumnya]: t('hitung.isian.ringkas.lebih_dulu', { orang: kapital(sebutan(l.kasus, sebelumnya)) }),
    },
    kurang: t('hitung.isian.kurang.urutan'),
  });
}

// ─── Pasangan ─────────────────────────────────────────────────────────────────

/** Suami atau istri yang kartunya sudah lewat dan wafatnya lebih dulu dari `milik`. */
const pasanganWafatDulu = (l: Lembar): IdOrang[] =>
  pasanganDari(l.kasus, l.milik).filter(id => l.sudahLewat.has(id) && !kelompokBersama(l.kasus, l.milik, id));

/** Orang yang sudah tercatat ditanya namanya, bukan ditanya dari nol; baru sesudahnya "istri atau suami lain". */
function tanyaPasangan(l: Lembar, menikahDulu: IdOrang[]): void {
  const calon = calonNikah(l);
  calon.forEach(id => tanyaNikah(l, id));
  const id = `pasangan:${l.milik}`;
  const semua = pasanganDari(l.kasus, l.milik);
  // Suaminya sudah dicatat di pertanyaan lain: tidak ditanya lagi. Yang sudah berisi orang tetap tampil walau ada `nikah:` baru yang belum dijawab.
  const diTempatLain = (satu: IdOrang) => !belumBertempat(l, satu, id);
  const sudahAdaIsinya = semua.some(satu => !diTempatLain(satu));
  const nikahTerjawab = calon.every(satu => l.jawab[`nikah:${l.milik}:${satu}`]);
  if (!sudahAdaIsinya && !(nikahTerjawab && (l.laki || !pasanganBerlaku(l.kasus, l.milik).some(diTempatLain)))) return;
  const lain = semua.filter(satu => l.tercatat.has(satu) && !menikahDulu.includes(satu));
  tanyaOrang(l, { id, kunci: [l.laki ? 'ISTRI' : 'SUAMI'], sebutan: l.laki ? t('hitung.kanvas.sebut_istri') : t('hitung.kanvas.sebut_suami'), semua, ...kalimatPasangan(l, lain, menikahDulu) });
}

function kalimatPasangan(l: Lembar, lain: IdOrang[], menikahDulu: IdOrang[]): Pick<Pertanyaan, 'pendek' | 'teks' | 'keterangan'> {
  const { laki, M: almarhum } = l;
  if (lain.length) {
    return {
      pendek: laki ? t('hitung.isian.pendek.istri_lain') : t('hitung.isian.pendek.suami_lain'),
      teks: laki ? t('hitung.isian.tanya.istri_lain', { almarhum }) : t('hitung.isian.tanya.suami_lain', { almarhum }),
      keterangan: sudahTercatat(l.kasus, lain),
    };
  }
  if (menikahDulu.length) {
    return {
      pendek: laki ? t('hitung.isian.pendek.istri_baru') : t('hitung.isian.pendek.suami_baru'),
      teks: t('hitung.isian.tanya.menikah_lagi', { orang: gabungNama(l.kasus, menikahDulu), almarhum }),
    };
  }
  // [R02-1] talak raj'i dalam iddah masih nikah.
  const raji = laki ? t('hitung.isian.ket.raji_istri') : t('hitung.isian.ket.raji_suami');
  return {
    pendek: laki ? t('hitung.istri') : t('hitung.suami'),
    teks: laki ? t('hitung.isian.tanya.punya_istri', { almarhum }) : t('hitung.isian.tanya.punya_suami', { almarhum }),
    ...(l.urutan === 0 ? { keterangan: raji } : {}),
  };
}

/** Orang tua anak `milik` yang belum tercatat sebagai pasangannya. [R13-6] yang hilang dihukumi masih hidup, jadi hanya yang pasti wafat dilewati. */
function calonNikah(l: Lembar): IdOrang[] {
  const { kasus, milik } = l;
  const { orang } = kasus.graf;
  const orangTuaBersama = [...new Set(anakDari(kasus, milik).map(id => orang[id]![l.laki ? 'idIbu' : 'idAyah']))]
    .filter((id): id is IdOrang => !!id && !orang[id]!.penghubung && orang[id]!.statusHidup !== 'wafat' && !l.sudahLewat.has(id));
  const masihBisaMenikah = pasanganBerlaku(kasus, milik).length < batasJumlah(l.laki ? 'ISTRI' : 'SUAMI')!;
  return orangTuaBersama.filter(id => l.jawab[`nikah:${milik}:${id}`] || (masihBisaMenikah && !pasanganDari(kasus, milik).includes(id)));
}

function tanyaNikah(l: Lembar, id: IdOrang): void {
  const orang = sebutan(l.kasus, id);
  const [almarhum, Orang] = [l.M, kapital(orang)];
  tanyaPilih(l, {
    id: `nikah:${l.milik}:${id}`, pendek: t('hitung.isian.pendek.pernikahan'),
    teks: l.laki ? t('hitung.isian.tanya.masih_istri', { almarhum, orang }) : t('hitung.isian.tanya.masih_suami', { almarhum, orang }),
    pilihan: [['ya', t('hitung.kanvas.ya')], ['tidak', t('hitung.isian.pilihan.sudah_bercerai')]],
    singkat: {
      ya: l.laki ? t('hitung.isian.ringkas.masih_istri', { orang: Orang }) : t('hitung.isian.ringkas.masih_suami', { orang: Orang }),
      tidak: t('hitung.isian.ringkas.bercerai', { orang }),
    },
  });
}

// ─── Keturunan ────────────────────────────────────────────────────────────────

/**
 * Suami, istri, atau mantannya yang kartunya sudah lewat, termasuk yang wafat bersamaan [R13-10]: anaknya sudah dicatat di
 * sana, jadi di kartu ini tinggal dipilih. Mantan dikenali dari anak bersama mereka.
 */
function orangTuaBerkartu(l: Lembar): IdOrang[] {
  return pasanganAtauMantan(l.kasus, l.milik, anakDari(l.kasus, l.milik)).filter(id => l.sudahLewat.has(id));
}

function pasanganAtauMantan(kasus: Kasus, id: IdOrang, anaknya: IdOrang[]): IdOrang[] {
  const { graf } = kasus;
  const slotLain = graf.orang[id]!.jenisKelamin === 'L' ? 'idIbu' : 'idAyah';
  const orangTuaLain = anaknya.map(anak => graf.orang[anak]![slotLain]).filter((satu): satu is IdOrang => !!satu && !graf.orang[satu]!.penghubung);
  return [...new Set([...pasanganDari(kasus, id), ...orangTuaLain])];
}

/** Anak yang tercatat di kartu orang tuanya yang lain: siapa saja yang juga anak `milik`. */
function tanyaAnakBersama(l: Lembar): void {
  const { kasus, milik } = l;
  const slot = l.laki ? 'idAyah' : 'idIbu';
  // `milik` tercatat karena ditanyakan sebagai orang tuanya: menanyakan balik hanya membuka jalan untuk memutusnya.
  const sudahPasti = (id: IdOrang) => id === kasus.graf.idPewaris || l.jawab[`tempat:${milik}`] === `orangTua:${id}`;
  const calon = [...new Set(orangTuaBerkartu(l).flatMap(id => anakDari(kasus, id)))].filter(id => !sudahPasti(id)
    && (kasus.graf.orang[id]![slot] === milik || mungkinOrangTuanya(kasus, id, slot, milik)));
  const almarhum = l.M;
  tanyaAnakSiapa(l, milik, calon, {
    id: `anakSiapa:${milik}`, pendek: t('hitung.isian.pendek.anak_bersama'), teks: t('hitung.isian.tanya.anak_siapa', { almarhum }),
    kurang: orang => t('hitung.isian.kurang.anak_siapa', { orang, almarhum }),
    ya: t('hitung.isian.anak_siapa.ya', { almarhum }), bukan: t('hitung.isian.anak_siapa.bukan'),
    label: nama => t('hitung.isian.anak_siapa.label', { nama, almarhum }),
  });
}

/**
 * Ayah atau ibu `milik` baru menautkan dia seorang. Anak lain dari pasangannya ditanyakan juga, bukan ditebak seibu atau sebapak
 * [KB 00 konvensi 4].
 */
function tanyaSaudaraSeayahSeibu(l: Lembar): void {
  const { kasus, milik } = l;
  const { orang } = kasus.graf;
  for (const [slot, slotLain] of [['idAyah', 'idIbu'], ['idIbu', 'idAyah']] as const) {
    const [ortu, ortuLain] = [orang[milik]![slot], orang[milik]![slotLain]];
    if (!ortu || !ortuLain || orang[ortu]!.penghubung) continue;
    const id = `anakSiapa:${ortu}:${ortuLain}`;
    if (ditanyaDiKartuSendiri(kasus, ortu, ortuLain) || l.ditanyaAnakSiapa.has(id)) continue;
    const calon = anakDari(kasus, ortuLain).filter(anak => anak !== milik && orang[anak]!.statusHidup !== 'dalamKandungan'
      && (mungkinOrangTuanya(kasus, anak, slot, ortu) || (orang[anak]![slot] === ortu && !!l.jawab[`anakSiapa:${ortu}:${anak}`])));
    if (calon.length) l.ditanyaAnakSiapa.add(id);
    tanyaAnakSiapa(l, ortu, calon, { id, ...(slot === 'idAyah' ? kalimatSeayah(l.M) : kalimatSeibu(l.M)) });
  }
}

type KalimatAnakSiapa = Pick<Pertanyaan, 'pendek' | 'teks'> & {
  kurang: (orang: string) => string; ya: string; bukan: string; label: (orang: string) => string;
};
const kalimatSeayah = (nama: string): KalimatAnakSiapa => ({
  pendek: t('hitung.isian.pendek.seayah'), teks: t('hitung.isian.tanya.seayah', { nama }), kurang: orang => t('hitung.isian.kurang.seayah', { orang }),
  ya: t('hitung.isian.seayah.ya'), bukan: t('hitung.isian.seayah.bukan'), label: orang => t('hitung.isian.seayah.label', { orang, nama }),
});
const kalimatSeibu = (nama: string): KalimatAnakSiapa => ({
  pendek: t('hitung.isian.pendek.seibu'), teks: t('hitung.isian.tanya.seibu', { nama }), kurang: orang => t('hitung.isian.kurang.seibu', { orang }),
  ya: t('hitung.isian.seibu.ya'), bukan: t('hitung.isian.seibu.bukan'), label: orang => t('hitung.isian.seibu.label', { orang, nama }),
});

/** Siapa di antara `calon` yang anak `ortu`. */
function tanyaAnakSiapa(l: Lembar, ortu: IdOrang, calon: IdOrang[], kalimat: KalimatAnakSiapa & { id: string }): void {
  const { kasus } = l;
  if (!calon.length) return;
  const slot = kasus.graf.orang[ortu]!.jenisKelamin === 'L' ? 'idAyah' : 'idIbu';
  const belum = calon.filter(anak => !l.jawab[`anakSiapa:${ortu}:${anak}`]);
  const miliknya = calon.filter(anak => kasus.graf.orang[anak]![slot] === ortu);
  tambahPertanyaan(l, {
    id: kalimat.id, milik: ortu, bentuk: 'anakSiapa', pendek: kalimat.pendek, teks: kalimat.teks, orang: [], kunci: [], calon,
    pilihanAnak: { ya: kalimat.ya, bukan: kalimat.bukan, label: Object.fromEntries(calon.map(anak => [anak, kalimat.label(sebutan(kasus, anak))])) },
    kurang: belum.length ? kalimat.kurang(kapital(gabungNama(kasus, belum))) : null,
    rincian: miliknya.map(anak => barisOrang(kasus, ortu, anak)), ringkas: miliknya.length ? miliknya.map(anak => kapital(sebutan(kasus, anak))).join(', ') : t('umum.tidak_ada'),
  });
}

/** Keadaan yang membuat anaknya ikut ditanya, dan sebab yang ditulis. [R13-10] bersamaan tidak saling mewarisi; [R13-6] hilang dihitung juga sebagai wafat. */
const SEBAB_ANAK_DITANYA: Partial<Record<string, (orang: string) => string>> = {
  wafatSebelum: orang => t('hitung.isian.sebab.wafat_dulu', { orang }),
  bersamaan: orang => t('hitung.isian.sebab.bersamaan', { orang }),
  hilang: orang => t('hitung.isian.sebab.hilang', { orang }),
  belumTahu: orang => t('hitung.isian.sebab.belum_tahu', { orang }),
};

/** [R06-1] Yang terkena mani' dianggap tidak ada, jadi tidak menghijab anaknya sendiri: [R02-8] pembunuh, [R02-4] beda agama. */
function sebabTerhalang(l: Lembar, id: IdOrang): string | undefined {
  const orang = sebutDiKartu(l.kasus, id, l.milik);
  if (l.kasus.penyebabWafat?.[l.milik]?.includes(id)) return t('hitung.isian.sebab.penyebab', { orang, almarhum: l.M });
  return l.kasus.graf.orang[id]!.agama === 'nonIslam' ? t('hitung.isian.sebab.beda_agama', { orang }) : undefined;
}

function anaknyaDitanya(l: Lembar, id: IdOrang): boolean {
  if (sebabTerhalang(l, id)) return true;
  const keadaan = keadaanDi(l.kasus, l.milik, id);
  if (!SEBAB_ANAK_DITANYA[keadaan]) return false;
  return (keadaan !== 'belumTahu' && !l.kasus.belumDiisi?.includes(id)) || anakDari(l.kasus, id).some(anak => belumBertempat(l, anak, `anak:${id}`));
}

/** Anak `dari`, lalu cucu lewat anak yang tidak ikut mewarisi langsung; `dari` selain `milik` = pertanyaan susulan. */
function tanyaAnak(l: Lembar, dari: IdOrang, tingkat = 0): void {
  const semua = anakDari(l.kasus, dari);
  if (perluTanyaAnak(l, dari, semua)) {
    l.anakDiketahui.add(dari);
    tanyaOrang(l, { id: `anak:${dari}`, pemilik: dari, kunci: ['ANAK_LK', 'ANAK_PR'], sebutan: t('hitung.isian.sebut.anak'), semua,
      ...kalimatAnak(l, dari, semua.filter(anak => l.tercatat.has(anak)), tingkat) });
  }
  // Semua anak ditelusuri, juga yang barisnya ada di kartu lain.
  tanyaAnakMereka(l, semua, tingkat + 1);
}

function perluTanyaAnak(l: Lembar, dari: IdOrang, semua: IdOrang[]): boolean {
  const { kasus, milik } = l;
  if (l.anakDiketahui.has(dari) && !semua.some(anak => belumBertempat(l, anak, `anak:${dari}`))) return false;
  return dari === milik || semua.length > 0 || perluDitanya(kasus, milik, dari, 'ANAK_LK') || perluDitanya(kasus, milik, dari, 'ANAK_PR');
}

function kalimatAnak(l: Lembar, dari: IdOrang, lama: IdOrang[], tingkat: number): Pick<Pertanyaan, 'pendek' | 'teks' | 'keterangan' | 'tambahan'> {
  const orang = sebutDiKartu(l.kasus, dari, l.milik);
  // Label pendek tetap ringkas; kalimat panjangnya sudah ada di pertanyaan.
  const orangPendek = sebutan(l.kasus, dari);
  const sendiri = dari === l.milik;
  const sebab = sebabTerhalang(l, dari) ?? SEBAB_ANAK_DITANYA[keadaanDi(l.kasus, l.milik, dari)]?.(orang) ?? t('hitung.isian.sebab.wafat', { orang });
  const pendekSendiri = lama.length ? t('hitung.isian.pendek.anak_lain') : t('hitung.kanvas.pendek_anak');
  const pendekSusulan = lama.length ? t('hitung.isian.pendek.anak_orang_lain', { orang: orangPendek }) : t('hitung.isian.pendek.anak_orang', { orang: orangPendek });
  const keteranganBaru = sendiri ? t('hitung.isian.ket.anak_kandung') : t('hitung.isian.ket.anak_ikut');
  // Anak yang ditambahkan di kartu ini tidak dianggap anak suami atau istrinya: anak bersama ditambahkan di kartu mereka.
  const orangTuaLain = sendiri ? gabung(orangTuaBerkartu(l).map(id => sebutan(l.kasus, id))) : '';
  return {
    pendek: sendiri ? pendekSendiri : pendekSusulan,
    teks: lama.length ? t('hitung.isian.tanya.anak_lain', { orang }) : t('hitung.isian.tanya.anak', { orang }),
    keterangan: [lama.length ? sudahTercatat(l.kasus, lama) : keteranganBaru,
      ...(orangTuaLain ? [t('hitung.isian.ket.anak_bersama_di_kartunya', { orang: orangTuaLain })] : [])].join(' '),
    ...(sendiri ? {} : { tambahan: { tingkat, sebab } }),
  };
}

// ─── Orang tua, kakek, nenek ──────────────────────────────────────────────────

/** Orang tua anak yang wafat belakangan: pilih dari istri atau suami yang tercatat, bukan membuat orang baru. */
function tanyaIbuAtauAyah(l: Lembar): void {
  if (l.urutan > 0) (['ibu', 'ayah'] as const).forEach(siapa => pilihOrangTua(l, l.milik, siapa));
}

/** Suami, istri, atau mantan (yang tercatat) dari orang tua yang lain; kosong = tidak ada yang bisa dipilih, atau orangnya sudah disebut. */
function calonOrangTua(l: Lembar, anak: IdOrang, siapa: 'ibu' | 'ayah'): IdOrang[] {
  const { graf: { orang } } = l.kasus;
  const [slot, slotLain] = siapa === 'ibu' ? ['idIbu', 'idAyah'] as const : ['idAyah', 'idIbu'] as const;
  const [tercatat, diketahui] = [orang[anak]![slot], orang[anak]![slotLain]];
  const sudahDisebut = !!tercatat && !orang[tercatat]!.penghubung;
  if (!diketahui || orang[diketahui]!.penghubung || (sudahDisebut && !l.jawab[`${siapa}:${anak}`])) return [];
  return pasanganAtauMantan(l.kasus, diketahui, anakDari(l.kasus, diketahui).filter(satu => satu !== anak)).filter(satu => sudahDisebut || mungkinOrangTuanya(l.kasus, anak, slot, satu));
}

/** `kakekNenek` = sebutan yang dicari bila ia kakek atau nenek pemilik kartu, supaya tidak terbaca "ayah ayah Cucu". */
function pilihOrangTua(l: Lembar, anak: IdOrang, siapa: 'ibu' | 'ayah', { orang = sebutDiKartu(l.kasus, anak, l.milik), kakekNenek }: { orang?: string; kakekNenek?: string } = {}): void {
  const id = `${siapa}:${anak}`;
  const calon = calonOrangTua(l, anak, siapa);
  if (!calon.length || l.ditanyaAnakSiapa.has(id)) return;
  l.ditanyaAnakSiapa.add(id);
  const kalimat = kakekNenek
    ? { pendek: kakekNenek, teks: t('hitung.isian.tanya.siapa_kakek_nenek', { orang: kakekNenek.charAt(0).toLowerCase() + kakekNenek.slice(1) }), kurang: t('hitung.isian.kurang.siapa_kakek_nenek') }
    : siapa === 'ibu' ? { pendek: t('hitung.isian.pendek.ibu', { orang }), teks: t('hitung.isian.tanya.ibu', { orang }), kurang: t('hitung.isian.kurang.ibu') }
    : { pendek: t('hitung.isian.pendek.ayah', { orang }), teks: t('hitung.isian.tanya.ayah', { orang }), kurang: t('hitung.isian.kurang.ayah') };
  tanyaPilih(l, { id, bentuk: 'pilih', ...kalimat,
    pilihan: [...calon.map(satu => [satu, kapital(sebutan(l.kasus, satu))] as [string, string]), ['lain', t('hitung.isian.pilihan.orang_lain')]] });
}

/** Kakek atau nenek, dan orang tua almarhum yang menghubungkannya. */
const LEWAT: Partial<Record<KunciAhliWaris, readonly ['idAyah' | 'idIbu', 'ibu' | 'ayah']>> = {
  KAKEK: ['idAyah', 'ayah'], NENEK_DARI_AYAH: ['idAyah', 'ibu'], NENEK_DARI_IBU: ['idIbu', 'ibu'],
};

/** Kakek atau nenek yang mewarisi bisa jadi suami atau istri yang sudah tercatat: dipilih dulu, sebelum ditanya masih hidup atau tidak. */
function tanyaOrangTuaDariOrangTua(l: Lembar): void {
  if (l.urutan === 0) return;
  KAKEK_NENEK.forEach(kunci => {
    const [slot, siapa] = LEWAT[kunci]!;
    const orangTua = l.kasus.graf.orang[l.milik]![slot];
    if (!orangTua) return;
    const perlu = semuaTerjawab(l) && !orangTetap(l.kasus, l.milik, kunci) && perluDitanya(l.kasus, l.milik, l.milik, kunci);
    if (perlu || l.jawab[`${siapa}:${orangTua}`]) pilihOrangTua(l, orangTua, siapa, l.kasus.graf.orang[orangTua]!.nama?.trim() ? {} : { kakekNenek: sebutTetap(l.kasus, l.milik, kunci) });
  });
}

/** "Siapa ibunya?" menentukan orangnya; menanyakan keadaannya sebelum itu dijawab membuat orang kedua. */
const menungguDipilih = (l: Lembar, anak: IdOrang, siapa: 'ibu' | 'ayah'): boolean =>
  !l.jawab[`${siapa}:${anak}`] && l.ditanyaAnakSiapa.has(`${siapa}:${anak}`);

function kakekNenekDitanya(l: Lembar, kunci: KunciAhliWaris): boolean {
  const [slot, siapa] = LEWAT[kunci]!;
  const orangTua = l.kasus.graf.orang[l.milik]![slot];
  return !orangTua || !menungguDipilih(l, orangTua, siapa);
}

const sebutKecil = (kunci: KunciAhliWaris[]) => gabung(kunci.map(satu => SEBUTAN_TETAP[satu]!.toLowerCase()));

/** [R04-4][R04-5] ayah dan ibu tidak pernah terhijab hirman, jadi selalu ditanya walaupun ada anak. */
function tanyaOrangTua(l: Lembar): void {
  const punyaKeturunan = anakDari(l.kasus, l.milik).length > 0;
  tanyaTetap(l, {
    id: `orangTua:${l.milik}`, pendek: t('hitung.kanvas.pendek_orang_tua'),
    kunci: [...(menungguDipilih(l, l.milik, 'ayah') ? [] : ['AYAH' as const]), ...(menungguDipilih(l, l.milik, 'ibu') ? [] : ['IBU' as const])],
    teks: slot => t('hitung.isian.tanya.masih_hidup', { siapa: sebutKecil(slot), almarhum: l.M }),
    alasan: slot => (punyaKeturunan ? t('hitung.isian.ket.tetap_mewarisi', { siapa: kapital(sebutKecil(slot)) }) : undefined),
  });
}

/** "kakek dan nenek", "nenek", dan seterusnya, menurut posisi yang ditanya. */
const sebutKakekNenek = (slot: KunciAhliWaris[]): string => gabung([
  ...(slot.includes('KAKEK') ? [t('narasi.umum.ahli_waris.kakek')] : []),
  ...(slot.some(satu => satu !== 'KAKEK') ? [t('hitung.isian.sebut.nenek')] : []),
]);

function tanyaKakekNenek(l: Lembar): void {
  const id = `kakekNenek:${l.milik}`;
  const sudahBerisi = KAKEK_NENEK.some(kunci => {
    const ada = orangTetap(l.kasus, l.milik, kunci);
    return !!ada && belumBertempat(l, ada, id);
  });
  if (!semuaTerjawab(l) && !sudahBerisi) return;
  tanyaTetap(l, {
    id, pendek: t('hitung.isian.pendek.kakek_nenek'), kunci: KAKEK_NENEK.filter(kunci => kakekNenekDitanya(l, kunci)),
    teks: slot => {
      const satuNenek = slot.length === 1 && slot[0] !== 'KAKEK';
      if (!satuNenek) return t('hitung.isian.tanya.masih_hidup', { siapa: sebutKakekNenek(slot), almarhum: l.M });
      return slot[0] === 'NENEK_DARI_IBU' ? t('hitung.isian.tanya.nenek_pihak_ibu', { almarhum: l.M })
        : t('hitung.isian.tanya.nenek_pihak_ayah', { almarhum: l.M });
    },
    alasan: slot => alasanKakekNenek(l, slot),
  });
}

/** [R04-6][R04-8] ibu menghijab semua nenek; ayah menghijab kakek dan nenek dari pihaknya. Alasan ditulis hanya bila penghalangnya sudah wafat. */
function alasanKakekNenek(l: Lembar, slot: KunciAhliWaris[]): string | undefined {
  const { kasus, milik } = l;
  const penghalang = [
    ...(slot.some(satu => satu !== 'NENEK_DARI_IBU') ? ['idAyah' as const] : []),
    ...(slot.some(satu => satu !== 'KAKEK') ? ['idIbu' as const] : []),
  ];
  const wafat = sudahWafatSaat(kasus, milik);
  const sudahTiada = (id: IdOrang | undefined) => !!id && !kasus.graf.orang[id]!.penghubung
    && (wafat.has(id) || ['wafatSebelum', 'bersamaan'].includes(keadaanDi(kasus, milik, id)));
  if (!penghalang.every(sisi => sudahTiada(kasus.graf.orang[milik]![sisi]))) return undefined;
  const alasan = t('hitung.isian.ket.kakek_karena', {
    penghalang: gabung(penghalang.map(sisi => (sisi === 'idAyah' ? t('narasi.umum.ahli_waris.ayah') : t('narasi.umum.ahli_waris.ibu')))), almarhum: l.M });
  const tetap = anakDari(kasus, milik).length ? ` ${t('hitung.isian.ket.tetap_mewarisi', { siapa: kapital(sebutKakekNenek(slot)) })}` : '';
  return `${alasan}${tetap}`;
}

// ─── Saudara dan kerabat jauh ─────────────────────────────────────────────────

/** Apakah jenis ini menentukan sesuatu, dinilai pada `keadaan`. */
type Perlu = (keadaan: Kasus, kunci: KunciAhliWaris) => boolean;

/** Jenis kerabat dinilai seolah pertanyaan ini masih kosong, supaya isian di dalamnya tidak menghilangkan baris lain. */
function jenisStabil(
  l: Lembar, id: string, jenis: KunciAhliWaris[], boleh: (kunci: KunciAhliWaris) => boolean, perlu: Perlu, mengurangi: Perlu = () => false,
) {
  const { kasus, milik } = l;
  const isi = jenis.flatMap(kunci => orangDenganKunci(kasus, milik, kunci)).filter(satu => belumBertempat(l, satu, id));
  const kosong = singkirkan(kasus, id, isi);
  const kunci = jenis.filter(satu => orangDenganKunci(kasus, milik, satu).some(orang => isi.includes(orang))
    || (boleh(satu) && perlu(kosong, satu)));
  // "Boleh dilewati" tidak berlaku bagi yang tidak mewarisi tetapi mengurangi bagian orang lain.
  return { kunci, kosong, tidakDapat: alasanTidakDapat(l, id, isi, kunci.filter(satu => !mengurangi(kosong, satu)), perlu) };
}
/** Yang belum lengkap tidak ikut dinilai, supaya keterangannya tidak berkedip saat orang baru ditambahkan. */
function alasanTidakDapat(
  l: Lembar, idTanya: string, isi: IdOrang[], kunci: KunciAhliWaris[], perlu: Perlu,
): Partial<Record<KunciAhliWaris, string>> {
  const { kasus } = l;
  const lengkap = isi.filter(id => kurangOrang(kasus, id) === null);
  if (!lengkap.length) return {};
  const dasar = singkirkan(kasus, idTanya, isi.filter(id => !lengkap.includes(id)));
  const penentu = calonPenentu(l, lengkap);
  return Object.fromEntries(kunci.filter(satu => !perlu(dasar, satu)).map(satu => {
    const sebab = penentu.filter(id => perlu(singkirkan(dasar, idTanya, [id]), satu)).map(id => sebutDiKalimat(kasus, id));
    return [satu, t('hitung.isian.ket.tidak_dapat', { sebab: sebab.length ? gabung(sebab) : t('hitung.isian.kerabat_diisi') })];
  }));
}

/**
 * Yang kepergiannya seorang diri bisa mengubah hajb. Ambang hajb hanya "ada" dan "dua atau lebih" [R06-3], jadi jenis yang
 * diisi tiga orang atau lebih tidak perlu dicoba satu per satu.
 */
function calonPenentu(l: Lembar, ids: IdOrang[]): IdOrang[] {
  const banyak = [...SAUDARA, ...JAUH].map(kunci => orangDenganKunci(l.kasus, l.milik, kunci)).filter(sejenis => sejenis.length > 2).flat();
  return ids.filter(id => !banyak.includes(id));
}

/** Kandung, sebapak, atau seibu: laki-laki dan perempuan satu jalur saling memengaruhi (ta'shib bil ghair, muqasamah [R08-3]). */
const sejalur = (kunci: KunciAhliWaris): KunciAhliWaris[] => SAUDARA.filter(satu => satu.split('_')[1] === kunci.split('_')[1]);

const saudaraMewarisi = (milik: IdOrang): Perlu => (keadaan, kunci) =>
  sejalur(kunci).some(satu => perluDitanya(keadaan, milik, milik, satu));
const saudaraMengurangi = (milik: IdOrang): Perlu => (keadaan, kunci) =>
  sejalur(kunci).some(satu => dikurangiOleh(keadaan, milik, milik, satu).length > 0);

/** Saudara ditanya tetapi tak satu jenis pun mewarisi: sebutkan bagian siapa yang dikuranginya. */
function alasanSaudara(l: Lembar, kosong: Kasus, kunci: KunciAhliWaris[]): string {
  const { milik } = l;
  const dasar = t('hitung.isian.ket.saudara');
  if (kunci.some(satu => perluDitanya(kosong, milik, milik, satu))) return dasar;
  const dikurangi = [...new Set(kunci.flatMap(satu => dikurangiOleh(kosong, milik, milik, satu)))];
  if (!dikurangi.length) return dasar;
  const siapa = gabung(dikurangi.map(id => sebutDiKalimat(l.kasus, id)));
  return `${dasar} ${t('hitung.isian.ket.saudara_mengurangi', { siapa })}`;
}

function tanyaSaudara(l: Lembar): void {
  const { kasus, milik } = l;
  const { idAyah, idIbu } = kasus.graf.orang[milik]!;
  const id = `saudara:${milik}`;
  // Pertanyaan yang sudah pernah dijawab tetap tampil walau ada pertanyaan baru di atasnya; kalau tidak, ia hilang lalu muncul lagi.
  const beres = semuaTerjawab(l) || !!l.jawab[id];
  const sudahDiketahui = (kunci: KunciAhliWaris) =>
    (!kunci.endsWith('SEIBU') && l.anakDiketahui.has(idAyah)) || (!kunci.endsWith('SEBAPAK') && l.anakDiketahui.has(idIbu));
  const semua = SAUDARA.flatMap(kunci => orangDenganKunci(kasus, milik, kunci));
  const mewarisi = saudaraMewarisi(milik);
  const mengurangi = saudaraMengurangi(milik);
  const { kunci, kosong, tidakDapat } = jenisStabil(l, id, SAUDARA, satu => beres && !sudahDiketahui(satu),
    (keadaan, satu) => mewarisi(keadaan, satu) || mengurangi(keadaan, satu), mengurangi);
  if (!kunci.length) return;
  const lama = semua.filter(satu => l.tercatat.has(satu));
  if (kunci.includes('SAUDARA_KANDUNG') && kunci.includes('SAUDARA_SEBAPAK')) l.anakDiketahui.add(idAyah);
  if (kunci.includes('SAUDARA_KANDUNG') && kunci.includes('SAUDARA_SEIBU')) l.anakDiketahui.add(idIbu);
  tanyaOrang(l, { id, kunci, tidakDapat, semua, sebutan: t('hitung.saudara'), pendek: t('hitung.isian.pendek.saudara'),
    keterangan: alasanSaudara(l, kosong, kunci),
    teks: lama.length ? t('hitung.isian.tanya.saudara_lain', { almarhum: l.M }) : t('hitung.isian.tanya.saudara', { almarhum: l.M }) });
}

/**
 * Dipanggil tepat sesudah pertanyaan jenisnya, supaya pertanyaan susulan menempel pada sebabnya.
 * Keturunan saudara, keponakan, paman, dan sepupu, juga yang barisnya ada di kartu lain (saudara almarhum kedua = anak almarhum
 * pertama). Anak keponakan atau sepupu tidak punya jenis di daftar, jadi hanya bisa dicapai lewat orang tuanya.
 */
function tanyaAnakKerabat(l: Lembar, jenis: KunciAhliWaris[], kecuali: IdOrang[] = []): void {
  tanyaAnakMereka(l, jenis.flatMap(kunci => orangDenganKunci(l.kasus, l.milik, kunci)).filter(satu => !kecuali.includes(satu)), 1);
}

function tanyaAnakMereka(l: Lembar, orang: IdOrang[], tingkat: number): void {
  const berkartu = daftarPemilikHarta(l.kasus);
  // Almarhum berkartu ditanya anaknya di kartunya sendiri. Bila kartu itu sudah lewat, keturunannya tetap ditelusuri: yang
  // mewarisi di sana bisa terhalang di sini, sehingga anaknya naik [R06-1].
  orang.filter(satu => (berkartu.includes(satu) ? l.sudahLewat.has(satu) : anaknyaDitanya(l, satu))).forEach(satu => tanyaAnak(l, satu, tingkat));
}

function tanyaKerabatJauh(l: Lembar): void {
  const id = `jauh:${l.milik}`;
  const beres = semuaTerjawab(l) || !!l.jawab[id];
  // Saudara kakek berperan paman di engine, tetapi tempatnya di pertanyaan saudara kakek, bukan di sini.
  const dikecualikan = new Set(saudaraKakek(l.kasus, l.milik));
  const semua = JAUH.flatMap(kunci => orangDenganKunci(l.kasus, l.milik, kunci)).filter(satu => !dikecualikan.has(satu));
  const tanpaMereka = { ...l, tercatat: new Set([...l.tercatat, ...dikecualikan]) };
  const { kunci, tidakDapat } = jenisStabil(tanpaMereka, id, JAUH, () => beres, (keadaan, satu) => perluDitanya(keadaan, l.milik, l.milik, satu));
  if (!kunci.length) return;
  // Paman yang dicatat sebagai saudara kakek di kartu lain tetap terlihat di sini, supaya tidak ditambahkan untuk kedua kalinya.
  const diSaudaraKakek = semua.filter(satu => l.jawab[`tempat:${satu}`]?.startsWith('saudaraKakek:'));
  const keterangan = [t('hitung.isian.ket.jauh'), ...(diSaudaraKakek.length
    ? [t('hitung.isian.ket.sudah_saudara_kakek', { daftar: diSaudaraKakek.map(satu => kapital(sebutan(l.kasus, satu))).join(', ') })] : [])].join(' ');
  tanyaOrang(l, { id, kunci, tidakDapat, semua, sebutan: t('narasi.umum.kerabat'), pendek: t('hitung.isian.pendek.jauh'),
    teks: t('hitung.isian.tanya.jauh', { almarhum: l.M }), keterangan,
    ringkasKosong: diSaudaraKakek.length ? t('hitung.isian.ringkas.saudara_kakek') : undefined });
}

// ─── Saudara kakek ────────────────────────────────────────────────────────────

const SAUDARA_LAKI: KunciAhliWaris[] = ['SAUDARA_KANDUNG', 'SAUDARA_SEBAPAK'];

function saudaraKakek(kasus: Kasus, milik: IdOrang): IdOrang[] {
  const kakek = orangTetap(kasus, milik, 'KAKEK');
  return kakek ? SAUDARA_LAKI.flatMap(kunci => orangDenganKunci(kasus, kakek, kunci)) : [];
}

/** [R03-2] Paman mencakup paman ayah: saudara laki-laki kakek, ditanya bila engine memberinya bagian. */
function tanyaSaudaraKakek(l: Lembar): void {
  const { kasus, milik } = l;
  const kakek = orangTetap(kasus, milik, 'KAKEK');
  const id = `saudaraKakek:${kakek}`;
  if (!kakek || l.ditanyaAnakSiapa.has(id)) return;
  const semua = saudaraKakek(kasus, milik);
  const sudahAda = !!l.jawab[id] || semua.some(satu => belumBertempat(l, satu, id));
  // Sudah tercatat semua di pertanyaan lain (paman di kartu sebelumnya): bertanya lagi membuat orang kedua.
  if (!sudahAda && (semua.length || !(semuaTerjawab(l) && SAUDARA_LAKI.some(kunci => perluDitanya(kasus, milik, kakek, kunci))))) return;
  l.ditanyaAnakSiapa.add(id);
  const orang = sebutDiKartu(kasus, kakek, milik, t('narasi.umum.ahli_waris.kakek'));
  tanyaOrang(l, { id, pemilik: kakek, kunci: SAUDARA_LAKI, semua, sebutan: t('hitung.saudara'), pendek: t('hitung.isian.pendek.saudara_kakek'),
    teks: t('hitung.isian.tanya.saudara_kakek', { orang }),
    ...(keadaanDi(kasus, milik, kakek) === 'hidup' ? {} : { tambahan: { tingkat: 1, sebab: t('hitung.isian.sebab.wafat', { orang }) } }) });
  tanyaAnakMereka(l, saudaraKakek(kasus, milik), 2);
}

// ─── Kamu siapanya ────────────────────────────────────────────────────────────

/** Paling akhir, sesudah yang lain beres, dan boleh dilewati: tidak memengaruhi hitungan. */
function tanyaKamu(lembar: Lembar[]): void {
  const l = lembar.at(-1)!;
  const { kasus, jawab } = l;
  const dijawab = kasus.saya !== undefined || !!jawab['kamu'];
  if (!dijawab && !lembar.every(semuaTerjawab)) return;
  const almarhum = new Set(daftarAlmarhum(kasus));
  const calon = orangNyata(kasus).filter(id => !almarhum.has(id) && ['hidup', 'khuntsa'].includes(keadaanOrang(kasus, id)));
  if (!calon.length) return;
  const pilihan: Array<[string, string]> = [...calon.map((id): [string, string] => [id, labelKamu(kasus, id)]), ['lain', t('hitung.isian.kamu.orang_lain')]];
  const nilai = nilaiPilihan(kasus, { id: 'kamu' });
  tambahPertanyaan(l, { id: 'kamu', milik: l.milik, bentuk: 'pilih', orang: [], kunci: [], pilihan, kurang: null, menunggu: !dijawab,
    pendek: t('hitung.isian.kamu.pendek'), teks: t('hitung.isian.kamu.tanya', { almarhum: sebutan(kasus, kasus.graf.idPewaris) }),
    keterangan: t('hitung.isian.kamu.keterangan'),
    ringkas: pilihan.find(([satu]) => satu === nilai)?.[1] ?? t('hitung.isian.kamu.dilewati') });
}

const labelKamu = (kasus: Kasus, id: IdOrang): string =>
  (kasus.graf.orang[id]!.nama ? `${kasus.graf.orang[id]!.nama} (${sebutPeran(kasus, id).toLowerCase()})` : kapital(sebutan(kasus, id)));

// ─── Dzawil arham ─────────────────────────────────────────────────────────────

/**
 * Hanya di kartu almarhum pertama, dan di akhirnya: jawaban agama dan penyebab wafat ikut menentukan apakah ada jatahnya.
 * [R14-5] ditanya bila sisa atau seluruh harta bisa jatuh kepada mereka.
 */
function tanyaDzawilArham(l: Lembar): void {
  const { kasus, milik } = l;
  const id = `dzawilArham:${milik}`;
  const kerabat = new Set(daftarDzawilArham(kasus.graf, milik));
  const terhitung = new Set(Object.values(hitungIsian(kasus.graf, milik)).flatMap(ids => ids ?? []));
  const adaJatah = adaJatahDzawilArham(kasus);
  // Yang ditambahkan dari sini dan tidak diambil pertanyaan lain tetap bertempat di sini.
  let calon = orangNyata(kasus).filter(satu => kerabat.has(satu) || l.jawab[tandaLewatDzawil(satu)]);
  // Terhitung engine tetapi tak punya pertanyaan lain: dipisah, supaya "Tidak" dzawil arham tidak menghapusnya.
  let lain = orangNyata(kasus).filter(satu => terhitung.has(satu) && !calon.includes(satu) && belumBertempat(l, satu, `kerabatLain:${milik}`));
  if (!adaJatah && !calon.some(satu => kerabat.has(satu))) {
    lain = [...calon.filter(satu => belumBertempat(l, satu, id)), ...lain];
    calon = [];
  }
  tanyaKerabatDzawil(l, id, calon, kerabat, adaJatah);
  tanyaKerabatLain(l, lain);
}

function tanyaKerabatDzawil(l: Lembar, id: string, calon: IdOrang[], kerabat: Set<IdOrang>, adaJatah: boolean): void {
  const isi = calon.filter(satu => belumBertempat(l, satu, id));
  const jawaban = l.jawab[id];
  // Yang sudah dijawab atau berisi tidak berkedip saat jawaban lain diubah.
  if (!isi.length && jawaban !== 'tidak' && !(adaJatah && (jawaban === 'ya' || semuaTerjawab(l)))) return;
  const lama = calon.filter(satu => !isi.includes(satu));
  // Hanya dzawil arham yang menjawab "Ya"; yang lain sekadar bertempat, dan tanpa jatah tak ada yang perlu dijawab.
  const terisi = isi.some(satu => kerabat.has(satu)) || (jawaban === 'ya' && lama.some(satu => kerabat.has(satu) && l.jawab[tandaLewatDzawil(satu)]))
    || (isi.length > 0 && !adaJatah);
  const pendek = t('hitung.kanvas.pendek_dzawil_arham');
  tanyaOrang(l, { id, kunci: [], sebutan: pendek, semua: calon, pendek, terisi, kurangKosong: t('hitung.isian.kurang.dzawil'),
    ...(lama.length ? { teks: t('hitung.isian.tanya.dzawil_lain', { almarhum: l.M }), keterangan: sudahTercatat(l.kasus, lama) }
      : { teks: t('hitung.kanvas.tanya_dzawil_arham', { nama: l.M }) }) });
}

/** Sekadar tempat untuk membuka dan mengubah mereka: tidak ada yang perlu dijawab. */
function tanyaKerabatLain(l: Lembar, lain: IdOrang[]): void {
  if (!lain.length) return;
  const pendek = t('hitung.isian.pendek.kerabat_lain');
  tanyaOrang(l, { id: `kerabatLain:${l.milik}`, kunci: [], sebutan: pendek, semua: lain, pendek, terisi: true,
    teks: t('hitung.isian.tanya.kerabat_lain', { almarhum: l.M }), keterangan: t('hitung.isian.keterangan.kerabat_lain') });
}

// ─── Kehamilan, agama, penyebab wafat ─────────────────────────────────────────

/** Ditanya sesudah daftar keluarganya beres, karena calonnya diambil dari daftar itu. */
function tanyaHalLain(l: Lembar): void {
  // Jawabannya bisa memunculkan pertanyaan anak di atasnya; yang sudah dijawab tidak boleh ikut hilang.
  if (!semuaTerjawab(l) && !l.jawab[`agama:${l.milik}`] && !l.jawab[`sebab:${l.milik}`]) return;
  tanyaKehamilan(l);
  const { kasus, milik } = l;
  const wafat = sudahWafatSaat(kasus, milik);
  // [R13-6] yang hilang mungkin masih hidup, jadi agama dan perannya tetap ditanya.
  const berperan = new Set(Object.values(hitungIsian(kasus.graf, milik)).flat());
  // Dzawil arham tidak punya jenis, tetapi agama dan perannya dalam wafatnya tetap menentukan [R02-4][R02-8].
  if (l.urutan === 0) daftarDzawilArham(kasus.graf, milik).forEach(id => berperan.add(id));
  const keluarga = Object.values(kasus.graf.orang)
    .filter(orang => !wafat.has(orang.id) && (orang.statusHidup === 'hidup' || orang.statusHidup === 'mafqud') && !orang.penghubung && berperan.has(orang.id)).map(orang => orang.id);
  tanyaAgama(l, keluarga.filter(id => !l.ditanyaAgama.has(id)));
  tanyaSebabWafat(l, keluarga);
}

/**
 * [R13-1] 13a.1: satu pertanyaan untuk semua perempuan yang janinnya mengubah bagian; relevan atau tidaknya diuji ke engine.
 * Yang tidak tercatat (istri lain ayah, janda anak) ditawarkan lewat laki-lakinya. Janin yang tercatat belum lahir sampai
 * sekarang, jadi yang sudah diakui di kartu lebih awal pasti masih dikandung di kartu ini: tidak ditanyakan lagi.
 */
function tanyaKehamilan(l: Lembar): void {
  const { kasus, milik } = l;
  const lebihAwal = daftarPemilikHarta(kasus).slice(0, l.urutan);
  const calonIbu = calonIbuDiKartu(kasus, milik);
  const diakui = new Set(calonIbu.map(({ idIbu }) => idIbu).filter(idIbu => lebihAwal.some(mayit => l.jawab[tandaHamil(mayit, idIbu)] === 'ya')));
  const perempuan = calonIbu.filter(({ idIbu, idAyahSah, calonAyah }) => !diakui.has(idIbu) && (l.jawab[tandaHamil(milik, idIbu)] === 'ya'
    || [idAyahSah, ...calonAyah].some(ayah => perluJanin(kasus, milik, idIbu, ayah)))).map(({ idIbu }) => idIbu);
  const suami = suamiPerempuanTakTercatat(l);
  const calon = [...perempuan, ...suami];
  if (calon.length) {
    const label = Object.fromEntries(suami.map(id => [id, sebutIstriDari(kasus, milik, id)]));
    // [R02-1] talak raj'i dalam iddah masih nikah, jadi tempatnya di pertanyaan pasangan; [R02-3] sesudah talak ba'in ia tidak mewarisi, janinnya tetap.
    const petunjuk = suami.includes(milik) ? { petunjuk: { [milik]: t('hitung.isian.ket.mantan_istri', { almarhum: l.M }) } } : {};
    // Daftar centang baru tampil sesudah "Ada", jadi mantan istri harus sudah tersebut di keterangannya.
    const terdepan = calon.slice(0, MAKS_NAMA_DI_KALIMAT);
    if (suami.includes(milik) && !terdepan.includes(milik)) terdepan.splice(-1, 1, milik);
    const penjelasan = calon.length === 1 && calon[0] === milik ? t('hitung.isian.ket.kehamilan_mantan', { almarhum: l.M })
      : t('hitung.isian.ket.kehamilan', { contoh: terdepan.map(id => sebutCalon(kasus, { label }, id)).join(', ') });
    const sudahDicatat = [...[...diakui].map(id => kapital(sebutan(kasus, id))), ...[...l.janinLainDisebut].map(id => sebutIstriDari(kasus, milik, id))];
    tanyaCentang(l, { id: idKehamilan(milik), pendek: t('hitung.isian.pendek.kehamilan_keluarga'), calon, label, ...petunjuk, buka: 'ada',
      pilihan: [['tidak', t('umum.tidak_ada')], ['ada', t('umum.ada')]], teks: t('hitung.isian.tanya.kehamilan', { almarhum: l.M }),
      keterangan: [penjelasan, ...(sudahDicatat.length ? [t('hitung.isian.ket.sudah_tercatat', { daftar: sudahDicatat.join(', ') })] : [])].join(' ') });
    dicentang(kasus, { id: idKehamilan(milik), milik, calon: suami }).forEach(satu => l.janinLainDisebut.add(satu));
  }
  for (const { idIbu, idAyahSah } of calonIbu) {
    if (!diakui.has(idIbu) && l.jawab[tandaHamil(milik, idIbu)] !== 'ya') continue;
    tanyaKehamilanSama(l, idIbu, idAyahSah);
    tanyaAyahJanin(l, idIbu, diakui.has(idIbu));
  }
}

/** Laki-laki yang anaknya dari perempuan yang tidak tercatat mengubah bagian. Almarhum sendiri paling atas (mantan istrinya); kerabat yang sudah wafat paling bawah: jarang ada yang masih hamil dari mereka. */
function suamiPerempuanTakTercatat({ kasus, milik, urutan, janinLainDisebut }: Lembar): IdOrang[] {
  const lebihAwal = daftarPemilikHarta(kasus).slice(0, urutan);
  // Janinnya pasti sudah dikandung waktu ia wafat, jadi jawaban di kartunya sendiri berlaku juga di kartu sesudahnya.
  const sudahDijawabDiKartunya = (id: IdOrang) => lebihAwal.includes(id) && !!kasus.jawaban?.[tandaDisebut(id, id)];
  const suami = Object.values(kasus.graf.orang).filter(satu => satu.jenisKelamin === 'L' && !satu.khuntsa && !satu.penghubung && satu.statusHidup !== 'dalamKandungan'
    && !sudahDijawabDiKartunya(satu.id) && !janinLainDisebut.has(satu.id) && (kartuPenyebut(kasus, satu.id).includes(milik) || perluJaninLain(kasus, milik, satu.id))).map(satu => satu.id);
  const kerabat = suami.filter(id => id !== milik);
  return [...suami.filter(id => id === milik), ...kerabat.filter(id => !sudahTiada(kasus, milik, id)), ...kerabat.filter(id => sudahTiada(kasus, milik, id))];
}

const sudahTiada = (kasus: Kasus, milik: IdOrang, id: IdOrang): boolean => kasus.graf.orang[id]!.statusHidup === 'wafat' || sudahWafatSaat(kasus, milik).has(id);

/** "Istri lain Ayah": "lain" bila istrinya, atau ibu anaknya, sudah tercatat. */
export function sebutIstriDari(kasus: Kasus, milik: IdOrang, idSuami: IdOrang): string {
  // Di kartu lain namanya disebut, supaya tidak tertukar dengan mantan istri almarhum pertama.
  if (idSuami === milik && milik === kasus.graf.idPewaris) return t('hitung.isian.sebut.mantan_istri');
  const siapa = sebutan(kasus, idSuami);
  if (idSuami === milik || istriSudahTercatat(kasus, idSuami)) {
    const tanpaNama = idSuami === kasus.graf.idPewaris && !kasus.graf.orang[idSuami]!.nama?.trim();
    return t('hitung.isian.sebut.mantan_istri_dari', { orang: tanpaNama ? t('hitung.isian.sebut.almarhum_pertama') : siapa });
  }
  const orang = sudahTiada(kasus, milik, idSuami) ? t('hitung.isian.sebut.mendiang', { orang: siapa }) : siapa;
  return pasanganAtauMantan(kasus, idSuami, anakDari(kasus, idSuami)).length ? t('hitung.isian.sebut.istri_lain_dari', { orang }) : t('hitung.isian.sebut.istri_dari', { orang });
}

/** Semua istri almarhum ditanyakan di kartunya, jadi perempuan tak tercatat yang hamil darinya bukan istrinya lagi waktu ia wafat. */
const istriSudahTercatat = (kasus: Kasus, id: IdOrang): boolean => daftarPemilikHarta(kasus).includes(id)
  && (!!kasus.jawaban?.[`pasangan:${id}`] || pasanganDari(kasus, id).length > 0);

/** Istri yang baru dicatat sesudah "istri lain" suaminya dicentang: bisa jadi perempuan itu dia, dan satu janin tidak boleh terhitung dua. */
function tanyaKehamilanSama(l: Lembar, idIbu: IdOrang, idSuami?: IdOrang): void {
  const id = tandaKehamilanSama(l.milik, idIbu);
  if (!l.jawab[id] || !idSuami || !janinLainDari(l.kasus, idSuami)) return;
  tanyaPilih(l, { id, bentuk: 'pilih', pendek: t('hitung.isian.pendek.kehamilan_sama'), kurang: t('hitung.isian.kurang.ya_tidak'),
    teks: t('hitung.isian.tanya.kehamilan_sama', { orang: sebutan(l.kasus, idIbu), lain: sebutIstriDari(l.kasus, l.milik, idSuami) }),
    pilihan: [['sama', t('hitung.isian.pilihan.hamil_orang_sama')], ['lain', t('hitung.isian.pilihan.hamil_berdua')]] });
}

/** [KB 00 konvensi 4] ayahnya menentukan kandung, sebapak, atau seibu; ditanya di kartu pertama yang bagiannya berubah karenanya. */
function tanyaAyahJanin(l: Lembar, idIbu: IdOrang, sudahDiakui: boolean): void {
  const { kasus, milik } = l;
  const janin = Object.values(kasus.graf.orang).find(satu => satu.statusHidup === 'dalamKandungan' && satu.idIbu === idIbu);
  if (!janin) return;
  const ayahPenting = (mayit: IdOrang) => calonIbuDiKartu(kasus, mayit).some(calon => calon.idIbu === idIbu && !samaSiapaPunAyahnya(kasus, mayit, idIbu, calon.calonAyah));
  const tetapTampil = !sudahDiakui && !!l.jawab[`ayah:${janin.id}`] && !daftarPemilikHarta(kasus).slice(l.urutan + 1).some(ayahPenting);
  if (tetapTampil || ayahPenting(milik)) pilihOrangTua(l, janin.id, 'ayah', { orang: t('hitung.isian.sebut.janin_dari', { orang: sebutan(kasus, idIbu) }) });
}

function tanyaAgama(l: Lembar, calon: IdOrang[]): void {
  if (!calon.length) return;
  calon.forEach(id => l.ditanyaAgama.add(id));
  const almarhum = l.M;
  const teks = l.urutan === 0 ? t('hitung.isian.tanya.agama_semua', { almarhum })
    : calon.length > MAKS_NAMA_DI_KALIMAT ? t('hitung.isian.tanya.agama_keluarga', { almarhum }) : t('hitung.isian.tanya.agama', { daftar: gabungNama(l.kasus, calon) });
  tanyaCentang(l, { id: `agama:${l.milik}`, pendek: t('hitung.isian.pendek.agama'), teks, calon, buka: 'tidak',
    singkat: t('hitung.isian.ringkas.semua_islam'), awalan: t('hitung.isian.ringkas.bukan_islam'),
    pilihan: l.urutan > 0 && calon.length === 1 ? [['ya', t('hitung.kanvas.ya')], ['tidak', t('hitung.kanvas.tidak')]]
      : [['ya', t('hitung.kanvas.ya_semuanya')], ['tidak', t('hitung.isian.pilihan.tidak_semuanya')]] });
}

function tanyaSebabWafat(l: Lembar, calon: IdOrang[]): void {
  if (!calon.length) return;
  tanyaCentang(l, { id: `sebab:${l.milik}`, pendek: t('hitung.isian.pendek.sebab'), calon, buka: 'ada',
    pilihan: [['tidak', t('umum.tidak_ada')], ['ada', t('umum.ada')]],
    teks: t('hitung.isian.tanya.sebab', { almarhum: l.M }), keterangan: t('hitung.isian.ket.sebab') });
}

// ─── Kelengkapan ──────────────────────────────────────────────────────────────

/**
 * Pertanyaan yang belum dijawab karena baru penting di mazhab terpilih, mis. nenek dari ayah saat ayah hidup di mazhab
 * Hanbali [K04-2]. Selama masih ada, angkanya bisa salah. Soal latihan tidak ditanya: orangnya memang hanya yang tertulis.
 */
export function kurangKarenaMazhab(kasus: Kasus): Pertanyaan[] {
  if (kasus.jenisKasus !== 'nyata' || !kasus.madzhab || kasus.madzhab === 'syafii') return [];
  const { madzhab: _terpilih, ...menurutSyafii } = kasus;
  const belumDijawab = (menurut: Kasus) => daftarKartu(menurut).flatMap(kartu => kartu.daftar).filter(p => p.kurang !== null);
  const jugaKurangDiSyafii = new Set(belumDijawab(menurutSyafii).map(p => p.id));
  return belumDijawab(kasus).filter(p => !jugaKurangDiSyafii.has(p.id));
}

/** Satu bacaan untuk bar bawah, syarat lanjut, dan status Periksa. */
export function ringkasKelengkapan(kasus: Kasus): { sisa: number; pertama: Pertanyaan | null; adaKerabatHidup: boolean } {
  const belum = daftarKartu(kasus).flatMap(kartu => kartu.daftar).filter(p => p.kurang !== null);
  const adaKerabatHidup = Object.values(kasus.graf.orang).some(orang => orang.statusHidup !== 'wafat' && !orang.penghubung);
  return { sisa: belum.length, pertama: belum[0] ?? null, adaKerabatHidup };
}
