// Graf keluarga ⇄ checklist ahli waris, bagian murni (tanpa label/bahasa): daftar jenis, tambah/kurangi/hapus orang,
// pembangunan kerabat per jenis. Menerima graf + mayit + kunci ahli waris, menyerahkan graf baru untuk engine.
// Jenis kerabat (kandung/sebapak/seibu, paman, sepupu) tidak disimpan: engine menurunkannya dari
// idAyah/idIbu. Orang tua yang dibutuhkan tapi tidak diisi dibuat sebagai penghubung (wafat).
// Label tampil milik web (apps/web/src/checklist.ts); server tidak membutuhkannya.

import {
  KONFIGURASI_BAWAAN, tambahKerabat, turunkanPeran,
  type GrafKeluarga, type IdOrang, type KunciAhliWaris, type Orang,
} from '@waris/engine';

export type KelompokJenis = 'pasangan' | 'keturunan' | 'leluhur' | 'saudara';

export interface JenisChecklist {
  kunci: KunciAhliWaris;
  kelompok: KelompokJenis;
  /** Orang ini harus diturunkan dari induk berkunci ini (cucu dari anak lk, dst.). */
  kunciInduk?: KunciAhliWaris;
  maksimal?: number;
  /** Hanya muncul bila mayit berjenis kelamin ini. */
  hanyaUntuk?: 'L' | 'P';
}

// ponytail: cucu hanya satu tingkat dan mu'tiq tidak ditawarkan; tambah bila bab 16 butuh lewat UI.
export const DAFTAR_JENIS_CHECKLIST: JenisChecklist[] = [
  { kunci: 'SUAMI', kelompok: 'pasangan', maksimal: 1, hanyaUntuk: 'P' },
  { kunci: 'ISTRI', kelompok: 'pasangan', maksimal: 4, hanyaUntuk: 'L' },
  { kunci: 'ANAK_LK', kelompok: 'keturunan' },
  { kunci: 'ANAK_PR', kelompok: 'keturunan' },
  { kunci: 'CUCU_LK', kelompok: 'keturunan', kunciInduk: 'ANAK_LK' },
  { kunci: 'CUCU_PR', kelompok: 'keturunan', kunciInduk: 'ANAK_LK' },
  { kunci: 'AYAH', kelompok: 'leluhur', maksimal: 1 },
  { kunci: 'IBU', kelompok: 'leluhur', maksimal: 1 },
  { kunci: 'KAKEK', kelompok: 'leluhur', maksimal: 1 },
  { kunci: 'NENEK_DARI_AYAH', kelompok: 'leluhur', maksimal: 1 },
  { kunci: 'NENEK_DARI_IBU', kelompok: 'leluhur', maksimal: 1 },
  { kunci: 'SAUDARA_KANDUNG', kelompok: 'saudara' },
  { kunci: 'SAUDARI_KANDUNG', kelompok: 'saudara' },
  { kunci: 'SAUDARA_SEBAPAK', kelompok: 'saudara' },
  { kunci: 'SAUDARI_SEBAPAK', kelompok: 'saudara' },
  { kunci: 'SAUDARA_SEIBU', kelompok: 'saudara' },
  { kunci: 'SAUDARI_SEIBU', kelompok: 'saudara' },
  { kunci: 'KEPONAKAN_KANDUNG', kelompok: 'saudara', kunciInduk: 'SAUDARA_KANDUNG' },
  { kunci: 'KEPONAKAN_SEBAPAK', kelompok: 'saudara', kunciInduk: 'SAUDARA_SEBAPAK' },
  { kunci: 'PAMAN_KANDUNG', kelompok: 'saudara' },
  { kunci: 'PAMAN_SEBAPAK', kelompok: 'saudara' },
  { kunci: 'SEPUPU_KANDUNG', kelompok: 'saudara', kunciInduk: 'PAMAN_KANDUNG' },
  { kunci: 'SEPUPU_SEBAPAK', kelompok: 'saudara', kunciInduk: 'PAMAN_SEBAPAK' },
];

export const jenisChecklistDari = (kunci: KunciAhliWaris): JenisChecklist | undefined =>
  DAFTAR_JENIS_CHECKLIST.find(jenis => jenis.kunci === kunci);

/** Orang hidup (bukan penghubung) per kunci ahli waris, dilihat dari `idMayit`. */
export function hitungIsian(graf: GrafKeluarga, idMayit: IdOrang): Partial<Record<KunciAhliWaris, IdOrang[]>> {
  return kelompokkanPerKunci(graf, idMayit, orang => !orang.penghubung && orang.statusHidup !== 'wafat');
}

/** Calon induk untuk jenis bertingkat: yang hidup maupun penghubung. */
export function daftarInduk(graf: GrafKeluarga, idMayit: IdOrang, kunciInduk: KunciAhliWaris): IdOrang[] {
  return kelompokkanPerKunci(graf, idMayit, () => true)[kunciInduk] ?? [];
}

/** Pilihan induk "yang lain, sudah wafat": selalu buat penghubung baru, bukan memakai yang sudah ada. */
export const INDUK_BARU_WAFAT = 'INDUK_BARU_WAFAT';

export interface OpsiTambah {
  idInduk?: IdOrang;
  /**
   * Bawaan `true`: satu-satunya istri/suami yang hidup dianggap orang tua lain anak mayit. Isian per almarhum mematikannya
   * karena anak itu bisa dari pernikahan lain, dan tebakan yang salah mengubah pembagian saat orang tuanya wafat belakangan.
   */
  tebakOrangTua?: boolean;
}

export function tambahAhliWaris(graf: GrafKeluarga, idMayit: IdOrang, kunci: KunciAhliWaris, opsi: OpsiTambah = {}): GrafKeluarga {
  const jenis = jenisChecklistDari(kunci);
  if (!jenis) throw new Error(`jenis ${kunci} tidak ada di checklist`);
  // Leluhur dijaga oleh nasabnya (isiOrangTua menolak yang sudah terisi): buyut yang hidup memegang kunci yang sama
  // dengan kakek atau nenek, dan tidak boleh membuat posisi yang masih kosong dianggap penuh.
  const sudahAda = jenis.kelompok === 'leluhur' ? 0 : hitungIsian(graf, idMayit)[kunci]?.length ?? 0;
  if (jenis.maksimal !== undefined && sudahAda >= jenis.maksimal) throw new Error(`${kunci} maksimal ${jenis.maksimal}`);
  return bangun(graf, idMayit, kunci, false, opsi).graf;
}

/** Kurangi satu (yang terakhir ditambah). Yang masih punya keturunan di graf jadi penghubung. */
export function kurangiAhliWaris(graf: GrafKeluarga, idMayit: IdOrang, kunci: KunciAhliWaris): GrafKeluarga {
  const idOrang = hitungIsian(graf, idMayit)[kunci]?.at(-1);
  return idOrang ? hapusAhliWaris(graf, idOrang) : graf;
}

/** Hapus satu orang tertentu. Yang masih punya keturunan di graf jadi penghubung (wafat) supaya garis keturunan tetap utuh. */
export function hapusAhliWaris(graf: GrafKeluarga, idOrang: IdOrang): GrafKeluarga {
  const adaKeturunan = Object.values(graf.orang).some(orang => orang.idAyah === idOrang || orang.idIbu === idOrang);
  if (adaKeturunan) return ubahOrang(graf, idOrang, { penghubung: true, statusHidup: 'wafat' });
  const { [idOrang]: _dihapus, ...orangSisa } = graf.orang;
  return bersihkanPenghubungYatim({
    ...graf,
    orang: orangSisa,
    pernikahan: graf.pernikahan.filter(nikah => nikah.idSuami !== idOrang && nikah.idIstri !== idOrang),
  });
}

/** Penghubung dibuat otomatis (mis. orang tua yang dibutuhkan saudara). Bila tak ada lagi yang memakainya selain pewaris, ia ikut hilang,
 *  supaya menghapus saudara tidak meninggalkan "Ayah dan Ibu sudah wafat" yang tak pernah dijawab pengguna. */
function bersihkanPenghubungYatim(graf: GrafKeluarga): GrafKeluarga {
  const yatim = Object.values(graf.orang).filter(orang => orang.penghubung && !orang.idAyah && !orang.idIbu
    && Object.values(graf.orang).every(lain => (lain.idAyah !== orang.id && lain.idIbu !== orang.id) || lain.id === graf.idPewaris));
  if (yatim.length === 0) return graf;
  const hilang = new Set(yatim.map(orang => orang.id));
  const orang = Object.fromEntries(Object.entries(graf.orang).filter(([id]) => !hilang.has(id)).map(([id, lain]) => {
    const { idAyah, idIbu, ...inti } = lain;
    return [id, { ...inti, ...(idAyah && !hilang.has(idAyah) ? { idAyah } : {}), ...(idIbu && !hilang.has(idIbu) ? { idIbu } : {}) }];
  }));
  const pernikahan = graf.pernikahan.filter(nikah => !hilang.has(nikah.idSuami) && !hilang.has(nikah.idIstri));
  return bersihkanPenghubungYatim({ ...graf, orang, pernikahan });
}

// ─── Membangun orang per jenis ────────────────────────────────────────────────

export type Hasil = { graf: GrafKeluarga; idOrang: IdOrang };

/** Karakter kontrol dan penimpa arah tulis (U+202A-202E, U+2066-2069): tak terlihat, bisa menipu tampilan nama [LAB-096]. */
const KARAKTER_TAK_TERLIHAT = /[\u0000-\u001F\u007F-\u009F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/**
 * Nama opsional seseorang; string kosong atau hanya spasi menghapus nama. Spasi di ujung dibiarkan supaya orang bisa mengetik
 * "Ahmad Fulan" (nilai kotak isian kembali dari sini, jadi spasi yang dipangkas hilang sebelum huruf berikutnya).
 */
export function ubahNama(graf: GrafKeluarga, idOrang: IdOrang, nama: string): GrafKeluarga {
  const { nama: _lama, ...tanpaNama } = graf.orang[idOrang]!;
  const namaBersih = nama.replace(KARAKTER_TAK_TERLIHAT, '');
  const bernama = { ...graf, orang: { ...graf.orang, [idOrang]: namaBersih.trim() ? { ...tanpaNama, nama: namaBersih } : tanpaNama } };
  // Peran tidak bergantung pada nama, jadi graf yang hanya beda nama berbagi simpanannya.
  peranTersimpan.set(bernama, simpananPeran(graf));
  return bernama;
}

/** `sebagaiPenghubung`: dipakai saat jenis ini hanya dibutuhkan sebagai induk/orang tua. */
function bangun(
  graf: GrafKeluarga, idMayit: IdOrang, kunci: KunciAhliWaris, sebagaiPenghubung: boolean, opsi: OpsiTambah = {},
): Hasil {
  const { tebakOrangTua = true } = opsi;
  const status: Partial<Orang> = sebagaiPenghubung ? { penghubung: true, statusHidup: 'wafat' } : {};
  switch (kunci) {
    case 'SUAMI': case 'ISTRI': {
      const idOrang = idBaru(graf);
      const grafBaru = tambahKerabat(graf, idMayit, kunci === 'SUAMI' ? 'suami' : 'istri', { id: idOrang });
      return { graf: tebakOrangTua ? hubungkanAnakTanpaOrangTuaLain(grafBaru, idMayit) : grafBaru, idOrang };
    }
    case 'ANAK_LK': case 'ANAK_PR':
      return tambahAnakDariMayit(graf, idMayit, kunci === 'ANAK_LK' ? 'L' : 'P', status, tebakOrangTua);
    case 'AYAH': return isiOrangTua(graf, idMayit, 'L', status);
    case 'IBU': return isiOrangTua(graf, idMayit, 'P', status);
    case 'KAKEK': { const ayah = pastikanOrangTua(graf, idMayit, 'L'); return isiOrangTua(ayah.graf, ayah.idOrang, 'L', status); }
    case 'NENEK_DARI_AYAH': { const ayah = pastikanOrangTua(graf, idMayit, 'L'); return isiOrangTua(ayah.graf, ayah.idOrang, 'P', status); }
    case 'NENEK_DARI_IBU': { const ibu = pastikanOrangTua(graf, idMayit, 'P'); return isiOrangTua(ibu.graf, ibu.idOrang, 'P', status); }
    case 'SAUDARA_KANDUNG': case 'SAUDARI_KANDUNG':
      return tambahSaudara(graf, idMayit, 'kandung', kunci === 'SAUDARA_KANDUNG' ? 'L' : 'P', status);
    case 'SAUDARA_SEBAPAK': case 'SAUDARI_SEBAPAK':
      return tambahSaudara(graf, idMayit, 'sebapak', kunci === 'SAUDARA_SEBAPAK' ? 'L' : 'P', status);
    case 'SAUDARA_SEIBU': case 'SAUDARI_SEIBU':
      return tambahSaudara(graf, idMayit, 'seibu', kunci === 'SAUDARA_SEIBU' ? 'L' : 'P', status);
    case 'PAMAN_KANDUNG': case 'PAMAN_SEBAPAK': {
      const ayah = pastikanOrangTua(graf, idMayit, 'L');
      return tambahSaudara(ayah.graf, ayah.idOrang, kunci === 'PAMAN_KANDUNG' ? 'kandung' : 'sebapak', 'L', status);
    }
    case 'CUCU_LK': case 'CUCU_PR': case 'KEPONAKAN_KANDUNG': case 'KEPONAKAN_SEBAPAK':
    case 'SEPUPU_KANDUNG': case 'SEPUPU_SEBAPAK': {
      const induk = pilihInduk(graf, idMayit, jenisChecklistDari(kunci)!.kunciInduk!, opsi);
      const jenisKelamin = kunci === 'CUCU_PR' ? 'P' : 'L';
      return tambahOrang(induk.graf, { jenisKelamin, idAyah: induk.idOrang, ...status });
    }
    default:
      throw new Error(`jenis ${kunci} belum bisa dibangun dari checklist`);
  }
}

/** Induk pilihan pengguna; kalau tidak dipilih, pakai penghubung yang sudah ada atau buat baru. */
function pilihInduk(graf: GrafKeluarga, idMayit: IdOrang, kunciInduk: KunciAhliWaris, opsi: OpsiTambah): Hasil {
  const { idInduk } = opsi;
  if (idInduk === INDUK_BARU_WAFAT) return bangun(graf, idMayit, kunciInduk, true, opsi);
  if (idInduk) return { graf, idOrang: idInduk };
  const penghubungAda = daftarInduk(graf, idMayit, kunciInduk).find(id => graf.orang[id]!.penghubung);
  return penghubungAda ? { graf, idOrang: penghubungAda } : bangun(graf, idMayit, kunciInduk, true, opsi);
}

/** Pasangan mayit yang masih hidup, bila tepat satu; dialah orang tua lain anak-anak mayit. */
function satuSatunyaPasanganHidup(graf: GrafKeluarga, idMayit: IdOrang): IdOrang | undefined {
  const idPasangan = graf.pernikahan
    .filter(nikah => nikah.status !== 'talakBain' && (nikah.idSuami === idMayit || nikah.idIstri === idMayit))
    .map(nikah => (nikah.idSuami === idMayit ? nikah.idIstri : nikah.idSuami))
    .filter(id => graf.orang[id]?.statusHidup !== 'wafat');
  return idPasangan.length === 1 ? idPasangan[0] : undefined;
}

/** Pasangan diisi setelah anak: anak mayit yang belum punya orang tua lain dihubungkan ke pasangan itu. */
export function hubungkanAnakTanpaOrangTuaLain(graf: GrafKeluarga, idMayit: IdOrang): GrafKeluarga {
  const idPasangan = satuSatunyaPasanganHidup(graf, idMayit);
  if (!idPasangan) return graf;
  const [kunciMayit, kunciPasangan] = graf.orang[idMayit]!.jenisKelamin === 'L' ? ['idAyah', 'idIbu'] as const : ['idIbu', 'idAyah'] as const;
  return Object.values(graf.orang)
    .filter(orang => orang[kunciMayit] === idMayit && !orang[kunciPasangan])
    .reduce((grafKini, anak) => ubahOrang(grafKini, anak.id, { [kunciPasangan]: idPasangan }), graf);
}

/** Anak mayit. Bila ditebak, pasangan yang masih hidup (tepat satu) otomatis jadi orang tua lainnya. */
function tambahAnakDariMayit(
  graf: GrafKeluarga, idMayit: IdOrang, jenisKelamin: 'L' | 'P', status: Partial<Orang>, tebakOrangTua: boolean,
): Hasil {
  const mayit = graf.orang[idMayit]!;
  const orangTuaLain = tebakOrangTua ? satuSatunyaPasanganHidup(graf, idMayit) : undefined;
  const [idAyah, idIbu] = mayit.jenisKelamin === 'L' ? [idMayit, orangTuaLain] : [orangTuaLain, idMayit];
  return tambahOrang(graf, { jenisKelamin, ...(idAyah ? { idAyah } : {}), ...(idIbu ? { idIbu } : {}), ...status });
}

/** Ayah/ibu seseorang: penghubung yang ada diubah jadi hidup; yang sudah hidup = sudah penuh. */
export function isiOrangTua(graf: GrafKeluarga, idAnak: IdOrang, jenisKelamin: 'L' | 'P', status: Partial<Orang>): Hasil {
  const idAda = jenisKelamin === 'L' ? graf.orang[idAnak]!.idAyah : graf.orang[idAnak]!.idIbu;
  if (idAda) {
    // Dibutuhkan sebagai penghubung: orang tua yang sudah ada (hidup atau penghubung) dipakai.
    if (status.penghubung) return { graf, idOrang: idAda };
    if (!graf.orang[idAda]!.penghubung) throw new Error(`orang tua ${idAnak} sudah terisi`);
    return { graf: ubahOrang(graf, idAda, { penghubung: false, statusHidup: 'hidup' }), idOrang: idAda };
  }
  const baru = tambahOrang(graf, { jenisKelamin, ...status });
  return { graf: ubahOrang(baru.graf, idAnak, jenisKelamin === 'L' ? { idAyah: baru.idOrang } : { idIbu: baru.idOrang }), idOrang: baru.idOrang };
}

export const pastikanOrangTua = (graf: GrafKeluarga, idAnak: IdOrang, jenisKelamin: 'L' | 'P'): Hasil =>
  isiOrangTua(graf, idAnak, jenisKelamin, { penghubung: true, statusHidup: 'wafat' });

/** Saudara `idOrang`: kandung = ayah & ibu sama; sebapak = ayah sama, ibu lain; seibu = sebaliknya. */
export function tambahSaudara(
  graf: GrafKeluarga, idOrang: IdOrang, jalur: 'kandung' | 'sebapak' | 'seibu', jenisKelamin: 'L' | 'P', status: Partial<Orang>,
): Hasil {
  const ayah = pastikanOrangTua(graf, idOrang, 'L');
  const ibu = pastikanOrangTua(ayah.graf, idOrang, 'P');
  let grafKini = ibu.graf;
  let idAyah = ayah.idOrang;
  let idIbu = ibu.idOrang;
  if (jalur === 'sebapak') ({ graf: grafKini, idOrang: idIbu } = orangTuaLain(grafKini, idAyah, idIbu, 'P'));
  if (jalur === 'seibu') ({ graf: grafKini, idOrang: idAyah } = orangTuaLain(grafKini, idIbu, idAyah, 'L'));
  return tambahOrang(grafKini, { jenisKelamin, idAyah, idIbu, ...status });
}

/** Pasangan lain (penghubung) dari `idOrangTua`, dipakai ulang supaya saudara sebapak/seibu sekandung satu sama lain. */
function orangTuaLain(graf: GrafKeluarga, idOrangTua: IdOrang, idBukan: IdOrang, jenisKelamin: 'L' | 'P'): Hasil {
  const kunciOrangTua = jenisKelamin === 'P' ? 'idIbu' : 'idAyah';
  const kunciSaya = jenisKelamin === 'P' ? 'idAyah' : 'idIbu';
  const ada = Object.values(graf.orang).find(orang => orang[kunciSaya] === idOrangTua && orang[kunciOrangTua] && orang[kunciOrangTua] !== idBukan
    && graf.orang[orang[kunciOrangTua]!]!.penghubung);
  if (ada) return { graf, idOrang: ada[kunciOrangTua]! };
  return tambahOrang(graf, { jenisKelamin, penghubung: true, statusHidup: 'wafat' });
}

// ─── Utilitas graf ────────────────────────────────────────────────────────────

type DaftarPeran = ReturnType<typeof turunkanPeran>['daftarPeran'];

/**
 * Menyebut satu orang saja butuh peran semua orang, jadi diturunkan sekali per graf per mayit. Aman karena graf tidak
 * pernah diubah di tempat (setiap perubahan membuat objek baru); simpanannya hanya dibaca di luar.
 */
const peranTersimpan = new WeakMap<GrafKeluarga, Map<IdOrang, DaftarPeran>>();

function simpananPeran(graf: GrafKeluarga): Map<IdOrang, DaftarPeran> {
  const perMayit = peranTersimpan.get(graf) ?? new Map<IdOrang, DaftarPeran>();
  peranTersimpan.set(graf, perMayit);
  return perMayit;
}

export function daftarPeranDari(graf: GrafKeluarga, idMayit: IdOrang): DaftarPeran {
  const perMayit = simpananPeran(graf);
  const daftarPeran = perMayit.get(idMayit) ?? turunkanPeran({ ...graf, idPewaris: idMayit }, KONFIGURASI_BAWAAN).daftarPeran;
  perMayit.set(idMayit, daftarPeran);
  return daftarPeran;
}

export function kelompokkanPerKunci(graf: GrafKeluarga, idMayit: IdOrang, saring: (orang: Orang) => boolean) {
  const daftarPeran = daftarPeranDari(graf, idMayit);
  const hasil: Partial<Record<KunciAhliWaris, IdOrang[]>> = {};
  for (const idOrang of Object.keys(graf.orang)) {
    const kunci = daftarPeran[idOrang]?.kunci;
    if (!kunci || !jenisChecklistDari(kunci as KunciAhliWaris) || !saring(graf.orang[idOrang]!)) continue;
    (hasil[kunci as KunciAhliWaris] ??= []).push(idOrang);
  }
  return hasil;
}

function tambahOrang(graf: GrafKeluarga, data: Omit<Orang, 'id' | 'statusHidup' | 'agama'> & Partial<Orang>): Hasil {
  const idOrang = idBaru(graf);
  const orang: Orang = { statusHidup: 'hidup', agama: 'islam', ...data, id: idOrang };
  return { graf: { ...graf, orang: { ...graf.orang, [idOrang]: orang } }, idOrang };
}

/** Dipakai keadaanOrang.ts untuk janin dan bayi (orang tanpa jenis checklist). */
export const tambahOrangBaru = tambahOrang;

export const ubahOrang = (graf: GrafKeluarga, idOrang: IdOrang, perubahan: Partial<Orang>): GrafKeluarga =>
  ({ ...graf, orang: { ...graf.orang, [idOrang]: { ...graf.orang[idOrang]!, ...perubahan } } });

/** Id berurutan O1, O2, ... supaya deterministik dan mudah dibaca di file JSON. */
export function idBaru(graf: GrafKeluarga): IdOrang {
  const nomorTerbesar = Object.keys(graf.orang).reduce((maks, id) => Math.max(maks, Number(/^O(\d+)$/.exec(id)?.[1] ?? 0)), 0);
  return `O${nomorTerbesar + 1}`;
}
