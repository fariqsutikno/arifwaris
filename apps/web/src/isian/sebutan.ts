// Satu sebutan per orang untuk kartu, pohon, dan hasil. Menerima Kasus + orang; menyerahkan nama isian, atau sebutan
// hubungannya ke almarhum yang cukup untuk membedakannya dari orang lain ("Istri ke-2", "Anak laki-laki dari Istri ke-1").

import { orangDalamKejadian, type IdOrang, type Orang } from '@waris/engine';
import { adaHubungan, disebutLewatOrangTua, labelOrangChecklist, ubahNama } from '../checklist';
import { ibuJaninTakTercatat } from './kerabat';
import type { Kasus } from '../kasus';
import { anakDari, babakAsal, daftarAlmarhum, keadaanOrang, pasanganDari, sekali, type KeadaanTampil } from '../keadaanDasar';
import { sebutanKe } from '../format';
import { t } from '../terjemah';

/** Di tengah kalimat: almarhum tanpa nama ditulis kecil; sebagai judul pakai `kapital`. */
export function sebutan(kasus: Kasus, id: IdOrang): string {
  const { orang, idPewaris } = kasus.graf;
  const { nama, idAyah, idIbu } = orang[id]!;
  const dasar = sebutanUnik(kasus, id);
  if (nama?.trim()) return dasar;
  if (id === idPewaris) return dasar.toLowerCase();
  // Anak dari ayah beristri lebih dari satu: ibunya disebut kalau sudah diketahui.
  const ibuPerluDisebut = idAyah === idPewaris && idIbu && !orang[idIbu]!.penghubung && pasanganDari(kasus, idPewaris).length > 1;
  if (!ibuPerluDisebut) return dasar;
  // [R13-1] satu catatan janin per ibu, jadi ibunya sudah cukup membedakan; tanpa "ke-N".
  return sebutanDari(orang[id]!.statusHidup === 'dalamKandungan' ? t('hitung.nama.janin') : dasar, sebutan(kasus, idIbu));
}

/** Nama tidak wajib; hanya diminta bila sebutannya bernomor (ada yang sejenis) atau orangnya akan punya kartu sendiri. */
export const perluNama = (kasus: Kasus, id: IdOrang): boolean =>
  !kasus.graf.orang[id]!.nama?.trim() && (/ ke-\d+/.test(sebutan(kasus, id)) || orangDalamKejadian(kasus.urutanWafat).includes(id));

export const kapital = (teks: string) => teks.charAt(0).toUpperCase() + teks.slice(1);
export const gabung = (daftar: string[]) => (daftar.length < 2 ? daftar.join('') : `${daftar.slice(0, -1).join(', ')}${t('umum.dan')}${daftar.at(-1)}`);

const sebutanDari = (siapa: string, orang: string) => t('hitung.isian.sebutan_dari', { sebutan: siapa, orang });

/** "Anak laki-laki dari Istri ke-1" → judul "Anak laki-laki", keterangan "dari Istri ke-1". */
export const pecahSebutan = (teks: string): [judul: string, keterangan: string] => {
  const pemisah = sebutanDari('', '');
  const batas = teks.indexOf(pemisah);
  return batas < 0 ? [teks, ''] : [teks.slice(0, batas), teks.slice(batas + 1)];
};

/** `?` = khuntsa. */
export type Lambang = 'L' | 'P' | '?';
export interface Tampilan { judul: string; asal: string; keadaan: string; jenis: string; kelamin: Lambang }
/** `jenisKelamin` janin hanya pengisi graf; kelaminnya belum diketahui [R13-3]. */
export const lambangDari = ({ jenisKelamin, khuntsa, statusHidup }: Orang): Lambang => (khuntsa || statusHidup === 'dalamKandungan' ? '?' : jenisKelamin);
export const namaKelamin = (kelamin: Lambang): string => (kelamin === '?' ? t('hitung.penutup.status_khuntsa')
  : kelamin === 'L' ? t('hitung.isian.laki_laki') : t('hitung.isian.perempuan'));
export const kelasLambang = (kelamin: Lambang): string => `lambang ${kelamin === '?' ? 'belum' : kelamin}`;

/** Nama sebagai judul; hubungan sebagai `asal`, keadaan terpisah. `peran` = hubungan tanpa nama. */
export function tampilkan(kasus: Kasus, id: IdOrang, peran = sebutPeran(kasus, id)): Tampilan {
  const { nama } = kasus.graf.orang[id]!;
  const [judul, asal] = pecahSebutan(peran);
  const jenis = kasus.belumDiisi?.includes(id) ? 'belumDiisi' as const : keadaanOrang(kasus, id);
  return { judul: nama?.trim() ? nama : judul, asal: nama?.trim() ? (peran === nama ? '' : peran) : asal, jenis, keadaan: KEADAAN_RINGKAS[jenis], kelamin: lambangDari(kasus.graf.orang[id]!) };
}
/** Hubungannya saja, walau ia bernama. "Nama" ibu janin yang tidak tercatat memang hubungannya. */
export const sebutPeran = (kasus: Kasus, id: IdOrang) =>
  kapital(sebutan(kasus.graf.orang[id]!.nama && !ibuJaninTakTercatat(kasus, id) ? { ...kasus, graf: ubahNama(kasus.graf, id, '') } : kasus, id));

const MASIH_HIDUP = t('hitung.penutup.status_hidup');
/** Lengkap menurut tipe supaya keadaan baru tidak diam-diam tampil "masih hidup". */
export const KEADAAN_RINGKAS: Record<KeadaanTampil | 'belumDiisi', string> = {
  hidup: MASIH_HIDUP, khuntsa: MASIH_HIDUP, dalamKandungan: MASIH_HIDUP, belumDiisi: t('hitung.isian.keadaan.belum_diisi'),
  wafatSebelum: t('hitung.isian.keadaan.wafat_sebelum'), wafatSesudah: t('hitung.isian.keadaan.wafat_sesudah'),
  wafatSesudahDibagi: t('hitung.penutup.status_wafat_sesudah_dibagi'), bersamaan: t('hitung.penutup.status_bersamaan'),
  hilang: t('hitung.kanvas.ket_hilang'), belumTahu: t('hitung.kanvas.ket_belum_tahu'),
};

/** Kalimat yang menyebut orang; di layar, orangnya jadi pill berlambang. */
export type Teks = Array<string | { orang: IdOrang }>;
export const teksPolos = (kasus: Kasus, teks: Teks) => teks.map(satu => (typeof satu === 'string' ? satu : sebutan(kasus, satu.orang))).join('');
/** "Suami Istri ke-2" → "Suami " + orang Istri ke-2, bila kalimatnya berakhir dengan sebutan salah satu `calon`. */
export function tandaiAkhir(kasus: Kasus, kalimat: string, calon: IdOrang[]): Teks {
  const cocok = calon.filter(id => kalimat.endsWith(` ${sebutan(kasus, id)}`)).sort((a, b) => sebutan(kasus, b).length - sebutan(kasus, a).length)[0];
  return cocok ? [kalimat.slice(0, -sebutan(kasus, cocok).length), { orang: cocok }] : [kalimat];
}

/**
 * Di kartu almarhum belakangan, "Ayah" atau "Anak perempuan" tanpa nama terbaca sebagai milik pemilik kartu, padahal
 * dihitung dari almarhum pertama: sebut menurut pemilik kartunya, sebutan lamanya di dalam kurung.
 */
export function sebutDiKartu(kasus: Kasus, id: IdOrang, milik: IdOrang, peran?: string): string {
  const { graf } = kasus;
  const dasar = sebutan(kasus, id);
  if (milik === graf.idPewaris || id === milik || id === graf.idPewaris || graf.orang[id]!.nama?.trim() || pecahSebutan(dasar)[1]) return dasar;
  const hubungan = peran ?? labelOrangChecklist(graf, milik, id);
  if (tanpaHubungan(hubungan)) return dasar;
  return t('hitung.isian.rujukan_kartu', { hubungan: hubungan.toLowerCase(), pemilik: sebutan(kasus, milik), sebutan: dasar, almarhum: sebutan(kasus, graf.idPewaris) });
}

// ─── Penyusun sebutan ─────────────────────────────────────────────────────────

/** Almarhum selain yang pertama yang harus ikut disebut, karena orang ini tak punya hubungan ke pemilik harta pertama. */
const mayitDisebut = sekali((kasus: Kasus, id): IdOrang | undefined => {
  const { graf } = kasus;
  if (id === graf.idPewaris || graf.orang[id]!.nama?.trim() || adaHubungan(graf, graf.idPewaris, id)) return undefined;
  const mayit = babakAsal(kasus, id);
  const almarhum = daftarAlmarhum(kasus);
  // Almarhum hanya disebut lewat almarhum sebelumnya, supaya dua orang tidak saling menunggu sebutan.
  const giliran = almarhum.indexOf(id);
  return mayit === graf.idPewaris || (giliran >= 0 && almarhum.indexOf(mayit!) > giliran) ? undefined : mayit;
});

/** Nama isian, atau hubungan ke pemilik harta (sama dengan pohon), atau ke `mayitDisebut` yang belum ikut ditulis. */
const sebutanHubungan = sekali((kasus: Kasus, id): string => {
  const { graf } = kasus;
  const orang = graf.orang[id]!;
  if (orang.nama?.trim()) return orang.nama;
  if (id === graf.idPewaris) return orang.jenisKelamin === 'P' ? t('hitung.almarhumah') : t('hitung.almarhum');
  // Nama berisi spasi saja dibuang dulu; graf tanpa nama dipakai apa adanya supaya simpanan peran per graf tetap terpakai.
  return labelOrangChecklist(orang.nama ? ubahNama(graf, id, '') : graf, mayitDisebut(kasus, id) ?? graf.idPewaris, id);
});

const tanpaHubungan = (label: string) => label === t('hitung.kerabat') || label.startsWith(`${t('hitung.kerabat')} `);

/** Menyebut orang lain sebagai rujukan, dan apakah ia boleh dijadikan rujukan. */
interface Perujuk { sebut: (kasus: Kasus, id: IdOrang) => string; boleh: (kasus: Kasus, rujukan: IdOrang, yangDisebut: IdOrang) => boolean; lewatPenghubung: boolean }

/** Dua orang tanpa nama tidak boleh bersebutan sama. */
function susunSebutanUnik(kasus: Kasus, id: IdOrang, perujuk: Perujuk): string {
  const { orang } = kasus.graf;
  const dasar = sebutanHubungan(kasus, id);
  if (orang[id]!.nama?.trim()) return dasar;
  // Cucu dari dua anak perempuan bersebutan sama terhadap almarhum; orang tuanya yang membedakan.
  if (tanpaHubungan(dasar) || disebutLewatOrangTua(kasus.graf, kasus.graf.idPewaris, id)) return sebutanLewatKerabat(kasus, id, perujuk) ?? dasar;
  const mayit = mayitDisebut(kasus, id);
  const kembar = Object.keys(orang).filter(lain => !orang[lain]!.nama?.trim() && !orang[lain]!.penghubung && orang[lain]!.statusHidup !== 'dalamKandungan'
    && sebutanHubungan(kasus, lain) === dasar && mayitDisebut(kasus, lain) === mayit);
  const bernomor = kembar.length > 1 ? sebutanKe(dasar, kembar.indexOf(id) + 1) : dasar;
  return mayit ? sebutanDari(bernomor, perujuk.sebut(kasus, mayit)) : bernomor;
}

class SebutanBerputar extends Error {}

function buatPenyebut(aturan: Omit<Perujuk, 'sebut'>, saatBerputar: (kasus: Kasus, id: IdOrang) => string): Perujuk['sebut'] {
  const sedangDisebut = new Set<IdOrang>();
  const sebut: Perujuk['sebut'] = sekali((kasus: Kasus, id): string => {
    if (sedangDisebut.has(id)) return saatBerputar(kasus, id);
    sedangDisebut.add(id);
    try { return susunSebutanUnik(kasus, id, { sebut, ...aturan }); } finally { sedangDisebut.delete(id); }
  });
  return sebut;
}

const sebutanLangsung = buatPenyebut({ boleh: () => true, lewatPenghubung: false }, () => { throw new SebutanBerputar(); });
/** Yang hanya tersambung ke keluarga lewat orang ini (ayah keponakan yang dicatat sebagai kakek anaknya) tidak dipakai merujuknya. */
const sebutanMemutar = buatPenyebut({ boleh: (kasus, rujukan, yangDisebut) => tersambungTanpa(kasus.graf, rujukan, yangDisebut), lewatPenghubung: true }, (kasus, id) => sebutanHubungan(kasus, id));

/** Dua orang bisa saling merujuk; hanya saat itu rujukannya disaring, supaya sebutan yang lain tidak berubah. */
function sebutanUnik(kasus: Kasus, id: IdOrang): string {
  try {
    return sebutanLangsung(kasus, id);
  } catch (galat) {
    if (!(galat instanceof SebutanBerputar)) throw galat;
    return sebutanMemutar(kasus, id);
  }
}

/**
 * Orang yang bukan ahli waris almarhum pertama (bibi, anak dari anak perempuan) disebut lewat almarhum lain atau orang tuanya, bukan "Kerabat".
 * Almarhum hanya disebut lewat almarhum sebelumnya, supaya dua orang tidak saling menunggu sebutan.
 */
function sebutanLewatKerabat(kasus: Kasus, id: IdOrang, { sebut, boleh, lewatPenghubung }: Perujuk): string | undefined {
  const { graf } = kasus;
  const urutan = orangDalamKejadian(kasus.urutanWafat);
  const giliran = urutan.indexOf(id);
  const sebelumnya = giliran < 0 ? urutan : urutan.slice(0, giliran);
  // Keturunannya yang sendiri disebut lewat orang tuanya tidak bisa jadi rujukan: keduanya akan saling menunggu.
  const menungguDia = (lain: IdOrang) => !graf.orang[lain]!.nama && (tanpaHubungan(sebutanHubungan(kasus, lain)) || disebutLewatOrangTua(graf, graf.idPewaris, lain))
    && adalahKeturunan(graf, lain, id);
  const { idAyah, idIbu, jenisKelamin, statusHidup } = graf.orang[id]!;
  const adalahJanin = statusHidup === 'dalamKandungan';
  // Orang tuanya yang almarhum atau anak si mayit lebih dekat daripada almarhum lain, yang menghubungkannya memutar.
  const orangTuaDekat = [idAyah, idIbu].find(satu => satu && !graf.orang[satu]!.penghubung && sebelumnya.includes(satu))
    ?? [idAyah, idIbu].find(satu => satu && !graf.orang[satu]!.penghubung && [graf.orang[satu]!.idAyah, graf.orang[satu]!.idIbu].includes(graf.idPewaris));
  const pasangan = pasanganDari(kasus, id);
  // Terhadap almarhum mana pun labelnya "Janin", jadi janin hanya boleh disebut lewat orang tuanya sendiri.
  const rujukan = orangTuaDekat || adalahJanin ? [] : [...sebelumnya].sort((a, b) => Number(pasangan.includes(b)) - Number(pasangan.includes(a)));
  for (const mayit of rujukan.filter(lain => !menungguDia(lain) && boleh(kasus, lain, id))) {
    const label = labelOrangChecklist(graf, mayit, id);
    if (!tanpaHubungan(label)) return sebutanDari(label, sebut(kasus, mayit));
  }
  // Almarhum hanya boleh disebut lewat orang tua yang sebutannya tidak balik merujuk ke dia ("Ibu dari X" ↔ "Anak dari Y").
  const punyaSebutanSendiri = (satu: IdOrang) =>
    !!graf.orang[satu]!.nama || [graf.idPewaris, ...sebelumnya].some(mayit => mayit === satu || !tanpaHubungan(labelOrangChecklist(graf, mayit, satu)));
  const orangTua = [orangTuaDekat, idAyah, idIbu].find(satu => satu && (lewatPenghubung || !graf.orang[satu]!.penghubung) && boleh(kasus, satu, id) && (giliran < 0 || punyaSebutanSendiri(satu)));
  if (!orangTua) {
    // Urutan wafat bisa menaruhnya sebelum satu-satunya orang yang menghubungkannya (ibu atau saudara seibu istri yang wafat
    // lebih dulu daripada istri itu), jadi terakhir dicoba lewat almarhum sesudahnya dan lewat anaknya.
    for (const mayit of [...urutan.slice(giliran + 1), ...anakDari(kasus, id)].filter(lain => boleh(kasus, lain, id) && punyaSebutanSendiri(lain) && !menungguDia(lain))) {
      const label = labelOrangChecklist(graf, mayit, id);
      if (!tanpaHubungan(label)) return sebutanDari(label, sebut(kasus, mayit));
    }
    return undefined;
  }
  // Kelamin janin belum diketahui, yang tercatat hanya pengisi; jadi ia bernomor di antara sesama janin, bukan di antara anak.
  const { khuntsa } = graf.orang[id]!;
  const sejenis = (adalahJanin ? janinDari(graf, orangTua)
    : anakDari(kasus, orangTua).filter(satu => (khuntsa ? !!graf.orang[satu]!.khuntsa : !graf.orang[satu]!.khuntsa && graf.orang[satu]!.jenisKelamin === jenisKelamin)))
    .filter(satu => !graf.orang[satu]!.nama);
  const anak = adalahJanin ? t('hitung.nama.janin') : khuntsa ? t('hitung.nama.anak_khuntsa') : jenisKelamin === 'L' ? t('hitung.anak_laki_laki') : t('hitung.anak_perempuan');
  return sebutanDari(sejenis.length > 1 ? sebutanKe(anak, sejenis.indexOf(id) + 1) : anak, sebut(kasus, orangTua));
}

const janinDari = (graf: Kasus['graf'], id: IdOrang): IdOrang[] =>
  Object.values(graf.orang).filter(o => o.statusHidup === 'dalamKandungan' && (o.idAyah === id || o.idIbu === id)).map(o => o.id);

/** Masih tersambung ke almarhum pertama (lewat orang tua, anak, atau pernikahan) tanpa melewati `tanpa`. */
function tersambungTanpa({ orang, pernikahan, idPewaris }: Kasus['graf'], dari: IdOrang, tanpa: IdOrang): boolean {
  const terjangkau = new Set([dari]);
  for (const id of terjangkau) {
    const tetangga = [orang[id]?.idAyah, orang[id]?.idIbu,
      ...Object.values(orang).filter(satu => satu.idAyah === id || satu.idIbu === id).map(satu => satu.id),
      ...pernikahan.flatMap(n => (n.idSuami === id ? [n.idIstri] : n.idIstri === id ? [n.idSuami] : []))];
    tetangga.forEach(satu => { if (satu && satu !== tanpa) terjangkau.add(satu); });
  }
  return terjangkau.has(idPewaris);
}

function adalahKeturunan(graf: Kasus['graf'], id: IdOrang, leluhur: IdOrang): boolean {
  return [graf.orang[id]?.idAyah, graf.orang[id]?.idIbu].some(induk => !!induk && (induk === leluhur || adalahKeturunan(graf, induk, leluhur)));
}
