// Siapa kerabat siapa menurut isian, dan apa yang ikut terhapus bersama seseorang. Menerima Kasus; menyerahkan daftar id,
// atau Kasus baru. Aturan fikih tidak ada di sini.

import { orangDalamKejadian, type IdOrang, type KunciAhliWaris } from '@waris/engine';
import { daftarInduk } from '../checklist';
import { rapikanKeadaan, saringUrutanWafat, type Kasus } from '../kasus';
import { daftarPemilikHarta, keadaanOrang, pasanganDari, sekali } from '../keadaanDasar';
import { hapusOrangDariKasus } from './hapus';

export { anakDari, pasanganDari, sekali } from '../keadaanDasar';

/** Janin bukan orang di daftar: ia dikelola pertanyaan hamil ibunya. */
const orangPerKunci = sekali((kasus: Kasus, milikDanKunci) => {
  const [milik, kunci] = milikDanKunci.split('|') as [IdOrang, KunciAhliWaris];
  return daftarInduk(kasus.graf, milik, kunci).filter(id => !kasus.graf.orang[id]!.penghubung && kasus.graf.orang[id]!.statusHidup !== 'dalamKandungan');
});
export const orangDenganKunci = (kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris): readonly IdOrang[] => orangPerKunci(kasus, `${milik}|${kunci}`);

/** Ayah, ibu, kakek, atau nenek dibaca dari nasabnya: peran engine yang sama bisa dipegang buyut yang sudah tercatat. */
const NASAB_TETAP: Partial<Record<KunciAhliWaris, Array<'idAyah' | 'idIbu'>>> = {
  AYAH: ['idAyah'], IBU: ['idIbu'], KAKEK: ['idAyah', 'idAyah'], NENEK_DARI_AYAH: ['idAyah', 'idIbu'], NENEK_DARI_IBU: ['idIbu', 'idIbu'],
};
export function orangTetap({ graf }: Kasus, milik: IdOrang, kunci: KunciAhliWaris): IdOrang | undefined {
  const id = NASAB_TETAP[kunci]!.reduce<IdOrang | undefined>((anak, sisi) => anak && graf.orang[anak]![sisi], milik);
  return id && !graf.orang[id]!.penghubung ? id : undefined;
}

/** Pasangan yang pernikahannya masih ada sampai `mayit` wafat; yang wafat lebih dulu tidak. */
export function pasanganBerlaku(kasus: Kasus, mayit: IdOrang): IdOrang[] {
  const { kejadian, giliran } = kejadianWafat(kasus, mayit);
  const sebelumnya = new Set(kejadian.slice(0, Math.max(giliran, 0)).flat());
  return pasanganDari(kasus, mayit).filter(id => !sebelumnya.has(id) && (keadaanOrang(kasus, id) !== 'wafatSebelum' || kasus.belumDiisi?.includes(id)));
}

/** Para almarhum sampai `mayit`, termasuk dirinya dan yang wafat bersamaan dengannya [R13-10]. */
export function sudahWafatSaat(kasus: Kasus, mayit: IdOrang): Set<IdOrang> {
  const { kejadian, giliran } = kejadianWafat(kasus, mayit);
  return new Set(kejadian.slice(0, giliran + 1).flat());
}

/** Tiap kejadian = yang wafat pada saat yang sama; kejadian pertama memuat almarhum pertama. */
function kejadianWafat(kasus: Kasus, mayit: IdOrang): { kejadian: IdOrang[][]; giliran: number } {
  const kejadian = [kasus.gharqa?.anggota ?? [kasus.graf.idPewaris], ...kasus.urutanWafat.map(satu => orangDalamKejadian([satu]))];
  return { kejadian, giliran: kejadian.findIndex(anggota => anggota.includes(mayit)) };
}

export const orangNyata = ({ graf }: Kasus): IdOrang[] =>
  Object.values(graf.orang).filter(o => !o.penghubung && o.statusHidup !== 'dalamKandungan' && o.id !== graf.idPewaris).map(o => o.id);

/** Pasangan yang wafat lebih dulu di urutan almarhum sudah ditanyakan anaknya di kartu `ortu` sendiri. */
export function ditanyaDiKartuSendiri(kasus: Kasus, ortu: IdOrang, ortuLain: IdOrang): boolean {
  const urutan = daftarPemilikHarta(kasus);
  return urutan.includes(ortu) && urutan.includes(ortuLain) && urutan.indexOf(ortuLain) < urutan.indexOf(ortu);
}

/**
 * Apakah `ortu` mungkin orang tua `anak` yang belum disebut. Saudara sebapak atau seibu dicatat dengan penghubung: orangnya
 * belum disebut, tetapi pasti bukan orang tua saudara tempat ia dicatat. Saudara yang orang tuanya baru dipilih lewat
 * pertanyaan tidak membawa kepastian itu.
 */
export function mungkinOrangTuanya({ graf: { orang }, jawaban }: Kasus, anak: IdOrang, slot: 'idAyah' | 'idIbu', ortu: IdOrang): boolean {
  const tercatat = orang[anak]![slot];
  if (!tercatat) return true;
  if (!orang[tercatat]!.penghubung) return false;
  const [slotLain, siapa] = slot === 'idAyah' ? ['idIbu', 'ayah'] as const : ['idAyah', 'ibu'] as const;
  return !Object.values(orang).some(saudara => saudara[slot] === ortu && saudara[slotLain] === orang[anak]![slotLain]
    && !jawaban?.[`${siapa}:${saudara.id}`] && !jawaban?.[`anakSiapa:${ortu}:${saudara.id}`]);
}

/** `idIbu` diisi: hanya janin ibu itu yang dikeluarkan. */
export const tanpaJanin = (kasus: Kasus, idIbu?: IdOrang): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: Object.fromEntries(Object.entries(kasus.graf.orang).filter(([, o]) => o.statusHidup !== 'dalamKandungan' || (idIbu !== undefined && o.idIbu !== idIbu))) } });

/** Di `jawaban`: janin dari perempuan yang tidak tercatat. Ibunya penghubung, sama seperti istri yang dihapus, jadi perlu tanda sendiri. */
export const tandaJaninLain = (idJanin: IdOrang): string => `janinLain:${idJanin}`;
export const janinLainDari = ({ graf: { orang }, jawaban }: Kasus, idAyah: IdOrang) =>
  Object.values(orang).find(satu => satu.statusHidup === 'dalamKandungan' && satu.idAyah === idAyah && jawaban?.[tandaJaninLain(satu.id)] === 'ya');

/** Ibu janin yang tidak tercatat: hanya dikenal lewat ayah janinnya, dan tidak ada lagi yang perlu diisi tentang dia. */
export const ibuJaninTakTercatat = ({ graf: { orang }, jawaban }: Kasus, id: IdOrang): boolean =>
  Object.values(orang).some(janin => janin.idIbu === id && jawaban?.[tandaJaninLain(janin.id)] === 'ya');

/** Satu pertanyaan kehamilan per kartu. Kuncinya `hamilLain` karena kasus yang sudah tersimpan memakainya; dulu hanya untuk perempuan yang tidak tercatat. */
const AWALAN_KEHAMILAN = 'hamilLain:';
export const idKehamilan = (milik: IdOrang): string => `${AWALAN_KEHAMILAN}${milik}`;
export const tentangKehamilan = (idTanya: string): boolean => idTanya.startsWith(AWALAN_KEHAMILAN);
/** Di `jawaban`: 'ya' atau 'tidak' untuk perempuan tercatat di kartu `milik`. Tidak ada = belum pernah ditawarkan di sana. */
export const tandaHamil = (milik: IdOrang, idIbu: IdOrang): string => `hamil:${milik}:${idIbu}`;

/** Di `jawaban`: istri ini baru tercatat sesudah "istri lain" suaminya dicentang ('tanya'), dan apakah mereka dua orang ('lain'). */
export const tandaKehamilanSama = (milik: IdOrang, idIbu: IdOrang): string => `kehamilanSama:${milik}:${idIbu}`;

/** Di `jawaban`: 'ya' = `idAyah` dicentang di kartu `milik`, 'tidak' = ditawarkan tetapi tidak dicentang. Disimpan per kartu, karena janinnya satu tetapi bisa disebut di beberapa kartu. */
export const tandaDisebut = (milik: IdOrang, idAyah: IdOrang): string => `janinDari:${milik}:${idAyah}`;
/** Di `jawaban`: kartu `milik` mencatat tiap laki-laki yang ditawarkannya. Kasus yang lebih lama tidak punya catatan itu, dan tidak boleh ditagih ulang karenanya. */
export const tandaCalonAyahDicatat = (milik: IdOrang): string => `calonAyahDicatat:${milik}`;
export const kartuPenyebut = (kasus: Kasus, idAyah: IdOrang): IdOrang[] => daftarPemilikHarta(kasus)
  .filter(milik => kasus.jawaban?.[idKehamilan(milik)] === 'ada' && kasus.jawaban[tandaDisebut(milik, idAyah)] === 'ya');

/** Ikut terhapus: keturunannya (bukan anak dari pasangan yang dihapus) dan orang yang dicatat di kartunya sendiri. Janin ikut, tapi tidak disebut. */
export function cabangLengkap(kasus: Kasus, idTanya: string, awal: IdOrang): IdOrang[] {
  const ikut = new Set([awal]);
  if (leluhurKeluarga(kasus).has(awal)) return [];
  for (const id of ikut) {
    for (const o of Object.values(kasus.graf.orang)) {
      if (o.id === kasus.graf.idPewaris) continue;
      const keturunan = !(id === awal && idTanya.startsWith('pasangan:')) && (o.idAyah === id || o.idIbu === id);
      const dicatatDiKartunya = kasus.jawaban?.[`tempat:${o.id}`]?.split(':')[1] === id;
      if (keturunan || dicatatDiKartunya) ikut.add(o.id);
    }
  }
  return [...ikut].slice(1);
}

/** Leluhur pewaris dan pasangannya: keturunan mereka keluarga sendiri, bukan cabang yang ikut terhapus. */
function leluhurKeluarga({ graf }: Kasus): Set<IdOrang> {
  const awal = [graf.idPewaris, ...graf.pernikahan.flatMap(n => (n.idSuami === graf.idPewaris ? [n.idIstri] : n.idIstri === graf.idPewaris ? [n.idSuami] : []))];
  const hasil = new Set(awal);
  for (const id of hasil) for (const induk of [graf.orang[id]?.idAyah, graf.orang[id]?.idIbu]) if (induk) hasil.add(induk);
  awal.forEach(id => hasil.delete(id));
  return hasil;
}

// Leluhur cukup dihapus barisnya: tautan anak-anaknya harus tetap, ia menjadi penghubung.
export const tanpaOrang = (kasus: Kasus, idTanya: string, id: IdOrang): Kasus =>
  hapusOrangDariKasus(leluhurKeluarga(kasus).has(id) ? kasus : buang(kasus, cabangLengkap(kasus, idTanya, id), id), id);

/**
 * Kasus tanpa `ids` beserta cabangnya, hanya untuk dinilai engine. Penghubung yang tertinggal tidak memengaruhi hitungan,
 * jadi tidak perlu dirapikan seperti penghapusan sungguhan (yang jauh lebih mahal).
 */
export const singkirkan = (kasus: Kasus, idTanya: string, ids: IdOrang[]): Kasus =>
  (ids.length ? buang(kasus, ids.flatMap(id => [id, ...cabangLengkap(kasus, idTanya, id)]), ids[0]!) : kasus);

/** Buang `ids` dan putuskan tautan orang tua ke mereka serta ke `dilepas`, yang penghapusannya diurus pemanggil. */
function buang(kasus: Kasus, ids: IdOrang[], dilepas: IdOrang): Kasus {
  const hilang = new Set(ids);
  const lepas = new Set([...ids, dilepas]);
  const orang = Object.fromEntries(Object.entries(kasus.graf.orang).filter(([id]) => !hilang.has(id)).map(([id, o]) => {
    const { idAyah, idIbu, ...sisa } = o;
    return [id, { ...sisa, ...(idAyah && !lepas.has(idAyah) ? { idAyah } : {}), ...(idIbu && !lepas.has(idIbu) ? { idIbu } : {}) }];
  }));
  return rapikanKeadaan({ ...kasus, urutanWafat: saringUrutanWafat(kasus.urutanWafat, id => !hilang.has(id)),
    graf: { ...kasus.graf, orang, pernikahan: kasus.graf.pernikahan.filter(n => !hilang.has(n.idSuami) && !hilang.has(n.idIstri)) } });
}
