// Penjelasan satu orang untuk modal (mockup-hasil-per-kasus: Dasar → Di keluarga ini → Hitungan), memakai kalimat skrip
// yang sama dengan Langkah demi langkah. Menerima hasil engine + graf + id orang; menyerahkan blok teks
// berjenis (pertanyaan judul, dasar, keluarga, hitungan berlabel). Kasus yang belum dipetakan → undefined, UI memakai cara lama.
// Dalil Arab dan tabel "kapan dapat berapa" tetap dari konten web; modul ini hanya kalimatnya.

import type { GrafKeluarga, IdOrang } from '@waris/engine';
import { persamaanKotakAshl } from './cerita.js';
import { buatKonteks, type HasilOk, type Konteks, type Langkah } from './context.js';
import { adaDzawilArham, buatSebutArham } from './dzawilArham.js';
import type { SebutanOrang } from './people.js';
import { rupiah } from './format.js';
import { barisAshabah, barisFardh, barisMuaddah, bagianDipetakan } from './skrip.js';
import { barisTanzilOrang } from './skripDzawilArham.js';
import { barisSkrip, buatBaris, susun, teksKamus, type BarisPenjelasan, type Kamus, type Potongan, type Sisipan } from './segments.js';
import { istilahNarasi } from './terms.js';

export interface BarisHitungan { label: string; isi: Potongan[] }
export interface PenjelasanOrang {
  /** Judul blok "Kenapa …?". */
  pertanyaan: Potongan[];
  dasar: BarisPenjelasan[];
  keluarga: BarisPenjelasan[];
  hitungan: BarisHitungan[];
}

const kunci = (nama: string) => `narasi.langkah.orang.${nama}`;

export function jelaskanOrang(hasil: HasilOk, graf: GrafKeluarga, idOrang: IdOrang, opsi: { kamus: Kamus; sebutanOrang?: SebutanOrang }): PenjelasanOrang | undefined {
  const dasar = buatKonteks(hasil, graf, { kamus: opsi.kamus, bahasa: 'id' });
  // Dzawil arham: orang disebut menurut posisi tanzilnya, bukan "kerabat" (sama dengan linimasanya).
  const konteks = adaDzawilArham(hasil) ? { ...dasar, sebutan: { ...dasar.sebutan, sebut: buatSebutArham(dasar, graf, ids => dasar.sebutan.sebut(ids), opsi.sebutanOrang) } } : dasar;
  if (!bagianDipetakan(konteks)) return undefined;
  const tanzil = konteks.daftarLangkah('DZAWIL_ARHAM_TANZIL').find(satu => satu.idOrang === idOrang);
  if (tanzil) return orangDzawilArham(konteks, idOrang, tanzil);
  const barisTabel = hasil.tabel.baris.find(baris => baris.anggota.includes(idOrang));
  if (barisTabel) return orangMenerima(konteks, idOrang, barisTabel.kelompok);
  return orangTerhalang(konteks, idOrang);
}

/** Kerabat jauh: dasar (siapa dan tanzil), perantaranya, ke mana bagian perantara diteruskan, lalu angka akhirnya. */
function orangDzawilArham(konteks: Konteks, idOrang: IdOrang, tanzil: Langkah<'DZAWIL_ARHAM_TANZIL'>): PenjelasanOrang | undefined {
  const { penyusun } = konteks;
  const kelompok = konteks.hasil.tabel.baris.find(baris => baris.anggota.includes(idOrang))?.kelompok;
  const sebut = (ids: IdOrang[]) => konteks.sebutan.sebut(ids);
  const [masalah] = konteks.daftarLangkah('DZAWIL_ARHAM_MASALAH_PERANTARA');
  if (!kelompok) return orangDzawilArhamTerhalang(konteks, idOrang, tanzil);
  const langkahDari = (nama: string, sisipan: Record<string, Sisipan>, refs: string[], subjek?: IdOrang[]) =>
    barisSkrip(penyusun, 'keluarga', `dzawil_arham.${nama}`, sisipan, sisipan, refs, subjek);
  const keluarga = [barisTanzilOrang(konteks, tanzil, sebut)];
  for (const turun of konteks.daftarLangkah('DZAWIL_ARHAM_TURUN').filter(satu => idOrang in satu.saham)) {
    keluarga.push(langkahDari(turun.rasio === 'samaRata' ? 'turun_sama_rata' : 'turun_orang',
      { perantara: sebut([turun.perantara]), saham: masalah?.saham[turun.perantara] ?? 0n, masalah: masalah?.masalah ?? 0n, penerima: sebut(Object.keys(turun.saham)) }, turun.refs, [idOrang]));
  }
  return {
    pertanyaan: susun(penyusun, kunci('pertanyaan.dzawil_arham')),
    dasar: [barisSkrip(penyusun, 'dasar', 'dzawil_arham.dasar_siapa', {}, {}, ['R14-4']), barisSkrip(penyusun, 'dasar', 'dzawil_arham.dasar_tanzil', {}, {}, ['R14-6', 'R14-7'])],
    keluarga,
    hitungan: hitunganOrang(konteks, idOrang, kelompok),
  };
}

/** Kerabat jauh yang tidak mendapat bagian: kalah cepat sampai ke ahli waris [R14-7] (global [SYF] [R14-10], per jihah [HNB] [K14-4]), atau perantaranya sendiri terhalang [R14-10]. */
function orangDzawilArhamTerhalang(konteks: Konteks, idOrang: IdOrang, tanzil: Langkah<'DZAWIL_ARHAM_TANZIL'>): PenjelasanOrang {
  const { penyusun } = konteks;
  const sebut = (ids: IdOrang[]) => konteks.sebutan.sebut(ids);
  const kalah = konteks.daftarLangkah('DZAWIL_ARHAM_TERHIJAB_JIHAH').find(satu => satu.idOrang === idOrang);
  const sebab = kalah
    ? { kalimat: susun(penyusun, 'narasi.dzawil_arham.terhijab_jihah', { siapa: sebut([idOrang]), oleh: sebut(kalah.oleh) }), refs: kalah.refs }
    : { kalimat: susun(penyusun, 'narasi.dzawil_arham.perantara_terhijab', { perantara: sebut([tanzil.perantara]) }), refs: ['R14-10'] };
  const baris = { ...buatBaris(sebab.kalimat, sebab.refs, [idOrang]), jenis: 'keluarga' as const, papan: sebab.kalimat };
  return {
    pertanyaan: susun(penyusun, kunci('pertanyaan.terhalang')),
    dasar: [barisSkrip(penyusun, 'dasar', 'dzawil_arham.dasar_tanzil', {}, {}, ['R14-6', 'R14-7'])],
    keluarga: [barisTanzilOrang(konteks, tanzil, sebut), baris],
    hitungan: [],
  };
}

function orangMenerima(konteks: Konteks, idOrang: IdOrang, kelompok: string): PenjelasanOrang | undefined {
  const { penyusun } = konteks;
  const pewaris = konteks.sebutan.pewaris();
  // Akdariyyah: satu kelompok punya dua langkah fardh (kakek, saudari); pilih menurut peran orang ini.
  const kandidat = konteks.daftarLangkah('FARDH').filter(satu => satu.kelompok === kelompok);
  const adalahKakek = konteks.sebutan.peranDari(idOrang)?.kunci === 'KAKEK';
  const fardh = kandidat.length > 1 ? kandidat.find(satu => satu.alasan.kode === 'AKDARIYYAH' && (satu.alasan.porsi === 'jadd') === adalahKakek) : kandidat[0];
  const ashabah = konteks.daftarLangkah('ASHABAH').find(satu => satu.kelompok === kelompok);
  // Mu'addah [R08-4]: saudara sebapak dihitung tapi bagiannya kembali ke saudara kandung; tidak punya langkah fardh/ashabah sendiri.
  const muaddah = konteks.daftarLangkah('KASUS_KHUSUS').find(satu => satu.nama === 'muaddah');
  const baris = fardh
    ? barisFardh(konteks, fardh, pewaris)
    : ashabah ? [...barisAshabah(konteks, ashabah), barisSkrip(penyusun, 'dasar', 'bagian.dasar_fardh', {}, {})]
    : muaddah ? barisMuaddah(konteks, muaddah.refs) : undefined;
  if (!baris) return undefined;
  const nuqshan = fardh && konteks.daftarLangkah('HAJB_NUQSHAN').find(satu => konteks.anggotaDari(kelompok).includes(satu.terdampak));
  const pertanyaan = fardh?.alasan.kode === 'AKDARIYYAH'
    ? susun(penyusun, kunci('pertanyaan.khusus'))
    : fardh
    ? susun(penyusun, kunci(nuqshan ? 'pertanyaan.nuqshan' : 'pertanyaan.fardh'), nuqshan ? { pecahan: fardh.fardh, dari: nuqshan.dari } : { pecahan: fardh.fardh })
    : susun(penyusun, kunci('pertanyaan.ashabah'));
  return {
    pertanyaan,
    dasar: baris.filter(satu => satu.jenis === 'dasar'),
    keluarga: baris.filter(satu => satu.jenis === 'keluarga' || (muaddah && !fardh && !ashabah && satu.jenis === 'logika')),
    hitungan: hitunganOrang(konteks, idOrang, kelompok),
  };
}

function orangTerhalang(konteks: Konteks, idOrang: IdOrang): PenjelasanOrang | undefined {
  const { penyusun } = konteks;
  const mani = konteks.daftarLangkah('MANI').find(satu => satu.idOrang === idOrang);
  if (mani) {
    // Pembunuh atau beda agama: bukan terhalang kerabat lain, tapi tidak berhak sama sekali (mani').
    const sisipan = { siapa: konteks.sebutan.sebut([idOrang]), pewaris: konteks.sebutan.pewaris() };
    return {
      pertanyaan: susun(penyusun, kunci('pertanyaan.terhalang')),
      dasar: [barisSkrip(penyusun, 'dasar', 'ahli_waris.dasar_mani', { mani: istilahNarasi(penyusun, 'mani') }, {}, mani.refs)],
      keluarga: [barisSkrip(penyusun, 'keluarga', [mani.mani === 'qatl' ? 'ahli_waris.mani.qatl.narasi' : 'ahli_waris.mani.beda_agama.narasi', 'ahli_waris.mani.papan'], sisipan, { siapa: sisipan.siapa }, mani.refs, [idOrang])],
      hitungan: [],
    };
  }
  const hajb = konteks.daftarLangkah('HAJB_HIRMAN').find(satu => satu.mahjub === idOrang);
  if (!hajb) return undefined;
  const sebutMahjub = konteks.sebutan.sebut([idOrang]);
  const sebutHajib = konteks.sebutan.sebut(hajb.hajib);
  return {
    pertanyaan: susun(penyusun, kunci('pertanyaan.terhalang')),
    dasar: [
      barisSkrip(penyusun, 'dasar', 'ahli_waris.dasar_hajb', { hajb_hirman: istilahNarasi(penyusun, 'hajb-hirman') }, {}, hajb.refs),
      ...barisUrutanArahPaman(konteks, idOrang, sebutMahjub, hajb.refs),
    ],
    keluarga: [barisSkrip(penyusun, 'keluarga', 'ahli_waris.terhalang', { mahjub: sebutMahjub, hajib: sebutHajib }, { hajib: sebutHajib, mahjub: sebutMahjub }, hajb.refs, [idOrang])],
    hitungan: [],
  };
}

/** [R05-3] HSL-176: paman terhalang karena urutan arah (jihah), bukan karena "lebih dekat"; [HNF] kakek satu arah dengan ayah [K05-1]. */
function barisUrutanArahPaman(konteks: Konteks, idOrang: IdOrang, sebutMahjub: Potongan, refs: string[]): BarisPenjelasan[] {
  const kunciPeran = konteks.sebutan.peranDari(idOrang)?.kunci;
  if (!refs.includes('R05-3') || (kunciPeran !== 'PAMAN_KANDUNG' && kunciPeran !== 'PAMAN_SEBAPAK')) return [];
  const hanafi = konteks.hasil.ruleset === 'hanafi';
  return [barisSkrip(konteks.penyusun, 'dasar', hanafi ? 'ahli_waris.dasar_paman_arah_hanafi' : 'ahli_waris.dasar_paman_arah', { siapa: sebutMahjub }, { siapa: sebutMahjub }, hanafi ? ['R05-3', 'K05-1'] : ['R05-3'])];
}

/** Rantai angka orang ini: potongan asal masalah → ('aul/radd) → tashih → bagian akhir → rupiah. Hanya hisab; tidak ada aturan baru. */
function hitunganOrang(konteks: Konteks, idOrang: IdOrang, kelompok: string): BarisHitungan[] {
  const { penyusun } = konteks;
  const { tabel, pembulatan } = konteks.hasil;
  const barisTabel = tabel.baris.find(baris => baris.kelompok === kelompok)!;
  const orang = barisTabel.perOrang[idOrang]!;
  const label = (nama: string) => teksKamus(penyusun, kunci(`label.${nama}`));
  const daftar: BarisHitungan[] = [];
  // Dzawil arham tidak punya kolom asal masalah (pembaginya dari tanzil).
  const persamaan = tabel.totalKolom.ashl === undefined ? undefined : persamaanKotakAshl(konteks).find(satu => satu.kelompok === kelompok);
  if (persamaan?.baris.papan) daftar.push({ label: label('asal'), isi: persamaan.baris.papan });
  const ashl = tabel.totalKolom.ashl ?? 0n;
  if (tabel.totalKolom.aul !== undefined) {
    daftar.push({ label: label('aul'), isi: susun(penyusun, kunci('aul'), { kotak: barisTabel.sel['ashl']!, ashl, aul: tabel.totalKolom.aul }) });
  }
  if (tabel.totalKolom.radd !== undefined) {
    daftar.push({ label: label('radd'), isi: susun(penyusun, kunci('radd'), { kotak: barisTabel.sel['ashl']!, ashl, saham: barisTabel.sel['radd']!, radd: tabel.totalKolom.radd }) });
  }
  const [tashih] = konteks.daftarLangkah('TASHIH');
  if (tashih && tabel.totalKolom.tashih !== undefined) {
    const kolomSebelum = tabel.totalKolom.aul !== undefined ? 'aul' : tabel.totalKolom.radd !== undefined ? 'radd' : 'ashl';
    daftar.push({ label: label('tashih'), isi: susun(penyusun, kunci('tashih'),
      { dasar: barisTabel.sel[kolomSebelum]!, pengali: tashih.juzSahm, total: barisTabel.sel['tashih']!, saham: orang.saham }) });
  }
  daftar.push({ label: label('bagian'), isi: susun(penyusun, kunci('bagian'), { saham: orang.saham, penyebut: konteks.penyebutAkhir }) });
  const [tirkah] = konteks.daftarLangkah('TIRKAH');
  if (konteks.tampilkanNominal && tirkah && pembulatan) {
    // HSL-188: hasil kali yang belum bulat tidak boleh ditulis sama dengan nominal yang sudah dibulatkan ke bawah.
    const pembilang = orang.saham * tirkah.bersih;
    const hasilKali = pembilang / konteks.penyebutAkhir;
    const tepat = hasilKali * konteks.penyebutAkhir === pembilang && hasilKali === orang.nominal;
    const dasar = { saham: orang.saham, penyebut: konteks.penyebutAkhir, bersih: rupiah(tirkah.bersih), nominal: rupiah(orang.nominal) };
    const bulat = { ...dasar, hasil_kali: rupiah(hasilKali), satuan: rupiah(pembulatan.satuan) };
    const [kunciRupiah, sisipan] = tepat ? ['rupiah', dasar] as const : hasilKali === orang.nominal ? ['rupiah_kira', dasar] as const : ['rupiah_bulat', bulat] as const;
    daftar.push({ label: label('rupiah'), isi: susun(penyusun, kunci(kunciRupiah), sisipan) });
  }
  return daftar;
}
