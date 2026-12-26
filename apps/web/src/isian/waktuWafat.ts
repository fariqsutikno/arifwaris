// Kapan seseorang wafat terhadap seorang almarhum, dan kelompok yang wafat bersamaan. Menerima Kasus; menyerahkan
// jawaban waktunya, alasan pilihan yang tidak bisa dipakai, atau Kasus baru dengan kelompok digabung atau dipisah.

import { orangDalamKejadian, type IdOrang, type KeadaanGharqa, type KejadianWafat } from '@waris/engine';
import { rapikanKeadaan, type Kasus } from '../kasus';
import { daftarAlmarhum, keadaanOrang, type KeadaanTampil } from '../keadaanDasar';
import { urutkanMenurutTahun, wakilBertahun } from '../silsilah';
import { t } from '../terjemah';
import { gabung, kapital, sebutan } from './sebutan';

export type Waktu = 'sebelum' | 'sesudah' | 'sesudahDibagi' | 'serentak' | 'tidakDiketahui';

/** Keadaan gharqa yang lebih rinci (dari Periksa) bagi isian sama dengan "tidak ada yang tahu". */
export const waktuBersama = (keadaan: KeadaanGharqa): 'serentak' | 'tidakDiketahui' => (keadaan === 'serentak' ? 'serentak' : 'tidakDiketahui');

export const labelBersama = (waktu: 'serentak' | 'tidakDiketahui'): string =>
  (waktu === 'serentak' ? t('hitung.isian.pilihan.bersamaan') : t('hitung.isian.pilihan.tidak_ada_yang_tahu'));

/** Kelompok yang memuat keduanya; undefined = urutannya berbeda. */
export function kelompokBersama(kasus: Kasus, a: IdOrang, b: IdOrang): { anggota: IdOrang[]; keadaan: KeadaanGharqa } | undefined {
  return [kasus.gharqa, ...kasus.urutanWafat].find(
    (satu): satu is Exclude<KejadianWafat, IdOrang> => typeof satu === 'object' && satu.anggota.includes(a) && satu.anggota.includes(b));
}

/** Keadaan `id` sebagaimana dibaca di kartu `milik`: sekelompok dengan `milik` = bersamaan, bukan "sesudah". */
export function keadaanDi(kasus: Kasus, milik: IdOrang, id: IdOrang): KeadaanTampil {
  if (kelompokBersama(kasus, milik, id)) return 'bersamaan';
  const keadaan = keadaanOrang(kasus, id);
  // Anggota kelompok almarhum pertama yang tidak sekelompok dengan `milik` wafat lebih dulu daripada `milik`.
  if (keadaan === 'bersamaan') return 'wafatSebelum';
  const urutan = daftarAlmarhum(kasus);
  return keadaan === 'wafatSesudah' && urutan.indexOf(id) < urutan.indexOf(milik) ? 'wafatSebelum' : keadaan;
}

/** Jawaban "kapan wafatnya" terhadap `milik`, almarhum pemilik kartu tempat `id` ditanyakan; null = belum dijawab atau tidak wafat. */
export function waktuTerpilih(kasus: Kasus, id: IdOrang, milik: IdOrang): Waktu | null {
  if (kasus.belumDiisi?.includes(id)) return null;
  const bersama = kelompokBersama(kasus, milik, id);
  if (bersama) return waktuBersama(bersama.keadaan);
  const keadaan = keadaanDi(kasus, milik, id);
  if (keadaan === 'wafatSesudahDibagi') return 'sesudahDibagi';
  return keadaan === 'wafatSebelum' ? 'sebelum' : keadaan === 'wafatSesudah' ? 'sesudah' : null;
}

/** Kenapa satu pilihan waktu wafat belum bisa dipakai; null = bisa. Satu kelompok dibagi dengan satu keadaan [R13-10]. */
export function alasanWaktu(kasus: Kasus, id: IdOrang, milik: IdOrang, waktu: Waktu): string | null {
  const lawanTahun = alasanWaktuDariTahun(kasus, id, milik, waktu);
  if (lawanTahun || (waktu !== 'serentak' && waktu !== 'tidakDiketahui')) return lawanTahun;
  const penghalang = kelompokPenghalang(kasus, milik, id, waktu);
  if (!penghalang) return null;
  const lain = penghalang.anggota.filter(satu => satu !== id && satu !== milik);
  return t('hitung.isian.waktu_harus_sama', { orang: gabung(lain.map(satu => sebutan(kasus, satu))), pilihan: labelBersama(waktuBersama(penghalang.keadaan)) });
}

/** Pilihan yang bertentangan dengan tahun yang sudah diisi. Yang belum di urutan wafat dinilai seolah ditaruh di akhirnya. */
function alasanWaktuDariTahun(kasus: Kasus, id: IdOrang, milik: IdOrang, waktu: Waktu): string | null {
  const urutan = orangDalamKejadian(kasus.urutanWafat);
  if (!urutan.includes(milik) || waktu === 'sesudahDibagi') return null;
  const tercatat = urutan.includes(id);
  const berurutan = tercatat ? kasus : kasus.gharqa?.anggota.includes(id) ? pisahkanKejadian(kasus, kasus.graf.idPewaris, id)
    : { ...aturStatus(kasus, [id], 'hidup'), urutanWafat: [...kasus.urutanWafat, id] };
  const lebihDulu = tercatat ? alasanTahun(berurutan, id, milik) : null;
  if (waktu === 'sebelum') return lebihDulu;
  const belakangan = alasanTahun(berurutan, milik, id);
  if (waktu === 'sesudah') return belakangan;
  return kelompokBersama(kasus, id, milik) ? null : lebihDulu ?? belakangan;
}

/** Kelompok berkeadaan lain yang anggota lainnya akan ikut berubah bila `a` atau `b` digabung dengan `keadaan`. */
function kelompokPenghalang(kasus: Kasus, a: IdOrang, b: IdOrang, keadaan: 'serentak' | 'tidakDiketahui') {
  return [kasus.gharqa, ...kasus.urutanWafat].find(
    (kelompok): kelompok is Exclude<KejadianWafat, IdOrang> => typeof kelompok === 'object'
      && kelompok.anggota.some(id => id === a || id === b) && kelompok.anggota.some(id => id !== a && id !== b)
      && waktuBersama(kelompok.keadaan) !== keadaan);
}

/** `b` wafat bersamaan `a` (atau urutannya tidak diketahui): kedua kejadiannya menjadi satu. */
export function gabungKejadian(kasus: Kasus, a: IdOrang, b: IdOrang, keadaan: 'serentak' | 'tidakDiketahui'): Kasus {
  const { idPewaris } = kasus.graf;
  const anggota = [...new Set([...sekejadian(kasus, a), ...sekejadian(kasus, b)])];
  // Menambah orang ke kelompok tidak boleh mengubah keadaan yang sudah dipilih untuk anggota lain.
  if (kelompokPenghalang(kasus, a, b, keadaan)) return kasus;
  return anggota.includes(idPewaris) || anggota.some(id => kasus.gharqa?.anggota.includes(id))
    ? gabungAlmarhumPertama(kasus, [...new Set([idPewaris, ...(kasus.gharqa?.anggota ?? []), ...anggota])], keadaan)
    : gabungDiRantai(kasus, anggota, keadaan);
}

const memuat = (kejadian: KejadianWafat, id: IdOrang) => orangDalamKejadian([kejadian]).includes(id);
const sekejadian = (kasus: Kasus, id: IdOrang): IdOrang[] => {
  const kejadian = kasus.urutanWafat.find(satu => memuat(satu, id));
  return kejadian ? orangDalamKejadian([kejadian]) : [id];
};

/** Anggota kelompok almarhum pertama tercatat wafat di graf; yang di urutan wafat tercatat hidup (bentuk Kasus). */
function gabungAlmarhumPertama(kasus: Kasus, anggota: IdOrang[], keadaan: KeadaanGharqa): Kasus {
  const lain = anggota.filter(id => id !== kasus.graf.idPewaris);
  // Harta yang belum diisi tidak diberi nilai: berbeda dari Rp 0.
  const tirkah = kasus.gharqa?.tirkah ?? {};
  const dasar = aturStatus(lepasTanda(kasus, anggota), lain, 'wafat');
  return rapikanKeadaan({ ...dasar, urutanWafat: dasar.urutanWafat.filter(satu => !anggota.some(id => memuat(satu, id))),
    gharqa: { anggota, keadaan, tirkah } });
}

function gabungDiRantai(kasus: Kasus, anggota: IdOrang[], keadaan: KeadaanGharqa): Kasus {
  const terkena = (satu: KejadianWafat) => anggota.some(id => memuat(satu, id));
  const awal = kasus.urutanWafat.findIndex(terkena);
  const urutanWafat = kasus.urutanWafat.filter(satu => !terkena(satu));
  urutanWafat.splice(awal < 0 ? urutanWafat.length : awal, 0, { anggota, keadaan });
  return rapikanKeadaan({ ...aturStatus(lepasTanda(kasus, anggota), anggota, 'hidup'), urutanWafat });
}

/** `pertama` wafat lebih dulu daripada `kedua`: keluar dari kelompok yang sama, atau bertukar tempat. */
export function pisahkanKejadian(kasus: Kasus, pertama: IdOrang, kedua: IdOrang): Kasus {
  // Yang sekelompok dengan almarhum pertama hanya bisa dikeluarkan darinya; almarhum pertama sendiri tidak pernah keluar.
  const kelompok = kasus.gharqa?.anggota ?? [kasus.graf.idPewaris];
  if (kelompok.includes(kedua)) {
    return kedua !== kasus.graf.idPewaris && kelompok.includes(pertama) ? keluarDariAlmarhumPertama(kasus, kedua) : kasus;
  }
  const urutan = [...kasus.urutanWafat];
  const dari = urutan.findIndex(satu => memuat(satu, pertama));
  const ke = urutan.findIndex(satu => memuat(satu, kedua));
  if (dari < 0 || ke < 0) return kasus;
  if (dari === ke) {
    const bersama = urutan[dari] as Exclude<KejadianWafat, IdOrang>;
    const sisa = bersama.anggota.filter(id => id !== kedua);
    urutan.splice(dari, 1, sisa.length > 1 ? { ...bersama, anggota: sisa } : sisa[0]!, kedua);
  } else if (dari > ke) {
    urutan.splice(ke, 0, ...urutan.splice(dari, 1));
  }
  return rapikanKeadaan({ ...kasus, urutanWafat: urutan });
}

/**
 * Kenapa `pertama` tidak bisa dipilih wafat lebih dulu daripada `kedua`: tahun yang sudah diisi mengembalikan urutannya
 * begitu disimpan. null = bisa.
 */
export function alasanTahun(kasus: Kasus, pertama: IdOrang, kedua: IdOrang): string | null {
  const dipilih = urutkanMenurutTahun(pisahkanKejadian(kasus, pertama, kedua));
  const urutan = daftarAlmarhum(dipilih);
  if (urutan.indexOf(pertama) < urutan.indexOf(kedua)) return null;
  const [dulu, kemudian] = [kedua, pertama].map(id => wakilBertahun(dipilih, dipilih.urutanWafat.find(satu => memuat(satu, id))!));
  if (!dulu || !kemudian) return null;
  const tahun = (id: IdOrang) => String(kasus.waktu![id]!.wafat!.tahun);
  return t('hitung.isian.urutan_dari_tahun', { dulu: kapital(sebutan(kasus, dulu)), tahun_dulu: tahun(dulu),
    kemudian: sebutan(kasus, kemudian), tahun_kemudian: tahun(kemudian) });
}

function keluarDariAlmarhumPertama(kasus: Kasus, id: IdOrang): Kasus {
  const gharqa = { ...kasus.gharqa!, anggota: kasus.gharqa!.anggota.filter(satu => satu !== id) };
  return rapikanKeadaan({ ...aturStatus(kasus, [id], 'hidup'), gharqa, urutanWafat: [id, ...kasus.urutanWafat] });
}

const aturStatus = (kasus: Kasus, ids: IdOrang[], statusHidup: 'hidup' | 'wafat'): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: { ...kasus.graf.orang, ...Object.fromEntries(ids.map(id => [id, { ...kasus.graf.orang[id]!, statusHidup }])) } } });

/** Waktu wafat mereka sudah terjawab, dan bukan lagi "sesudah harta dibagi". */
function lepasTanda(kasus: Kasus, ids: IdOrang[]): Kasus {
  const sisa = (daftar: IdOrang[] | undefined) => daftar?.filter(id => !ids.includes(id));
  return { ...kasus, ...(kasus.belumDiisi ? { belumDiisi: sisa(kasus.belumDiisi)! } : {}),
    ...(kasus.wafatSesudahDibagi ? { wafatSesudahDibagi: sisa(kasus.wafatSesudahDibagi)! } : {}) };
}
