// Kontrak data engine, dibaca dari atas ke bawah mengikuti alur:
//   graf keluarga (input) → peran & status tiap orang → konfigurasi → tabel mas'alah
//   → jejak keputusan → hasil engine → input engine → munasakhat.

import type { Pecahan, Uang, Nisab } from '@waris/math';

// ─── Graf keluarga ────────────────────────────────────────────────────────────

export type IdOrang = string;

export interface Orang {
  id: IdOrang;
  nama?: string;
  jenisKelamin: 'L' | 'P';
  idAyah?: IdOrang;
  idIbu?: IdOrang;
  /**
   * dalamKandungan: satu node mewakili seluruh janin dari `idIbu` saat pewaris wafat (13a); mafqud: hilang (13b).
   * Keduanya diselesaikan orkestrator taqdir, bukan pipeline.
   */
  statusHidup: 'hidup' | 'wafat' | 'tidakDiketahui' | 'dalamKandungan' | 'mafqud';
  agama: 'islam' | 'nonIslam' | 'tidakDiketahui';
  penghubung?: boolean;    // node penghubung buatan sistem
  /** Khuntsa musykil (13c); `jenisKelamin` diabaikan. Keadaan menentukan perlakuan [HNB] (K13c-1). */
  khuntsa?: 'diharapkanJelas' | 'tidakDiharapkanJelas';
}

export interface Pernikahan {
  idSuami: IdOrang;
  idIstri: IdOrang;
  status: 'utuh' | 'talakRajiIddah' | 'talakBain';
  talakSaatMaradh?: boolean;
}

export interface GrafKeluarga {
  idPewaris: IdOrang;
  orang: Record<IdOrang, Orang>;
  pernikahan: Pernikahan[];
}

// ─── Peran ahli waris ─────────────────────────────────────────────────────────

// [R03-1] Daftar ahli waris dan kunci peran (bab 3.1–3.2)
export type KunciAhliWaris =
  | 'ANAK_LK' | 'CUCU_LK' | 'AYAH' | 'KAKEK' | 'SAUDARA_KANDUNG' | 'SAUDARA_SEBAPAK' | 'SAUDARA_SEIBU'
  | 'KEPONAKAN_KANDUNG' | 'KEPONAKAN_SEBAPAK' | 'PAMAN_KANDUNG' | 'PAMAN_SEBAPAK' | 'SEPUPU_KANDUNG' | 'SEPUPU_SEBAPAK'
  | 'SUAMI' | 'MUTIQ'
  | 'ANAK_PR' | 'CUCU_PR' | 'IBU' | 'NENEK_DARI_IBU' | 'NENEK_DARI_AYAH'
  | 'SAUDARI_KANDUNG' | 'SAUDARI_SEBAPAK' | 'SAUDARI_SEIBU' | 'ISTRI' | 'MUTIQAH';

// Posisi kekerabatan diturunkan dari graf; dipakai untuk urutan ashabah (bab 5.3) dan tanzil (bab 14.5).
export interface PosisiKekerabatan {
  generasiLeluhur: number;
  kedalamanKeturunan: number;
  jalur: 'kandung' | 'sebapak' | 'seibu';
  lewatPerempuan: boolean;
}

export interface PeranAhliWaris {
  idOrang: IdOrang;
  kunci: KunciAhliWaris | 'DZAWIL_ARHAM' | 'BUKAN_AHLI_WARIS';
  kekerabatan: PosisiKekerabatan;
  lintasan: IdOrang[];
  /** Rujukan keputusan peran bila berasal dari titik khilaf (mis. 'K03-1'), dipakai mawani untuk status dzawil arham. */
  rujukan?: string;
  /** [K04-3] hanya nenek dua qarabah: bobot saat 1/6 dibagi antar nenek = jumlah qarabah sahnya (per jihat) atau 1 (per badan). */
  bobotNenek?: bigint;
}

export type StatusOrang =
  | { jenis: 'ahliWaris'; peran: PeranAhliWaris }
  | { jenis: 'mahjub'; peran: PeranAhliWaris; oleh: IdOrang[]; rujukanAturan: string }
  | { jenis: 'mamnu'; peran: PeranAhliWaris; mani: 'qatl' | 'ikhtilafDin' | 'riqq' | 'istibham' | 'daur'; rujukanAturan: string }
  | { jenis: 'bukanAhliWaris'; alasan: string; rujukanAturan?: string };

// ─── Konfigurasi ──────────────────────────────────────────────────────────────

export type Ruleset = 'syafii' | 'hanbali' | 'hanafi' | 'maliki';

export interface KonfigurasiMadzhab {
  kebijakanSisa: 'radd' | 'baitulMal';          // default 'radd'   [R09-8] [R14-5]
  talakBainSaatMaradh: 'qaulJadid' | 'qaulQadim'; // default 'qaulJadid' [R02-3]
  nenekDuaQarabahHanafi?: 'abuYusuf' | 'muhammad'; // default 'abuYusuf' [K04-3]; hanya bermakna di ruleset hanafi; kosong = bawaan (data lama)
}

export const KONFIGURASI_BAWAAN: KonfigurasiMadzhab = {
  kebijakanSisa: 'radd',
  talakBainSaatMaradh: 'qaulJadid',
  nenekDuaQarabahHanafi: 'abuYusuf', // default 'abuYusuf' [K04-3]
};

// ─── Output tabel ─────────────────────────────────────────────────────────────

export type IdKelompok = string;

/**
 * Tujuan sisa yang tidak dibagi ke ahli waris:
 * - dzawilArham: hanya pasangan mewarisi dan ada dzawil arham [R09-9] [R14-3];
 * - baitulMal: hanya pasangan mewarisi, tidak ada dzawil arham di data [R02-1];
 * - baitulMalTeratur: kebijakan sisa = baitul mal karena baitul mal teratur [R09-8], K09-1.
 */
export type TujuanSisa = 'dzawilArham' | 'baitulMal' | 'baitulMalTeratur';

export interface TabelMasalah {
  kolom: Array<'fardh' | 'ashl' | 'aul' | 'radd' | 'tashih' | 'perOrang' | 'nominal'>;
  /** Penyebut tiap kolom: ashl, lalu 'aul/radd/tashih bila terjadi. */
  totalKolom: Partial<Record<'ashl' | 'aul' | 'radd' | 'tashih', bigint>>;
  baris: Array<{
    kelompok: IdKelompok;
    anggota: IdOrang[];
    fardh?: Pecahan;
    ashabah?: boolean;
    /** Saham kelompok per kolom (ashl/aul/radd/tashih). */
    sel: Record<string, bigint>;
    /** Per orang: dalam kelompok 2:1 bagian anggota bisa berbeda. */
    perOrang: Record<IdOrang, { saham: bigint; nominal: Uang }>;
  }>;
  dikecualikan: IdOrang[];
}

// ─── Jejak: tiap keputusan sebagai data (dinarasikan di packages/explain) ─────

export type { Nisab };
export type Tahap = 'tirkah' | 'derivasi' | 'mawani' | 'hajb' | 'furudh' | 'ashabah' | 'ashl' | 'klasifikasi' | 'tashih' | 'distribusi' | 'sisaHak' | 'munasakhat' | 'dzawilArham' | 'taqdir';
/** Saham vs ru'us (inkisar) dan sisa zawjiyyah vs ashl radd hanya memakai FPB: habis / tawafuq / tabayun (bab 9.4, 10.3). */
export type HubunganInkisar = 'habis' | 'tawafuq' | 'tabayun';

export type PilihanJadd = 'muqasamah' | 'tsuluts' | 'tsulutsBaqi' | 'sudus';

/**
 * Alasan sebuah fardh — data, bukan kalimat; `packages/jelaskan` yang menarasikan
 * (mis. `oleh` diubah jadi nama orang: "karena ada anak perempuan (Fatimah)").
 */
export type AlasanFardh =
  | { kode: 'ADA_FARU_WARITS'; oleh: IdOrang[] }              // pasangan turun, ibu 1/6
  | { kode: 'TANPA_FARU_WARITS' }                            // pasangan 1/2 atau 1/4
  | { kode: 'JAM_IKHWAH'; oleh: IdOrang[] }                   // ibu 1/6 karena 2+ saudara (termasuk yang mahjub)
  | { kode: 'TANPA_FARU_WARITS_DAN_IKHWAH' }                 // ibu 1/3
  | { kode: 'UMARIYYATAIN'; fardhPasangan: Pecahan }          // ibu 1/3 sisa
  | { kode: 'NENEK_TANPA_IBU'; banyaknya: number }
  | { kode: 'TANPA_MUASHSHIB'; banyaknya: number }               // anak/cucu pr: 1 → 1/2, 2+ → 2/3
  | { kode: 'TAKMILAH'; bersama: IdOrang[] }                   // 1/6 penyempurna 2/3
  | { kode: 'KALALAH'; banyaknya: number }                       // saudari atau anak ibu tanpa far'u & ashl mudzakkar
  | { kode: 'ADA_FARU_MUDZAKKAR'; oleh: IdOrang[] }           // ayah/kakek 1/6 saja
  | { kode: 'ADA_FARU_MUANNATS'; oleh: IdOrang[] }            // ayah/kakek 1/6 + sisa
  | { kode: 'MUSYARRAKAH' }
  | { kode: 'AKDARIYYAH'; porsi: 'jadd' | 'ukht' }
  | { kode: 'JADD_SISA_SEDIKIT'; sisa: Pecahan }            // sisa ≤ 1/6 → kakek 1/6, saudara gugur
  | { kode: 'JADD_WAL_IKHWAH'; sisa: Pecahan; opsi: Array<{ nama: PilihanJadd; nilai: Pecahan }>; terpilih: PilihanJadd };

export type KodeKhilafOverlay = 'K03-1' | 'K04-1' | 'K04-2' | 'K05-1' | 'K07-1' | 'K14-3';

/** [K14-4] [HNB] Jihah ahl at-tanzil (Lahim hlm. 192–193; [SYF] tidak memakainya), ditentukan oleh ahli waris perantara. */
export type Jihah = 'bunuwwah' | 'ubuwwah' | 'umumah';

export type LangkahJejak = { tahap: Tahap; refs: string[] } & (
  | { jenis: 'MANI'; idOrang: IdOrang; mani: string }
  | { jenis: 'HAJB_HIRMAN'; mahjub: IdOrang; hajib: IdOrang[] }
  | { jenis: 'HAJB_NUQSHAN'; terdampak: IdOrang; dari: Pecahan; menjadi: Pecahan; penyebab: IdOrang[] }
  | { jenis: 'FARDH'; kelompok: IdKelompok; fardh: Pecahan; alasan: AlasanFardh }
  | { jenis: 'ASHABAH'; kelompok: IdKelompok; jenisAshabah: 'binNafsi' | 'bilGhair' | 'maalGhair';
      // Diisi bila kakek memilih muqasamah bersama saudara (tidak ada langkah FARDH untuknya).
      pilihanJadd?: Extract<AlasanFardh, { kode: 'JADD_WAL_IKHWAH' }> }
  | { jenis: 'KASUS_KHUSUS'; nama: 'umariyyatain' | 'musyarrakah' | 'akdariyyah' | 'muaddah' }
  // Cabang overlay madzhab yang hasilnya berbeda dari [SYF] untuk orang itu; refs = [kode].
  | { jenis: 'KHILAF_MADZHAB'; kode: KodeKhilafOverlay; ruleset: Ruleset; idOrang: IdOrang[] }
  // tajhiz/hutang/wasiatDiminta = isian pengguna; *Terbayar dan seterusnya = hasil potongTirkah (tiap pos dibatasi sisa sebelumnya).
  | { jenis: 'TIRKAH'; kotor: Uang; tajhiz: Uang; hutang: Uang; wasiatDiminta: Uang; wasiatBatas: Uang;
      wasiatDipakai: Uang; wasiatButuhIjazah: Uang; bersih: Uang;
      tajhizTerbayar: Uang; tajhizTakTertutup: Uang; hutangTerbayar: Uang; hutangTakTertutup: Uang;
      sisaSetelahHutang: Uang; wasiatTakTerpenuhi: Uang }
  // ashl/juzSahm: nisab arba' (a = hasil sejauh ini, b = bilangan berikutnya).
  // inkisar: a = saham kelompok, b = ru'us, hasil = simpanan (ru'us ÷ FPB; 1 bila habis).
  // raddVsSisa: a = sisa zawjiyyah, b = ashl radd, hasil = ashl akhir.
  | { jenis: 'PERBANDINGAN_NISAB'; tujuan: 'ashl' | 'raddVsSisa' | 'inkisar' | 'juzSahm'; kelompok?: IdKelompok;
      a: bigint; b: bigint; hubungan: Nisab | HubunganInkisar; fpb: bigint; hasil: bigint }
  | { jenis: 'KELAS_MASALAH'; kelas: 'adilah' | 'ailah' | 'raddA' | 'raddB'; jumlahSaham: bigint; ashl: bigint }
  | { jenis: 'AUL'; dari: bigint; menjadi: bigint }
  // [R09-9] hanya pasangan: pasangan tidak menerima radd; sisa keluar dari pembagian ahli waris [R14-3] [R02-1].
  | { jenis: 'SISA_KELUAR'; saham: bigint; ashl: bigint; tujuan: TujuanSisa }
  | { jenis: 'RADD';
      zawjiyyah?: { kelompok: IdKelompok; ashl: bigint; sahamPasangan: bigint; sisa: bigint };   // hanya raddB
      raddiyyah: { saham: Record<IdKelompok, bigint>; ashl: bigint };
      hasil: bigint }
  | { jenis: 'TASHIH'; dasar: bigint; juzSahm: bigint; hasil: bigint }
  // Tahap 6b bab 11.3 [KH]: sisa hak setelah sebagian harta diterima di muka; refs R11-5 + KH.
  | { jenis: 'SISA_HAK'; perOrang: Record<IdOrang, { nominal: Uang; sudahDiterima: Uang; sisaHak: Uang }>;
      sisaKas: Uang; sisaLainnya: Uang; kelebihan: IdOrang[]; kasKurang: boolean }
  | { jenis: 'DISTRIBUSI'; idOrang: IdOrang; saham: bigint; dariTashih: bigint; besaran: Uang }
  // Bab 12.3: saham mayit berikutnya di jami'ah sejauh ini vs mas'alah-nya (tanpa tadakhul).
  | { jenis: 'MUNASAKHAT'; mayit: IdOrang; saham: bigint; masalah: bigint; hubungan: HubunganInkisar;
      fpb: bigint; wafqMasalah: bigint; wafqSaham: bigint; jamiah: bigint;
      /** Per orang: saham sebelum × wafqMasalah + saham dari mayit × wafqSaham = sesudah. */
      /** Termasuk baris sisa harta mayit sebelumnya (`IdSisaKeluar`) bila ada. */
      rincian: Record<IdOrang | IdSisaKeluar, { sebelum: bigint; dariMayit: bigint; sesudah: bigint }> }
  // Yang wafat tidak mendapat bagian dari mayit sebelumnya → tidak ada yang diteruskan; diabaikan [R12-1].
  | { jenis: 'MUNASAKHAT_DILEWATI'; mayit: IdOrang }
  // Bab 14 dzawil arham (tanzil). `perantara` = orang di graf (biasanya wafat) yang posisinya ahli waris.
  | { jenis: 'DZAWIL_ARHAM_TANZIL'; idOrang: IdOrang; perantara: IdOrang; kunciPerantara: KunciAhliWaris; jihah: Jihah; langkah: number }
  | { jenis: 'DZAWIL_ARHAM_TERHIJAB_JIHAH'; idOrang: IdOrang; perantara: IdOrang; oleh: IdOrang[] }
  // Mas'alah para perantara (hasil pipeline pada graf posisi): saham per perantara terhadap `masalah`.
  | { jenis: 'DZAWIL_ARHAM_MASALAH_PERANTARA'; ashl: bigint; aul?: bigint; saham: Record<IdOrang, bigint>; masalah: bigint; mahjub: IdOrang[] }
  // Bagian seorang perantara diberikan kepada penerimanya seolah ia wafat meninggalkan mereka.
  | { jenis: 'DZAWIL_ARHAM_TURUN'; perantara: IdOrang; rasio: 'ikutMasalah' | 'samaRata'; saham: Record<IdOrang, bigint>; masalah: bigint; mahjub: IdOrang[] }
  | { jenis: 'DZAWIL_ARHAM_DUA_JALUR'; idOrang: IdOrang; perantara: IdOrang[] }
  // [R14-12] sisa pasangan (saham) vs mas'alah dzawil arham (masalah), seperti munasakhat keadaan 3.
  // Bab 13 taqdir: satu dunia luar (mas'alah → juz'us sahm terhadap jami'ah) [R13-16].
  | { jenis: 'TAQDIR_DUNIA'; taqdir: Record<IdOrang, NilaiTaqdir>; masalah: bigint; juzSahm: bigint; jamiah: bigint }
  // Sumber yang dilebur di dalam tiap dunia luar (13.0b butir 5): setengah-setengah atau paling merugikan khuntsa.
  | { jenis: 'TAQDIR_LEBUR'; aturan: 'setengah' | 'terburuk'; sumber: IdOrang[]; terpilih?: Record<IdOrang, NilaiTaqdir> }
  // Pemberian sekarang: aqall dari semua dunia; ditahan = haml/mafqud; kelasD = mitra ashabah haml [SYF] [R13-15].
  | { jenis: 'TAQDIR_PEMBERIAN'; idOrang: IdOrang; alasan: 'aqall' | 'ditahan' | 'kelasD' | 'lewatMitra'; saham: bigint;
      /** [R13-15] ada bagiannya yang tertahan di rantai: asalnya (berisi idOrang sendiri bila dari ashabah-nya bersama janin). */
      mitra?: IdOrang[] }
  | { jenis: 'MAUQUF'; saham: bigint; jamiah: bigint }
  // [R11-4] Tahap 6c: piutang pewaris pada seorang ahli waris. bagian = S, hutang = H.
  | { jenis: 'PIUTANG_AHLI_WARIS'; idOrang: IdOrang; keadaan: 'sama' | 'lebih' | 'kurang'; bagian: Uang; hutang: Uang;
      uangDiterima: Uang; membayar: Uang }
  | { jenis: 'DZAWIL_ARHAM_GABUNG_PASANGAN'; saham: bigint; masalah: bigint; hubungan: HubunganInkisar; jamiah: bigint }
);

// ─── Kontrak output utama ─────────────────────────────────────────────────────

export interface Pertanyaan {
  idOrang?: IdOrang;
  isian: keyof Orang | 'pernikahan' | 'pembulatan' | 'sudahDiterima' | 'hutangKePewaris' | 'persetujuanPiutang';
  alasan: string;
}

/** [R14-5] Keluaran tanzil: kursi yang diduduki tiap kerabat dan tabel para perantara (bagian + saham). */
export interface TanzilArham {
  /** Satu entri per jalur; satu orang lewat dua jalur → dua entri [R14-11]. `lolos` = jalurnya dipakai (tidak kalah cepat/jihah). */
  didudukkan: Array<{ idOrang: IdOrang; perantara: IdOrang; sebagai: KunciAhliWaris; lolos: boolean }>;
  /** Mas'alah para perantara; `masalah` = Σ saham (sudah 'aul/radd bila ada). Perantara terhalang: `saham` 0. */
  tabelPerantara: {
    ashl: bigint;
    aul?: bigint;
    masalah: bigint;
    baris: Array<{ perantara: IdOrang; sebagai: KunciAhliWaris; fardh?: Pecahan; ashabah?: boolean; saham: bigint; terhalang: boolean }>;
  };
}

export type HasilEngine =
  | { status: 'PERLU_INPUT'; pertanyaan: Pertanyaan[] }
  | { status: 'TIDAK_DIDUKUNG'; alasan: string; refs: string[]; kode?: 'FASE_DZAWIL_ARHAM' | 'TANPA_AHLI_WARIS' | 'PERLU_TAQDIR' }
  | { status: 'OK';
      statusOrang: Record<IdOrang, StatusOrang>;
      tabel: TabelMasalah;
      jejak: LangkahJejak[];
      pembulatan: { satuan: bigint; sisaPembulatan: Uang };
      /** Hanya pasangan yang mewarisi: sisa tidak dibagi ke ahli waris, tapi ke dzawil arham / baitul mal. */
      sisaKeluar?: { tujuan: TujuanSisa; saham: bigint; nominal: Uang };
      /** Hanya hasil dzawil arham (tanzil). */
      tanzil?: TanzilArham;
      ruleset: Ruleset;
      konfigurasi: KonfigurasiMadzhab;
      versiKb: string };

// ─── Input engine ─────────────────────────────────────────────────────────────

export interface InputTirkah {
  kotor: Uang;
  tajhiz: Uang;
  hutang: Uang;
  wasiat: Uang;
}

// Satuan pembulatan nominal, dipilih pengguna (tunai vs transfer bank). Bukan khilaf fikih.
export interface KonfigurasiPembulatan {
  satuan: bigint;
}

export interface InputEngine {
  graf: GrafKeluarga;
  tirkah: InputTirkah;
  pembulatan: KonfigurasiPembulatan;
  konfigurasi: KonfigurasiMadzhab;
  ruleset: Ruleset;
  versiKb: string;
  penyebabWafat?: PenyebabWafat;
}

/** Almarhum → orang yang menyebabkan wafatnya; penghalang qatl hanya terhadap almarhum itu [R02-8]. */
export type PenyebabWafat = Record<IdOrang, IdOrang[]>;

// ─── Munasakhat (bab 12) ──────────────────────────────────────────────────────

export interface InputMunasakhat {
  /** Mayit pertama = `dasar.graf.idPewaris`. */
  dasar: InputEngine;
  /**
   * Ahli waris yang wafat sebelum pembagian, urut waktu wafat (bab 12.7). Yang dibagi hanya harta mayit pertama;
   * harta pribadi, hutang, dan wasiat mereka sendiri bukan bagian munasakhat (bab 12.5).
   * Satu kejadian = satu orang, atau satu kelompok gharqa yang wafat bersamaan [R12-6].
   */
  urutanWafat: KejadianWafat[];
  /**
   * Orang yang belum dikandung saat mayit tertentu wafat: bukan ahli waris mayit itu dan mayit sebelumnya.
   * Yang sudah di rahim saat mayit wafat lalu lahir hidup tetap ahli warisnya [R13-1] [R13-2], jadi tidak dicantumkan.
   * Pembagian munasakhat terjadi setelah ia lahir, sehingga tidak perlu taqdir haml (13a.5).
   */
  dikandungSetelahWafat?: Record<IdOrang, IdOrang>;
}

type HasilOk = Extract<HasilEngine, { status: 'OK' }>;

/**
 * Kunci baris sisa harta seorang mayit di jami'ah (bab 12): sisa yang tidak di-radd ke pasangan [R09-9]
 * ikut dihitung seperti satu penerima, supaya Σ saham = jami'ah tetap berlaku.
 */
export type IdSisaKeluar = `sisaKeluar:${IdOrang}`;

export type HasilMunasakhat =
  | (Extract<HasilEngine, { status: 'PERLU_INPUT' | 'TIDAK_DIDUKUNG' }> & { mayit: IdOrang })
  | { status: 'OK';
      /**
       * Hasil pipeline tiap mayit, urut wafat (`hasil.tabel` = bagian + saham per mas'alah).
       * `masalah` = Σ saham mas'alah itu; `pengali` = angka pengali mas'alah itu ke jami'ah [R12-2]:
       * mas'alah pertama × wafq mas'alah tiap penggabungan sesudahnya; mas'alah ke-k × wafq saham penggabungannya
       * × wafq mas'alah penggabungan sesudahnya. Σ (saham × pengali) per penerima = saham akhirnya di `jamiah`.
       */
      daftarLangkah: Array<{ mayit: IdOrang; hasil: HasilOk; masalah: bigint; pengali: bigint }>;
      /** Kejadian yang dihitung, urut wafat (tanpa pewaris asal); dipakai penjelasan. */
      urutanWafat: KejadianWafat[];
      /** Bab 12.2: label untuk telusur-balik & penjelasan; tidak menentukan jalur hitung [R12-3]. */
      keadaan: 1 | 2 | 3;
      jamiah: bigint;
      saham: Record<IdOrang, bigint>;
      /** Sisa harta tiap mayit yang keluar ke dzawil arham/baitul mal [R09-9]. Σ saham + Σ sisaKeluar = jami'ah. */
      sisaKeluar: Array<{ mayit: IdOrang; tujuan: TujuanSisa; saham: bigint; nominal: Uang }>;
      /** Ikhtishar as-siham (bab 12.4 jenis 3): semua saham ÷ FPB-nya; untuk penyajian. Baris sisa memakai `IdSisaKeluar`. */
      ikhtishar: { jamiah: bigint; saham: Record<IdOrang | IdSisaKeluar, bigint> };
      nominal: Record<IdOrang, Uang>;
      pembulatan: { satuan: bigint; sisaPembulatan: Uang };
      jejak: LangkahJejak[] };

// ─── Taqdir (bab 13): haml, mafqud, khuntsa ──────────────────────────────────

/** Kemungkinan status satu sumber ketidakpastian (13a.5, 13b.5, 13c.3). */
// 'duaPr' pada [SYF] berarti perempuan berbilang; 'tepatDuaPr' hanya muncul bila tepat dua anak perlu dihitung tersendiri [R13-23].
export type NilaiTaqdir = 'mati' | 'hidup' | 'lk' | 'pr' | 'duaLk' | 'duaPr' | 'tepatDuaPr' | 'lkPr';

/** Satu dunia luar (sumber yang diberi aqall); sumber setengah/terburuk sudah dilebur di dalamnya. */
/** Kelompok ashabah yang sahamnya ditulis bersama, tanpa angka per kepala (jumlah janin tak diketahui) [R13-20]. */
export interface KelompokBersama { anggota: IdOrang[]; saham: bigint }

/** Satu baris tabel dunia pada skala mas'alah dunia itu (sebelum dikali `pengali`); janin kembar sudah digabung ke satu id. */
export interface BarisDunia {
  anggota: IdOrang[];
  fardh?: Pecahan;
  ashabah?: boolean;
  /** Saham seluruh baris. */
  saham: bigint;
  /** Saham per orang; kosong bila `bersama`. */
  perOrang: Record<IdOrang, bigint>;
  /** [R13-20] [SYF] saham kelompok ditulis bersama, tanpa angka per kepala. */
  bersama?: true;
}

export interface DuniaTaqdir {
  taqdir: Record<IdOrang, NilaiTaqdir>;
  /** Mas'alah dunia ini sebelum disamakan ke jami'ah. */
  masalah: bigint;
  /** Juz' as-sahm: jami'ah ÷ `masalah`. Saham di `saham`/`kelompok` = saham di `bagian` × pengali. */
  pengali: bigint;
  /**
   * Tabel mas'alah dunia ini (bagian + saham sebelum pengali) untuk satu mayit tanpa peleburan.
   * Tidak ada untuk dunia munasakhat/tharif atau yang dilebur setengah-setengah [K13c-1].
   */
  bagian?: BarisDunia[];
  /** Saham tiap penerima pada jami'ah (tabel "jika terbukti X"); baris sisa memakai `IdSisaKeluar`. */
  saham: Record<string, bigint>;
  /** [SYF] kelompok yang sahamnya bersama; anggotanya tidak ada di `saham`. Σ saham + Σ kelompok = jami'ah. */
  kelompok: KelompokBersama[];
  /** Status tiap orang di dunia ini (mayit pertama), untuk sebutan peran di penjelasan. */
  statusOrang: Record<IdOrang, StatusOrang>;
  /** Status tiap mas'alah di dunia ini (mayit pertama, lalu mayit munasakhat/tharif berikutnya). */
  daftarStatus: Array<{ mayit: IdOrang; statusOrang: Record<IdOrang, StatusOrang> }>;
}

export type HasilTaqdir =
  | Extract<HasilEngine, { status: 'PERLU_INPUT' | 'TIDAK_DIDUKUNG' }>
  // [K13a-2] [MLK]: tirkah tidak dibagi sampai haml lahir.
  | { status: 'MAUQUF_SEMUA'; alasan: string; refs: string[] }
  | { status: 'OK';
      jamiah: bigint;
      /** Diberikan sekarang; haml dan mafqud selalu 0 (bagiannya ada di mauquf). */
      diberikan: Record<IdOrang, bigint>;
      mauquf: bigint;
      daftarDunia: DuniaTaqdir[];
      nominal: Record<IdOrang, Uang>;
      nominalMauquf: Uang;
      pembulatan: { satuan: bigint; sisaPembulatan: Uang };
      jejak: LangkahJejak[];
      ruleset: Ruleset };

// ─── Gharqa (bab 13d) ─────────────────────────────────────────────────────────

/** 13d.2 keadaan 1, 3, 4, 5. Keadaan 2 (yang terakhir diketahui pasti) = munasakhat biasa. */
export type KeadaanGharqa = 'serentak' | 'terlupakan' | 'berurutanTakDiketahui' | 'tidakDiketahui';

export interface InputGharqa {
  /** Graf memuat semua anggota (berstatus wafat); `graf.idPewaris` diabaikan, tiap anggota bergiliran jadi pewaris. */
  dasar: InputEngine;
  anggota: IdOrang[];
  keadaan: KeadaanGharqa;
  /**
   * Yang wafat setelah kelompok ini tetapi sebelum pembagian, urut waktu wafat [R12-6]: bagiannya dari tiap harta
   * anggota diteruskan seperti munasakhat (bab 12). Kosong = tidak ada.
   */
  wafatSesudahnya?: KejadianWafat[];
  /** Anak → almarhum yang wafat sebelum anak itu dikandung [R13-1]. Belum didukung di sini: bila terisi, hasilnya TIDAK_DIDUKUNG. */
  dikandungSetelahWafat?: Record<IdOrang, IdOrang>;
  /** Tirkah masing-masing anggota; tanpa entri → 0. */
  tirkah?: Record<IdOrang, InputTirkah>;
}

/** Kelompok anggota gharqa sebagai satu kejadian dalam rantai wafat. */
export interface KejadianGharqa { anggota: IdOrang[]; keadaan: KeadaanGharqa }
export type KejadianWafat = IdOrang | KejadianGharqa;

export interface HartaGharqa {
  mayit: IdOrang;
  jamiah: bigint;
  saham: Record<string, bigint>;
  nominal: Record<string, Uang>;
  jejak: LangkahJejak[];
  /** Status orang di tiap mas'alah yang dipakai (harta sendiri, lalu tharif/mayit berikutnya), untuk sebutan peran. */
  daftarStatus: Array<{ mayit: IdOrang; statusOrang: Record<IdOrang, StatusOrang> }>;
  /** 13.0b: bagian yang ditahan karena haml/mafqud di antara ahli waris; `saham` = yang diberikan sekarang. 0 bila pasti. */
  mauquf: bigint;
  nominalMauquf: Uang;
  /** Tabel "jika terbukti X" bila harta ini memuat taqdir. */
  daftarDunia?: DuniaTaqdir[];
  /** Hasil mas'alah biasa harta ini (tabel faraidhnya) bila tidak saling mewarisi, tanpa taqdir, dan tanpa `wafatSesudahnya` [R13-10]; sumber tabel soal latihan. */
  hasilBiasa?: Extract<HasilEngine, { status: 'OK' }>;
  /** [K13a-2] [MLK]: harta ini tidak dibagi sampai janin lahir; saham kosong, seluruh harta bersih ditahan. */
  mauqufSemua?: { alasan: string; refs: string[]; ruleset: Ruleset };
}

export type HasilGharqa =
  | (Extract<HasilEngine, { status: 'PERLU_INPUT' | 'TIDAK_DIDUKUNG' }> & { mayit?: IdOrang })
  // terpisah: tidak saling mewarisi [R13-10]; tilad: [HNB] tilad–tharif [R13-19].
  | { status: 'OK'; metode: 'terpisah' | 'tilad'; harta: HartaGharqa[] }
  // [R13-10] [SYF] keadaan 3: ditahan sampai ingat atau ishtilah; tiap urutan yang mungkin sebagai skenario.
  | { status: 'MAUQUF'; skenario: Array<{ urutan: IdOrang[]; harta: HartaGharqa[] }> };
