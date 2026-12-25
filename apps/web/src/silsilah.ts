// Penurunan data engine dari isian waktu (spec kanvas silsilah 9.1). Menerima Kasus berisi `waktu` dan `peristiwa`;
// menyerahkan Kasus dengan `urutanWafat`, `dikandungSetelahWafat`, dan status pernikahan yang sudah diturunkan.
// Tahun hanya bahan banding di UI; yang dikirim ke engine tetap urutan dan status.

import { orangDalamKejadian, type IdOrang, type KejadianWafat } from '@waris/engine';
import type { Kasus, TanggalKira } from './kasus';

export function bandingTanggal(a?: TanggalKira, b?: TanggalKira): -1 | 0 | 1 | null {
  if (!a || !b) return null;
  const berurutan: Array<[number | undefined, number | undefined]> = [[a.tahun, b.tahun], [a.bulan, b.bulan], [a.hari, b.hari]];
  for (const [x, y] of berurutan) {
    if (x === undefined || y === undefined) return null;   // presisi tidak cukup untuk memutuskan
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

export function waktuRelatif(kasus: Kasus, id: IdOrang, relatifKe: IdOrang): 'sebelum' | 'sesudah' | null {
  const banding = bandingTanggal(kasus.waktu?.[id]?.wafat, kasus.waktu?.[relatifKe]?.wafat);
  return banding === -1 ? 'sebelum' : banding === 1 ? 'sesudah' : null;
}

/** Anggota yang tahunnya mewakili kejadian itu: yang pertama terisi. */
export const wakilBertahun = (kasus: Kasus, kejadian: KejadianWafat): IdOrang | undefined =>
  orangDalamKejadian([kejadian]).find(id => kasus.waktu?.[id]?.wafat !== undefined);

/** Kejadian bertahun (kelompok: tahun anggota pertama yang terisi) diurutkan di antara sesamanya; yang tanpa tahun tetap di posisinya (jawaban berpasangan tidak ditimpa). */
export function urutkanMenurutTahun(kasus: Kasus): Kasus {
  const tanggalWafat = (kejadian: KejadianWafat) => kasus.waktu?.[wakilBertahun(kasus, kejadian) ?? '']?.wafat;
  const posisiBertahun = kasus.urutanWafat.flatMap((kejadian, indeks) => (tanggalWafat(kejadian) ? [indeks] : []));
  const bertahun = posisiBertahun.map(indeks => kasus.urutanWafat[indeks]!);
  // Sisip stabil: hanya pindah bila pasti lebih awal; seri atau tak terbanding tetap di tempat.
  const terurut: KejadianWafat[] = [];
  for (const kejadian of bertahun) {
    let posisi = terurut.length;
    while (posisi > 0 && bandingTanggal(tanggalWafat(kejadian), tanggalWafat(terurut[posisi - 1]!)) === -1) posisi--;
    terurut.splice(posisi, 0, kejadian);
  }
  if (terurut.every((kejadian, indeks) => kejadian === bertahun[indeks])) return kasus;
  const urutanWafat = [...kasus.urutanWafat];
  posisiBertahun.forEach((posisi, urutan) => { urutanWafat[posisi] = terurut[urutan]!; });
  return { ...kasus, urutanWafat };
}

export function terapkanPeristiwa(kasus: Kasus): Kasus {
  if (!kasus.peristiwa?.length) return kasus;
  const almarhum = [kasus.graf.idPewaris, ...orangDalamKejadian(kasus.urutanWafat)];
  let dikandung = { ...(kasus.dikandungSetelahWafat ?? {}) };
  let pernikahan = kasus.graf.pernikahan;
  for (const peristiwa of kasus.peristiwa) {
    if (!almarhum.includes(peristiwa.sesudahWafat)) continue;
    // [R13-1] lahir (dikandung) sesudah X wafat → bukan ahli waris X.
    if (peristiwa.jenis === 'lahir') dikandung = { ...dikandung, [peristiwa.idOrang]: peristiwa.sesudahWafat };
    // ponytail: cerai dari linimasa = talak bain tanpa menanyakan iddah; iddah ditanyakan lewat keadaan "Sudah bercerai".
    if (peristiwa.jenis === 'cerai') {
      const pasanganIni = (nikah: { idSuami: IdOrang; idIstri: IdOrang }) =>
        (nikah.idSuami === peristiwa.idOrang && nikah.idIstri === peristiwa.idPasangan)
        || (nikah.idIstri === peristiwa.idOrang && nikah.idSuami === peristiwa.idPasangan);
      pernikahan = pernikahan.map(nikah => (pasanganIni(nikah) ? { ...nikah, status: 'talakBain' as const } : nikah));
    }
  }
  return { ...kasus, dikandungSetelahWafat: dikandung, graf: { ...kasus.graf, pernikahan } };
}

export const turunkanDariWaktu = (kasus: Kasus): Kasus => terapkanPeristiwa(urutkanMenurutTahun(kasus));

/** Tulis atau hapus tahun wafat satu orang; entri `waktu` yang kosong ikut dibuang supaya Kasus tidak menyimpan sisa. */
export function aturTahunWafat(kasus: Kasus, id: IdOrang, tahun: TanggalKira | undefined): Kasus {
  const { [id]: lama, ...lainnya } = kasus.waktu ?? {};
  const { wafat: _dihapus, ...tanpaWafat } = lama ?? {};
  const baru = tahun ? { ...tanpaWafat, wafat: tahun } : tanpaWafat;
  const waktu = Object.keys(baru).length ? { ...lainnya, [id]: baru } : lainnya;
  const { waktu: _waktuLama, ...inti } = kasus;
  return Object.keys(waktu).length ? { ...inti, waktu } : inti;
}
