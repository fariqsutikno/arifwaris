// Penanda "meninggal" di kotak pohon (C5-3): keterangan kecil di bawah sebutan, bukan coretan nama.
// Satu sumber untuk semua pohon: waktu meninggal menurut kasus, dan kalimat keterangannya.

import { orangDalamKejadian, type IdOrang } from '@waris/engine';
import type { Kasus } from './kasus';
import { daftarAlmarhum } from './keadaanOrang';
import { t } from './terjemah';

export type WaktuMeninggal = 'lebihDulu' | 'sesudah' | 'bersamaan' | 'urutanLupa' | 'belumDijawab';

/** Tahun bila diketahui; selain itu urutannya terhadap almarhum pemilik harta. */
export function keteranganMeninggal(waktu: WaktuMeninggal, tahun?: number): string {
  if (tahun) return t('hitung.pohon.meninggal_tahun', { tahun: String(tahun) });
  if (waktu === 'belumDijawab') return t('hitung.pohon.meninggal_belum_dijawab');
  if (waktu === 'sesudah') return t('hitung.pohon.meninggal_sesudah');
  if (waktu === 'bersamaan') return t('hitung.pohon.meninggal_bersamaan');
  return waktu === 'urutanLupa' ? t('hitung.pohon.meninggal_urutan_lupa') : t('hitung.pohon.meninggal_lebih_dulu');
}

/** Null = bukan almarhum (atau pemilik harta sendiri, yang sudah disebut "Almarhum"). */
export function waktuMeninggal(kasus: Kasus, id: IdOrang): WaktuMeninggal | null {
  if (id === kasus.graf.idPewaris) return null;
  if (kasus.gharqa?.anggota.includes(id)) return kasus.gharqa.keadaan === 'serentak' ? 'bersamaan' : 'urutanLupa';
  if (orangDalamKejadian(kasus.urutanWafat).includes(id) || kasus.wafatSesudahDibagi?.includes(id)) return 'sesudah';
  if (belumDitanya(kasus, id)) return null;
  const orang = kasus.graf.orang[id];
  // Pertanyaan "sebelum atau sesudah" masih menunggu; graf memakai "sebelum" hanya untuk sementara.
  if (orang?.statusHidup === 'wafat' && kasus.belumDiisi?.includes(id)) return 'belumDijawab';
  return orang?.penghubung || orang?.statusHidup === 'wafat' ? 'lebihDulu' : null;
}

/** Penghubung di posisi orang tua atau kakek-nenek yang belum dijawab belum diketahui, bukan wafat. */
function belumDitanya(kasus: Kasus, id: IdOrang): boolean {
  const { graf, kelompokDijawab } = kasus;
  const orangTua = (ids: Array<IdOrang | undefined>) => ids.flatMap(satu => [graf.orang[satu ?? '']?.idAyah, graf.orang[satu ?? '']?.idIbu]);
  return !!kelompokDijawab && !!graf.orang[id]?.penghubung && daftarAlmarhum(kasus).some(milik =>
    (orangTua([milik]).includes(id) && !kelompokDijawab[milik]?.includes('orangTua'))
    || (orangTua(orangTua([milik])).includes(id) && !kelompokDijawab[milik]?.includes('kakekNenek')));
}

export const tahunWafat = (kasus: Kasus, id: IdOrang): number | undefined => kasus.waktu?.[id]?.wafat?.tahun;
