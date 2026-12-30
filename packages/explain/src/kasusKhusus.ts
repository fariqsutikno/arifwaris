// Penjelasan kasus khusus bab 13, disusun seperti munasakhat (bagian → bab → baris):
//   jelaskanTaqdir : siapa yang belum pasti & aturannya → tiap kemungkinan (mas'alah, juz'us sahm) → yang diberikan
//                    sekarang, yang ditahan (mauquf), dan rupiahnya.
//   jelaskanGharqa : keadaan wafat bersamaan & hukumnya → pembagian harta tiap anggota (atau tiap skenario urutan).
// Semua kalimat = templat diksi `narasi.taqdir.*` / `narasi.gharqa.*`; jejak engine sudah memuat keputusan fikihnya.

import type { DuniaTaqdir, GrafKeluarga, HartaGharqa, HasilGharqa, HasilTaqdir, IdOrang, KeadaanGharqa, NilaiTaqdir, Ruleset, StatusOrang } from '@waris/engine';
import { rupiah } from './format.js';
import type { BagianMunasakhat } from './munasakhat.js';
import { labelPeran, urutanKe, type SebutanOrang } from './people.js';
import { buatBaris, kalimatSelisihPembulatan, gabungDan, kalimat, susun, tekankan, teksKamus, type BarisPenjelasan, type Kamus, type Penyusun, type Potongan, type Sisipan } from './segments.js';
import { istilahNarasi } from './terms.js';

export type TaqdirOk = Extract<HasilTaqdir, { status: 'OK' }>;
export type GharqaSelesai = Extract<HasilGharqa, { status: 'OK' | 'MAUQUF' }>;
type Sebut = (id: IdOrang) => Potongan;
type DaftarStatus = Array<{ mayit: IdOrang; statusOrang: Record<IdOrang, StatusOrang> }>;

export interface PenjelasanKasusKhusus { daftarBagian: BagianMunasakhat[] }

const AWALAN_SISA = 'sisaKeluar:';
export const JENIS_SUMBER = { dalamKandungan: 'haml', mafqud: 'mafqud' } as const;

const taqdir = (penyusun: Penyusun, kunci: string, sisipan: Record<string, Sisipan> = {}): Potongan[] => susun(penyusun, `narasi.taqdir.${kunci}`, sisipan);
const gharqa = (penyusun: Penyusun, kunci: string, sisipan: Record<string, Sisipan> = {}): Potongan[] => susun(penyusun, `narasi.gharqa.${kunci}`, sisipan);

// ─── Taqdir ───────────────────────────────────────────────────────────────────

export function jelaskanTaqdir(hasil: TaqdirOk, graf: GrafKeluarga, opsi: { kamus: Kamus; sebutanOrang?: SebutanOrang }): PenjelasanKasusKhusus {
  const penyusun: Penyusun = { kamus: opsi.kamus, bahasa: 'id' };
  const sebut = sebutTaqdir(graf, hasil, penyusun, opsi.sebutanOrang);
  return { daftarBagian: [
    ...(daftarSumber(hasil, graf).length > 0 ? [pembukaanTaqdir(hasil, graf, sebut, penyusun)] : []),
    ...(adaKemungkinanLuar(hasil) ? [kemungkinan(hasil, graf, sebut, penyusun)] : []),
    pembagianSekarang(hasil, sebut, penyusun),
  ] };
}

/** [R13-15] ada yang diberi kurang daripada kolom kemungkinannya karena bagiannya menunggu janin lahir. */
export const adaBagianTurunan = (hasil: TaqdirOk): boolean => hasil.jejak.some(langkah => langkah.jenis === 'TAQDIR_PEMBERIAN' && langkah.mitra !== undefined);

/** Semua sumber dilebur (setengah/terburuk) → satu dunia tanpa taqdir luar: tidak ada tabel kemungkinan. */
export const adaKemungkinanLuar = (hasil: TaqdirOk): boolean => hasil.daftarDunia.some(dunia => Object.keys(dunia.taqdir).length > 0);

function pembukaanTaqdir(hasil: TaqdirOk, graf: GrafKeluarga, sebut: Sebut, penyusun: Penyusun): BagianMunasakhat {
  const sumber = daftarSumber(hasil, graf);
  const daftarBaris: BarisPenjelasan[] = [
    buatBaris(adaKemungkinanLuar(hasil)
      ? taqdir(penyusun, 'pembukaan.belum_pasti', { siapa: gabungDan(penyusun, sumber.map(id => [sebut(id)])), jumlah: hasil.daftarDunia.length, jamiah: istilahNarasi(penyusun, 'jamiah') })
      : taqdir(penyusun, 'pembukaan.belum_pasti_dilebur', { siapa: gabungDan(penyusun, sumber.map(id => [sebut(id)])) }), ['R13-16'], sumber),
  ];
  for (const id of sumber) {
    const jenis = graf.orang[id]!.khuntsa ? 'khuntsa' : JENIS_SUMBER[graf.orang[id]!.statusHidup as keyof typeof JENIS_SUMBER];
    daftarBaris.push(buatBaris(taqdir(penyusun, `pembukaan.${kunciPembukaan(hasil, jenis, id)}`, { siapa: sebut(id), istilah: istilahNarasi(penyusun, jenis === 'khuntsa' ? 'khuntsa-musykil' : jenis) }), [], [id]));
  }
  for (const langkah of hasil.jejak) {
    if (langkah.jenis !== 'TAQDIR_LEBUR') continue;
    daftarBaris.push(buatBaris(langkah.aturan === 'setengah'
      ? taqdir(penyusun, 'pembukaan.setengah', { siapa: gabungDan(penyusun, langkah.sumber.map(id => [sebut(id)])), madzhab: namaMadzhab(penyusun, hasil.ruleset) })
      : taqdir(penyusun, 'pembukaan.terburuk', { siapa: sebut(langkah.sumber[0]!), kemungkinan: teksTaqdir(penyusun, graf, langkah.terpilih ?? {}, sebut, hasil.ruleset) }), langkah.refs, langkah.sumber));
    break;   // aturan lebur sama di semua dunia luar; cukup diceritakan sekali
  }
  if (hasil.daftarDunia.length > 1) daftarBaris.push(buatBaris(taqdir(penyusun, adaBagianTurunan(hasil) ? 'pembukaan.aqall_pasti' : 'pembukaan.aqall', { mauquf: istilahNarasi(penyusun, 'mauquf') }), refsPemberian(hasil)));
  return { judul: teksKamus(penyusun, 'narasi.taqdir.judul.belum_pasti'), daftarBab: [{ judul: teksKamus(penyusun, 'narasi.taqdir.judul.apa_yang_terjadi'), daftarBaris }] };
}

function kemungkinan(hasil: TaqdirOk, graf: GrafKeluarga, sebut: Sebut, penyusun: Penyusun): BagianMunasakhat {
  const langkahDunia = hasil.jejak.filter(langkah => langkah.jenis === 'TAQDIR_DUNIA');
  const daftarBab = hasil.daftarDunia.map((dunia, indeks) => {
    const juzSahm = hasil.jamiah / dunia.masalah;
    const nomor = String(indeks + 1);
    const keadaan = teksTaqdir(penyusun, graf, dunia.taqdir, sebut, hasil.ruleset);
    const daftarBaris: BarisPenjelasan[] = [
      buatBaris(taqdir(penyusun, 'dunia.jika', { kemungkinan: keadaan }), [], Object.keys(dunia.taqdir)),
      buatBaris(taqdir(penyusun, 'dunia.masalah', {
        masalah: dunia.masalah, jamiah: hasil.jamiah, juz_sahm: istilahNarasi(penyusun, 'juz-as-sahm'), nilai: juzSahm,
      }), langkahDunia[indeks]?.refs ?? []),
      ...Object.entries(dunia.saham).map(([id, saham]) => buatBaris(kalimat`${sebutPenerima(penyusun, id, sebut)}: ${saham}/${hasil.jamiah}.`, [], [id])),
    ];
    const judulLepas = teksKamus(penyusun, 'narasi.taqdir.judul.kemungkinan_jika', { nomor, kemungkinan: keadaan.map(potongan => potongan.teks).join('') });
    return { judul: teksKamus(penyusun, 'narasi.taqdir.judul.kemungkinan', { nomor }), judulLepas, daftarBaris };
  });
  return { judul: teksKamus(penyusun, 'narasi.taqdir.judul.semua_kemungkinan'), daftarBab };
}

function pembagianSekarang(hasil: TaqdirOk, sebut: Sebut, penyusun: Penyusun): BagianMunasakhat {
  const tampilkanNominal = hasil.jejak.some(langkah => langkah.jenis === 'TIRKAH' && langkah.kotor > 0n);
  const teksNominal = (uang: bigint | undefined): string => (tampilkanNominal && uang !== undefined ? ` = ${rupiah(uang)}` : '');
  const daftarBaris = barisPemberian({ ...hasil, adaKemungkinanLuar: adaKemungkinanLuar(hasil), teksNominal }, sebut, penyusun);
  daftarBaris.push(tekankan(buatBaris(hasil.mauquf > 0n
    ? taqdir(penyusun, 'pemberian.mauquf', { mauquf: istilahNarasi(penyusun, 'mauquf') }).concat(kalimat` ${hasil.mauquf}/${hasil.jamiah}${teksNominal(hasil.nominalMauquf)}.`)
    : taqdir(penyusun, 'pemberian.tanpa_mauquf'), refsPemberian(hasil)), 'perhatian'));
  if (tampilkanNominal && hasil.pembulatan.sisaPembulatan > 0n) {
    daftarBaris.push(buatBaris(kalimatSelisihPembulatan(penyusun, hasil.pembulatan)));
  }
  return { judul: teksKamus(penyusun, 'narasi.taqdir.judul.dibagi_sekarang'), daftarBab: [{ judul: teksKamus(penyusun, 'narasi.taqdir.judul.bagian_sekarang'), daftarBaris }] };
}

export interface DataPemberian { jejak: TaqdirOk['jejak']; jamiah: bigint; nominal: Record<IdOrang, bigint>; adaKemungkinanLuar: boolean; teksNominal: (uang: bigint | undefined) => string }

/** Satu baris per penerima: aqall, ditahan, kelas D, turunan mitra, atau gugur — dari jejak TAQDIR_PEMBERIAN (juga dipakai harta gharqa). */
export function barisPemberian(data: DataPemberian, sebut: Sebut, penyusun: Penyusun): BarisPenjelasan[] {
  return data.jejak.flatMap(langkah => {
    if (langkah.jenis !== 'TAQDIR_PEMBERIAN') return [];
    const siapa = sebutPenerima(penyusun, langkah.idOrang, sebut);
    const nilai = kalimat`${langkah.saham}/${data.jamiah}${data.teksNominal(data.nominal[langkah.idOrang])}`;
    // [R13-15] bagian yang turun lewat mitra janin ditahan: sebut mitranya, bukan "gugur" atau "terkecil".
    if (langkah.alasan === 'aqall' && langkah.mitra) {
      const sendiri = langkah.mitra.includes(langkah.idOrang);
      const mitraAsal = gabungDan(penyusun, langkah.mitra.map(id => [sebut(id)]));
      return [buatBaris(taqdir(penyusun, sendiri ? 'pemberian.sebagian_sendiri' : 'pemberian.sebagian', sendiri ? { siapa, angka: nilai } : { siapa, angka: nilai, mitra: mitraAsal }), langkah.refs, [langkah.idOrang])];
    }
    const mitra = gabungDan(penyusun, (langkah.mitra ?? []).map(id => [sebut(id)]));
    const kunci = langkah.alasan === 'kelasD' ? 'kelas_d' : langkah.alasan === 'lewatMitra' ? 'lewat_mitra' : langkah.alasan !== 'aqall' ? langkah.alasan
      : langkah.saham === 0n ? (data.adaKemungkinanLuar ? 'gugur' : 'tidak_mendapat') : data.adaKemungkinanLuar ? 'aqall' : 'bagian';
    return [buatBaris(taqdir(penyusun, `pemberian.${kunci}`, langkah.mitra ? { siapa, mitra } : { siapa })
      .concat(langkah.saham > 0n ? kalimat` ${nilai}.` : []), langkah.refs, [langkah.idOrang])];
  });
}

/** "janin lahir dua laki-laki dan orang hilang masih hidup" untuk satu kombinasi taqdir. */
export function teksTaqdir(penyusun: Penyusun, graf: GrafKeluarga, taqdirIni: Record<IdOrang, NilaiTaqdir>, sebut: Sebut, ruleset: TaqdirOk['ruleset']): Potongan[] {
  return gabungDan(penyusun, Object.entries(taqdirIni).map(([id, nilai]) => {
    const jenis = graf.orang[id]!.khuntsa ? 'khuntsa' : JENIS_SUMBER[graf.orang[id]!.statusHidup as keyof typeof JENIS_SUMBER];
    // [R13-20] [SYF] jumlah janin tak dibatasi: kemungkinan ini mewakili perempuan berbilang, bukan tepat dua.
    if (jenis === 'haml' && nilai === 'duaPr' && ruleset === 'syafii') return taqdir(penyusun, 'nilai.haml.pr_berbilang', { siapa: sebut(id) });
    // Kalimatnya sama dengan "tepat dua" milik [HNB].
    const nilaiKalimat = nilai === 'tepatDuaPr' ? 'duaPr' : nilai;
    return taqdir(penyusun, `nilai.${jenis}.${nilaiKalimat.replace(/[A-Z]/g, huruf => `_${huruf.toLowerCase()}`)}`, { siapa: sebut(id) });
  }));
}

/** Janin yang tidak mendapat bagian di semua kemungkinan (mis. sebapak terhalang saudara kandung [R13-22]) tidak punya bagian untuk ditahan. */
export function kunciPembukaan(hasil: TaqdirOk, jenis: 'haml' | 'mafqud' | 'khuntsa', id: IdOrang): string {
  const mendapat = hasil.daftarDunia.some(dunia => (dunia.saham[id] ?? 0n) > 0n || dunia.kelompok.some(kelompok => kelompok.anggota.includes(id)));
  return jenis === 'haml' && !mendapat ? 'haml_tanpa_bagian' : jenis;
}

/** Orang belum pasti yang ikut ditimbang engine; yang bukan calon ahli waris (mis. janin yang dikandung sesudah pewaris wafat [R13-1]) tidak disebut. */
export function daftarSumber(hasil: TaqdirOk, graf: GrafKeluarga): IdOrang[] {
  const ditimbang = new Set([...Object.keys(hasil.daftarDunia[0]?.taqdir ?? {}), ...hasil.jejak.flatMap(langkah => (langkah.jenis === 'TAQDIR_LEBUR' ? langkah.sumber : []))]);
  return Object.keys(graf.orang).filter(id => ditimbang.has(id));
}

/** Janin disebut lewat ibunya; khuntsa lewat dua kemungkinan perannya. */
function sebutanSumber(daftarDunia: DuniaTaqdir[], graf: GrafKeluarga, id: IdOrang, penyusun: Penyusun): string | undefined {
  const orangIni = graf.orang[id]!;
  if (orangIni.nama) return undefined;
  if (orangIni.statusHidup === 'dalamKandungan') {
    return teksKamus(penyusun, 'narasi.taqdir.sebut.janin', { ibu: labelDari(graf, daftarDunia.flatMap(dunia => dunia.daftarStatus), orangIni.idIbu!, penyusun) });
  }
  if (!orangIni.khuntsa) return undefined;
  // Peran di dunia mana pun (lk atau pr), lalu padanan jenis kelamin lainnya; tanpa padanan (mis. paman) → kerabat.
  const peran = daftarDunia.map(dunia => dunia.statusOrang[id]).find(status => status && 'peran' in status && status.peran.kunci in PADANAN_KELAMIN);
  if (!peran || !('peran' in peran)) return teksKamus(penyusun, 'narasi.taqdir.sebut.khuntsa', { lk: teksKamus(penyusun, 'narasi.umum.kerabat'), pr: teksKamus(penyusun, 'narasi.umum.kerabat') });
  const padanan = { ...peran.peran, kunci: PADANAN_KELAMIN[peran.peran.kunci as keyof typeof PADANAN_KELAMIN] };
  const [lk, pr] = /_PR$|^SAUDARI_/.test(peran.peran.kunci) ? [padanan, peran.peran] : [peran.peran, padanan];
  return teksKamus(penyusun, 'narasi.taqdir.sebut.khuntsa', { lk: labelPeran(penyusun, lk), pr: labelPeran(penyusun, pr) });
}

// [R13-9] khuntsa hanya di jihah bunuwwah/ukhuwwah/'umumah/wala'; yang punya padanan perempuan ahli waris hanya ini.
const PADANAN_KELAMIN = {
  ANAK_LK: 'ANAK_PR', ANAK_PR: 'ANAK_LK', CUCU_LK: 'CUCU_PR', CUCU_PR: 'CUCU_LK',
  SAUDARA_KANDUNG: 'SAUDARI_KANDUNG', SAUDARI_KANDUNG: 'SAUDARA_KANDUNG', SAUDARA_SEBAPAK: 'SAUDARI_SEBAPAK',
  SAUDARI_SEBAPAK: 'SAUDARA_SEBAPAK', SAUDARA_SEIBU: 'SAUDARI_SEIBU', SAUDARI_SEIBU: 'SAUDARA_SEIBU',
} as const;

export function refsPemberian(hasil: TaqdirOk): string[] {
  return hasil.jejak.flatMap(langkah => (langkah.jenis === 'MAUQUF' ? langkah.refs : []));
}

export const namaMadzhab = (penyusun: Penyusun, ruleset: Ruleset): string => teksKamus(penyusun, `narasi.taqdir.madzhab.${ruleset}`);

// ─── Gharqa ───────────────────────────────────────────────────────────────────

export function jelaskanGharqa(hasil: GharqaSelesai, graf: GrafKeluarga, keadaan: KeadaanGharqa, opsi: { kamus: Kamus; sebutanOrang?: SebutanOrang }): PenjelasanKasusKhusus {
  const penyusun: Penyusun = { kamus: opsi.kamus, bahasa: 'id' };
  const semuaHarta = hasil.status === 'OK' ? hasil.harta : hasil.skenario.flatMap(skenario => skenario.harta);
  const sebut = sebutGharqa(graf, hasil, penyusun, opsi.sebutanOrang);
  const anggota = (hasil.status === 'OK' ? hasil.harta : hasil.skenario[0]!.harta).map(harta => harta.mayit);
  const metode = hasil.status === 'OK' ? hasil.metode : 'mauquf';

  const pembukaan: BagianMunasakhat = {
    judul: teksKamus(penyusun, 'narasi.gharqa.judul.wafat_bersamaan'),
    daftarBab: [{ judul: teksKamus(penyusun, 'narasi.gharqa.judul.apa_yang_terjadi'), daftarBaris: [
      buatBaris(gharqa(penyusun, `keadaan.${keadaan.replace(/[A-Z]/g, huruf => `_${huruf.toLowerCase()}`)}`, { siapa: gabungDan(penyusun, anggota.map(id => [sebut(id)])) }), ['R13-10'], anggota),
      buatBaris(gharqa(penyusun, `metode.${metode}`, metode === 'tilad' ? { tilad: istilahNarasi(penyusun, 'tilad') }
        : metode === 'mauquf' ? { mauquf: istilahNarasi(penyusun, 'mauquf') } : {}), metode === 'tilad' ? ['R13-19'] : ['R13-10']),
    ] }],
  };
  const babHarta = (harta: HartaGharqa) => {
    const sebut = sebutHartaGharqa(graf, hasil, harta, penyusun, opsi.sebutanOrang);
    return {
    judul: teksKamus(penyusun, 'narasi.gharqa.judul.harta', { mayit: teksSebut(sebut(harta.mayit)) }),
    daftarBaris: [
      ...harta.jejak.flatMap(langkah => (langkah.jenis === 'MUNASAKHAT' && langkah.refs.includes('R13-19')
        ? [buatBaris(gharqa(penyusun, 'tharif', { siapa: sebut(langkah.mayit), saham: langkah.saham, masalah: langkah.masalah, jamiah: langkah.jamiah }), langkah.refs, [langkah.mayit])] : [])),
      ...(harta.daftarDunia
        ? barisPemberian({ ...harta, adaKemungkinanLuar: harta.daftarDunia.some(dunia => Object.keys(dunia.taqdir).length > 0),
          teksNominal: uang => (uang ? ` = ${rupiah(uang)}` : '') }, sebut, penyusun)
        : Object.entries(harta.saham).map(([id, saham]) => {
          const nominal = harta.nominal[id] ? ` = ${rupiah(harta.nominal[id]!)}` : '';
          return buatBaris(kalimat`${sebutPenerima(penyusun, id, sebut)}: ${saham}/${harta.jamiah}${nominal}.`, [], [id]);
        })),
      ...barisMauquf(harta),
    ],
    };
  };
  // 13.0b: ahli waris anggota memuat haml/mafqud → sebagian (atau [MLK] seluruh) harta ditahan.
  const barisMauquf = (harta: HartaGharqa): BarisPenjelasan[] => {
    if (harta.mauqufSemua) return [tekankan(buatBaris(gharqa(penyusun, 'harta_mauquf_semua', { madzhab: namaMadzhab(penyusun, harta.mauqufSemua.ruleset) }), harta.mauqufSemua.refs), 'perhatian')];
    if (harta.mauquf === 0n) return [];
    const nominal = harta.nominalMauquf ? ` = ${rupiah(harta.nominalMauquf)}` : '';
    return [tekankan(buatBaris(taqdir(penyusun, 'pemberian.mauquf', { mauquf: istilahNarasi(penyusun, 'mauquf') })
      .concat(kalimat` ${harta.mauquf}/${harta.jamiah}${nominal}.`), ['R13-4']), 'perhatian')];
  };
  const daftarBagian = hasil.status === 'OK'
    ? [pembukaan, { judul: teksKamus(penyusun, 'narasi.gharqa.judul.pembagian'), daftarBab: hasil.harta.map(babHarta) }]
    : [pembukaan, ...hasil.skenario.map(skenario => ({
      judul: teksKamus(penyusun, 'narasi.gharqa.judul.skenario', { urutan: skenario.urutan.map(id => teksSebut(sebut(id))).join(' → ') }),
      daftarBab: skenario.harta.map(babHarta),
    }))];
  return { daftarBagian };
}

// ─── Sebutan orang ────────────────────────────────────────────────────────────

/**
 * Nama bila ada; pewaris; peran di mas'alah pertama yang memuatnya ("istri dari anak laki-laki" bila bukan mayit
 * utama); selain itu "kerabat". Sebutan kembar diberi urutan seperti munasakhat.
 */
function buatSebut(graf: GrafKeluarga, daftarStatus: DaftarStatus, penyusun: Penyusun, khusus: (id: IdOrang) => string | undefined = () => undefined, sebutanOrang?: SebutanOrang): Sebut {
  const label = (id: IdOrang) => khusus(id) ?? labelDari(graf, daftarStatus, id, penyusun, sebutanOrang);
  const sePeran = new Map<string, IdOrang[]>();
  for (const id of Object.keys(graf.orang)) sePeran.set(label(id), [...(sePeran.get(label(id)) ?? []), id]);
  return id => {
    const teks = label(id);
    const samaDengan = sePeran.get(teks) ?? [id];
    return { jenis: 'orang', daftarIdOrang: [id], teks: samaDengan.length > 1 && !graf.orang[id]?.nama ? `${teks} ${urutanKe(penyusun, samaDengan.indexOf(id))}` : teks };
  };
}

function labelDari(graf: GrafKeluarga, daftarStatus: DaftarStatus, id: IdOrang, penyusun: Penyusun, sebutanOrang?: SebutanOrang): string {
  const orangIni = graf.orang[id];
  if (orangIni?.nama) return orangIni.nama;
  const labelPewaris = () => teksKamus(penyusun, orangIni?.jenisKelamin === 'P' ? 'narasi.umum.pewaris.p' : 'narasi.umum.pewaris.l');
  const mayitUtama = daftarStatus[0]?.mayit ?? graf.idPewaris;
  if (id === mayitUtama) return labelPewaris();
  for (const { mayit, statusOrang } of daftarStatus) {
    const status = statusOrang[id];
    if (mayit === id || !status || !('peran' in status) || status.peran.kunci === 'BUKAN_AHLI_WARIS' || status.peran.kunci === 'DZAWIL_ARHAM') continue;
    const peran = labelPeran(penyusun, status.peran);
    return mayit === mayitUtama ? peran : teksKamus(penyusun, 'narasi.munasakhat.label_dari', { label: peran, mayit: labelDari(graf, daftarStatus, mayit, penyusun, sebutanOrang) });
  }
  // Anggota gharqa yang tidak mewarisi siapa pun tetap "almarhum", diberi urutan oleh buatSebut.
  return daftarStatus.some(({ mayit }) => mayit === id) ? labelPewaris() : sebutanOrang?.(id, mayitUtama) ?? teksKamus(penyusun, 'narasi.umum.kerabat');
}

function sebutPenerima(penyusun: Penyusun, id: string, sebut: Sebut): Potongan[] {
  return id.startsWith(AWALAN_SISA) ? susun(penyusun, 'narasi.munasakhat.sisa_harta', { mayit: sebut(id.slice(AWALAN_SISA.length)) }) : [sebut(id)];
}

export const teksSebut = (potongan: Potongan): string => potongan.teks;

/**
 * Sebutan untuk satu harta gharqa. Harta mayit pertama memakai sebutan bersama; harta mayit lain menyebut ahli warisnya
 * relatif ke mayit itu ("Ibu (dari almarhum kedua)"), bukan ke mayit pertama (HSL-115).
 */
export function sebutHartaGharqa(graf: GrafKeluarga, hasil: GharqaSelesai, harta: HartaGharqa, penyusun: Penyusun, sebutanOrang?: SebutanOrang): Sebut {
  const bersama = sebutGharqa(graf, hasil, penyusun, sebutanOrang);
  const semuaHarta = hasil.status === 'OK' ? hasil.harta : hasil.skenario.flatMap(skenario => skenario.harta);
  if (harta.mayit === semuaHarta[0]!.mayit || harta.daftarStatus.length === 0) return bersama;
  const semuaDunia = semuaHarta.flatMap(satu => satu.daftarDunia ?? []);
  const sendiri = buatSebut(graf, harta.daftarStatus, penyusun, id => sebutanSumber(semuaDunia, graf, id, penyusun), sebutanOrang);
  const mayitBersama = bersama(harta.mayit).teks;
  const mayit = graf.orang[harta.mayit]?.nama ? mayitBersama : mayitBersama.charAt(0).toLowerCase() + mayitBersama.slice(1);
  return id => {
    const sebutan = sendiri(id);
    if (id === harta.mayit) return bersama(id);
    return graf.orang[id]?.nama ? sebutan : { ...sebutan, teks: teksKamus(penyusun, 'narasi.gharqa.label_dari_mayit', { label: sebutan.teks, mayit }) };
  };
}

// ─── Sebutan untuk linimasa ───────────────────────────────────────────────────

export const sebutTaqdir = (graf: GrafKeluarga, hasil: TaqdirOk, penyusun: Penyusun, sebutanOrang?: SebutanOrang): Sebut =>
  buatSebut(graf, hasil.daftarDunia.flatMap(dunia => dunia.daftarStatus), penyusun, id => sebutanSumber(hasil.daftarDunia, graf, id, penyusun), sebutanOrang);

export function sebutGharqa(graf: GrafKeluarga, hasil: GharqaSelesai, penyusun: Penyusun, sebutanOrang?: SebutanOrang): Sebut {
  const semuaHarta = hasil.status === 'OK' ? hasil.harta : hasil.skenario.flatMap(skenario => skenario.harta);
  const semuaDunia = semuaHarta.flatMap(harta => harta.daftarDunia ?? []);
  return buatSebut(graf, semuaHarta.flatMap(harta => harta.daftarStatus), penyusun, id => sebutanSumber(semuaDunia, graf, id, penyusun), sebutanOrang);
}
