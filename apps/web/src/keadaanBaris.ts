// Keadaan satu orang (hidup, wafat, belum tahu, hilang, cerai, khuntsa). Menerima Kasus + orang; menyerahkan Kasus dengan
// keadaan diterapkan lewat terapkanKeadaan (aturan fikih tidak diulang di sini). `belumDiisi` hanya penanda UI: orang masuk
// saat ditambah dan keluar saat keadaan beserta lanjutannya lengkap. Graf selalu sah bagi engine, jadi keadaan sementara
// (misalnya wafat sebelum "sebelum atau sesudah" dijawab) tetap bisa dihitung.

import { orangDalamKejadian, type IdOrang } from '@waris/engine';
import type { Kasus, TanggalKira } from './kasus';
import { alasanTidakDidukung, daftarAlmarhum, keadaanOrang, nikahkan, terapkanKeadaan, type JawabanKeadaan } from './keadaanOrang';
import { aturTahunWafat, waktuRelatif } from './silsilah';

export type PilihanKeadaan = 'hidup' | 'wafat' | 'belumTahu' | 'hilang' | 'bercerai' | 'khuntsa';
export type JawabanLanjutan =
  | { jenis: 'wafat'; tahun?: TanggalKira | null; waktu?: 'sebelum' | 'sesudah' }
  | { jenis: 'putusan'; ada: boolean }
  | { jenis: 'iddah'; selesai: boolean }
  | { jenis: 'baligh'; sudah: boolean };

/** null = belum dipilih. Keadaan sementara (menunggu lanjutan) sudah terbaca dari graf. */
export function keadaanTerpilih(kasus: Kasus, id: IdOrang): PilihanKeadaan | null {
  if (!kasus.graf.orang[id]) return null;
  switch (keadaanOrang(kasus, id)) {
    case 'wafatSebelum': case 'wafatSesudah': case 'wafatSesudahDibagi': case 'bersamaan': return 'wafat';
    case 'hilang': return 'hilang';
    case 'khuntsa': return 'khuntsa';
    case 'belumTahu': return 'belumTahu';
    case 'dalamKandungan': return null;   // janin dikelola alur kandungan, bukan baris ini
    case 'hidup':
      if (nikahBerakhir(kasus, id)) return 'bercerai';
      return daftarBelumDiisi(kasus).includes(id) ? null : 'hidup';
  }
}

export function pilihKeadaan(kasus: Kasus, id: IdOrang, pilihan: PilihanKeadaan, milik: IdOrang): Kasus {
  if (keadaanTerpilih(kasus, id) === pilihan) return kasus;
  const dasar = aturTahunWafat(pulihkanNikah(terapkanKeadaan(kasus, id, { jenis: 'hidup' }), id, milik), id, undefined);
  switch (pilihan) {
    case 'hidup': return tandaiBelumDiisi(dasar, id, false);
    case 'belumTahu': return tandaiBelumDiisi(terapkanKeadaan(dasar, id, { jenis: 'belumTahu' }), id, false);
    case 'wafat': return tandaiBelumDiisi(terapkanKeadaan(dasar, id, { jenis: 'wafatSebelum' }), id, true);     // sementara sampai sebelum/sesudah diketahui
    case 'hilang': return tandaiBelumDiisi(terapkanKeadaan(dasar, id, { jenis: 'hilang' }), id, true);          // menunggu putusan [R13-6]
    // [R13-9] [SYF]: baligh atau belum tidak mengubah hasil, jadi baris langsung lengkap; pertanyaan baligh hanya keterangan untuk [HNB].
    case 'khuntsa': return tandaiBelumDiisi(terapkanKeadaan(dasar, id, { jenis: 'khuntsa', keadaan: 'diharapkanJelas' }), id, false);
    case 'bercerai': return tandaiBelumDiisi(ubahStatusNikah(dasar, id, milik, 'talakRajiIddah'), id, true);
  }
}

export function jawabLanjutan(kasus: Kasus, id: IdOrang, milik: IdOrang, jawaban: JawabanLanjutan): Kasus {
  switch (jawaban.jenis) {
    case 'wafat': {
      const denganTahun = jawaban.tahun === undefined ? kasus : aturTahunWafat(kasus, id, jawaban.tahun ?? undefined);
      // Dua tahun yang bisa dibandingkan menentukan sebelum/sesudah; selain itu pengguna yang memilih, tidak ditebak.
      const relatif = waktuRelatif(denganTahun, id, milik) ?? jawaban.waktu ?? null;
      if (!relatif) return denganTahun;
      // Dipanggil juga saat baris sudah lengkap (tahun diubah belakangan), jadi keadaan "dibagi" yang sudah dipilih tidak ditimpa.
      if (relatif === 'sesudah' && keadaanOrang(denganTahun, id) === 'wafatSesudahDibagi') return denganTahun;
      if (relatif === 'sebelum') return tandaiBelumDiisi(terapkanKeadaan(denganTahun, id, { jenis: 'wafatSebelum' }), id, false);
      const sesudah: JawabanKeadaan = { jenis: 'wafatSesudah', hartaSudahDibagi: false };
      // Kasus yang belum didukung engine (gharqa lain) dibiarkan tertunda; barisnya menampilkan alasan lewat alasanWafatSesudahDitolak.
      if (alasanTidakDidukung(denganTahun, id, sesudah)) return denganTahun;
      return nikahkanAyahDenganIbu(tandaiBelumDiisi(terapkanKeadaan(denganTahun, id, sesudah), id, false), id);
    }
    // [R13-18] butir 3: sudah ada putusan = diperlakukan seperti wafat, kapan wafatnya masih ditanya.
    case 'putusan': return jawaban.ada ? terapkanKeadaan(kasus, id, { jenis: 'wafatSebelum' }) : tandaiBelumDiisi(kasus, id, false);
    case 'iddah': return tandaiBelumDiisi(ubahStatusNikah(kasus, id, milik, jawaban.selesai ? 'talakBain' : 'talakRajiIddah'), id, false);
    case 'baligh': return tandaiBelumDiisi(
      terapkanKeadaan(kasus, id, { jenis: 'khuntsa', keadaan: jawaban.sudah ? 'tidakDiharapkanJelas' : 'diharapkanJelas' }), id, false);
  }
}

/** [LAB-058] Ibu pewaris wafat sesudah sementara Ayah masih hidup: Ayah dicatat sebagai suaminya dan "Ibu masih punya suami" dianggap sudah dijawab. */
function nikahkanAyahDenganIbu(kasus: Kasus, idIbu: IdOrang): Kasus {
  const idAyah = ayahHidupBagiIbu(kasus, idIbu);
  if (!idAyah || kasus.graf.pernikahan.some(nikah => nikah.idIstri === idIbu)) return kasus;   // sudah ada suami tercatat: pengguna yang menentukan
  const menikah = nikahkan(kasus, idAyah, idIbu);
  return { ...menikah, jawaban: { ...menikah.jawaban, [`pasangan:${idIbu}`]: 'ya' } };
}

const daftarBelumDiisi = (kasus: Kasus): IdOrang[] => kasus.belumDiisi ?? [];

export function tandaiBelumDiisi(kasus: Kasus, id: IdOrang, belumDiisi: boolean): Kasus {
  const lain = daftarBelumDiisi(kasus).filter(orang => orang !== id);
  const { belumDiisi: _lama, ...inti } = kasus;
  const daftar = belumDiisi ? [...lain, id] : lain;
  return daftar.length ? { ...inti, belumDiisi: daftar } : inti;
}

const melibatkan = (id: IdOrang) => (nikah: { idSuami: IdOrang; idIstri: IdOrang }) => nikah.idSuami === id || nikah.idIstri === id;
/** Pernikahan `id` dengan `milik`, atau dengan almarhum mana pun bila `milik` tak diketahui; pernikahan dengan orang lain tidak dihitung. */
const nikahDenganAlmarhum = (kasus: Kasus, id: IdOrang, milik?: IdOrang) => {
  const almarhum = milik ? [milik] : daftarAlmarhum(kasus);
  return (nikah: { idSuami: IdOrang; idIstri: IdOrang }) => melibatkan(id)(nikah) && almarhum.some(satu => melibatkan(satu)(nikah));
};
const nikahBerakhir = (kasus: Kasus, id: IdOrang, milik?: IdOrang) =>
  kasus.graf.pernikahan.some(nikah => nikahDenganAlmarhum(kasus, id, milik)(nikah) && nikah.status !== 'utuh');

function pulihkanNikah(kasus: Kasus, id: IdOrang, milik: IdOrang): Kasus {
  if (!nikahBerakhir(kasus, id, milik)) return kasus;
  const pernikahan = kasus.graf.pernikahan.map(nikah => (nikahDenganAlmarhum(kasus, id, milik)(nikah) ? { ...nikah, status: 'utuh' as const } : nikah));
  return { ...kasus, graf: { ...kasus.graf, pernikahan } };
}

/** Status pernikahan `id` dengan `milik`. Tanpa pernikahan dengan `milik`: tidak berubah (pernikahan lain bukan urusan baris ini). */
function ubahStatusNikah(kasus: Kasus, id: IdOrang, milik: IdOrang, status: 'talakRajiIddah' | 'talakBain'): Kasus {
  const { pernikahan } = kasus.graf;
  const sasaran = pernikahan.findIndex(nikahDenganAlmarhum(kasus, id, milik));
  if (sasaran < 0) return kasus;
  return { ...kasus, graf: { ...kasus.graf, pernikahan: pernikahan.map((nikah, indeks) => (indeks === sasaran ? { ...nikah, status } : nikah)) } };
}

/** Ayah pewaris bila `idIbu` ibu pewaris dan Ayah masih hidup (bukan bagian urutan wafat); selain itu undefined. */
function ayahHidupBagiIbu(kasus: Kasus, idIbu: IdOrang): IdOrang | undefined {
  const pewaris = kasus.graf.orang[kasus.graf.idPewaris];
  const idAyah = pewaris?.idAyah;
  const masihHidup = !!idAyah && kasus.graf.orang[idAyah]?.statusHidup === 'hidup' && !orangDalamKejadian(kasus.urutanWafat).includes(idAyah);
  return masihHidup && pewaris.idIbu === idIbu ? idAyah : undefined;
}
