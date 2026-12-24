// Kapan seseorang wafat terhadap seorang almarhum, dan kelompok yang wafat bersamaan. Menerima Kasus; menyerahkan
// jawaban waktunya, alasan pilihan yang tidak bisa dipakai, atau Kasus baru dengan kelompok digabung atau dipisah.

import { orangDalamKejadian, type IdOrang, type InputTirkah, type KeadaanGharqa, type KejadianWafat } from '@waris/engine';
import { rapikanKeadaan, type Kasus } from '../kasus';
import { daftarAlmarhum, keadaanOrang, type KeadaanTampil } from '../keadaanDasar';
import { t } from '../terjemah';
import { gabung, sebutan } from './sebutan';

export type Waktu = 'sebelum' | 'sesudah' | 'serentak' | 'tidakDiketahui';

const TIRKAH_KOSONG: InputTirkah = { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n };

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
export const keadaanDi = (kasus: Kasus, milik: IdOrang, id: IdOrang): KeadaanTampil =>
  (kelompokBersama(kasus, milik, id) ? 'bersamaan' : keadaanOrang(kasus, id));

/** Jawaban "kapan wafatnya" terhadap almarhum pemilik kartu tempat `id` dicatat; null = belum dijawab atau tidak wafat. */
export function waktuTerpilih(kasus: Kasus, id: IdOrang): Waktu | null {
  if (kasus.belumDiisi?.includes(id)) return null;
  const milik = kasus.jawaban?.[`tempat:${id}`]?.split(':')[1] ?? kasus.graf.idPewaris;
  // Pertanyaan anak susulan milik orang yang bukan almarhum: pembandingnya almarhum kartu, jadi kelompok mana pun yang memuat `id` berlaku.
  const bersama = daftarAlmarhum(kasus).includes(milik)
    ? kelompokBersama(kasus, milik, id) ?? (kasus.gharqa?.anggota.includes(id) ? kasus.gharqa : undefined)
    : kelompokBersama(kasus, id, id);
  if (bersama) return waktuBersama(bersama.keadaan);
  const keadaan = keadaanOrang(kasus, id);
  return keadaan === 'wafatSebelum' ? 'sebelum' : keadaan === 'wafatSesudah' ? 'sesudah' : null;
}

/** Kenapa satu pilihan waktu wafat belum bisa dipakai; null = bisa. Satu kelompok dibagi dengan satu keadaan [R13-10]. */
export function alasanWaktu(kasus: Kasus, id: IdOrang, milik: IdOrang, waktu: Waktu): string | null {
  if (waktu === 'sebelum' || waktu === 'sesudah') return null;
  const penghalang = kelompokPenghalang(kasus, milik, id, waktu);
  if (!penghalang) return null;
  const lain = penghalang.anggota.filter(satu => satu !== id && satu !== milik);
  return t('hitung.isian.waktu_harus_sama', { orang: gabung(lain.map(satu => sebutan(kasus, satu))), pilihan: labelBersama(waktuBersama(penghalang.keadaan)) });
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
  const tirkah = Object.fromEntries(lain.map(id => [id, kasus.gharqa?.tirkah[id] ?? TIRKAH_KOSONG]));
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
