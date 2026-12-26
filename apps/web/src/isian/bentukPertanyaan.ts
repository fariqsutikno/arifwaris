// Bentuk pertanyaan isian dan cara tiap bentuk terisi: apa yang masih kurang, ringkasannya, dan baris orangnya.
// Menerima Lembar (satu kartu yang sedang disusun) beserta isi satu pertanyaan; menambahkannya ke kartu itu.

import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { TANDA_DARI_LUAR, type Kasus } from '../kasus';
import { keadaanTerpilih } from '../keadaanBaris';
import { t } from '../terjemah';
import { janinLainDari, kartuPenyebut, orangTetap, tandaCalonAyahDicatat, tandaDisebut, tandaHamil, tentangKehamilan } from './kerabat';
import { daftarAlmarhum } from '../keadaanDasar';
import { gabung, kapital, KEADAAN_RINGKAS, sebutan, tampilkan, type Tampilan } from './sebutan';
import { perluDitanya } from './siapaDitanya';
import { alasanTahun, alasanWaktu, keadaanDi, kelompokBersama, waktuBersama } from './waktuWafat';

export type Bentuk = 'orang' | 'tetap' | 'yaTidak' | 'pilih' | 'centang' | 'anakSiapa';
export interface Pertanyaan {
  id: string; milik: IdOrang; bentuk: Bentuk; teks: string; pendek: string; keterangan?: string;
  /** Orang yang tempatnya di pertanyaan ini; tiap orang tepat punya satu tempat. */
  orang: IdOrang[];
  kunci: KunciAhliWaris[];
  /** Jenis yang tetap ditampilkan walau tidak mendapat bagian, beserta alasannya. */
  tidakDapat?: Partial<Record<KunciAhliWaris, string>>;
  /** Sebutan untuk "Tekan + untuk menambah {sebutan}". */
  sebutan?: string;
  pilihan?: Array<[nilai: string, label: string]>;
  /** Pilihan yang belum bisa dipakai, beserta alasannya untuk ditulis di layar. */
  terkunci?: Partial<Record<string, string>>;
  calon?: IdOrang[];
  /** Sebutan calon di daftar centang bila bukan nama atau hubungannya sendiri, seperti "Istri lain Ayah". */
  label?: Record<IdOrang, string>;
  /** Keterangan pendek di bawah satu calon di daftar centang. */
  petunjuk?: Record<IdOrang, string>;
  /** Kalimat pilihan "anak siapa"; `label` = nama aksesibilitas tiap calon. */
  pilihanAnak?: { ya: string; bukan: string; label: Record<IdOrang, string> };
  /** Pertanyaan tidak wajib yang belum dijawab atau dilewati: tetap dibuka sesudah yang lain beres, tanpa menahan apa pun. */
  menunggu?: boolean;
  /** Kalimat apa yang belum dijawab; null = lengkap. */
  kurang: string | null;
  ringkas: string;
  /** Orang yang tercatat di pertanyaan ini, satu per satu; dipakai menggantikan `ringkas` di layar. */
  rincian?: Tampilan[];
  /** Pertanyaan yang ada hanya karena jawaban sebelumnya: seberapa dalam menjoroknya dan sebabnya. */
  tambahan?: { tingkat: number; sebab: string };
}
export interface Kartu { milik: IdOrang; daftar: Pertanyaan[] }

/** Yang sudah diketahui dari kartu-kartu sebelumnya, supaya tidak ditanya dua kali. */
export interface Susunan {
  kasus: Kasus;
  jawab: Record<string, string>;
  tercatat: Set<IdOrang>;
  ditanyaAgama: Set<IdOrang>;
  /** Pasangan orang tua yang sudah ditanyakan saudaranya; dua almarhum bersaudara cukup ditanya sekali. */
  ditanyaAnakSiapa: Set<string>;
  /** Laki-laki yang janinnya dari perempuan lain sudah disebut di kartu sebelumnya. */
  janinLainDisebut: Set<IdOrang>;
  /** Orang yang semua anaknya sudah ditanyakan, lewat pertanyaan anak atau pertanyaan saudara anaknya. */
  anakDiketahui: Set<IdOrang | undefined>;
}

/** Satu kartu yang sedang disusun. */
export interface Lembar extends Susunan {
  milik: IdOrang;
  /** Posisi `milik` di urutan almarhum; 0 = almarhum pertama. */
  urutan: number;
  /** Sebutan `milik` di dalam kalimat. */
  M: string;
  laki: boolean;
  /** Almarhum yang kartunya sudah lewat, termasuk `milik`. */
  sudahLewat: Set<IdOrang>;
  daftar: Pertanyaan[];
}

export const MAKS_NAMA_DI_KALIMAT = 3;

/** Di `jawaban`: orang yang ditambahkan lewat pertanyaan dzawil arham. */
export const tandaLewatDzawil = (id: IdOrang): string => `dzawil:${id}`;

export const belumBertempat = (l: Susunan, id: IdOrang, idTanya: string): boolean =>
  !l.tercatat.has(id) && (l.jawab[`tempat:${id}`] ?? idTanya) === idTanya;

export function tambahPertanyaan(l: Lembar, p: Pertanyaan): Pertanyaan {
  l.daftar.push(p);
  p.orang.forEach(id => l.tercatat.add(id));
  return p;
}

export const semuaTerjawab = (l: Lembar): boolean => l.daftar.every(p => p.kurang === null);

export const gabungNama = (kasus: Kasus, ids: IdOrang[]): string =>
  (ids.length > MAKS_NAMA_DI_KALIMAT ? t('hitung.isian.yang_sudah_tercatat') : gabung(ids.map(id => sebutan(kasus, id))));

/** Sebutan di tengah kalimat: nama apa adanya, hubungan ditulis kecil. */
export const sebutDiKalimat = (kasus: Kasus, id: IdOrang): string =>
  (kasus.graf.orang[id]!.nama ? sebutan(kasus, id) : sebutan(kasus, id).toLowerCase());

export const sudahTercatat = (kasus: Kasus, ids: IdOrang[]): string =>
  t('hitung.isian.ket.sudah_tercatat', { daftar: ids.map(id => kapital(sebutan(kasus, id))).join(', ') });

// ─── Kekurangan per orang ─────────────────────────────────────────────────────

/** Apa yang belum dijawab tentang satu orang; satu-satunya tempat aturannya. */
export type KurangOrang = 'keadaan' | 'waktu' | 'kabar' | 'baligh';
export function kurangOrang(kasus: Kasus, id: IdOrang): KurangOrang | null {
  const terpilih = keadaanTerpilih(kasus, id);
  if (terpilih === null) return 'keadaan';
  if (terpilih === 'wafat' && kasus.belumDiisi?.includes(id)) return 'waktu';
  if (terpilih === 'belumTahu' && !kasus.jawaban?.[`hilang:${id}`]) return 'kabar';
  // Hanya yang ditandai di isian ini (`tandaiKhuntsa`); khuntsa tersimpan yang sudah bernilai tidak ditagih.
  if (terpilih === 'khuntsa' && kasus.jawaban?.[`baligh:${id}`]) return 'baligh';
  return null;
}

/** Di baris orangnya: cara menjawabnya, termasuk kalau tidak tahu. Jalan keluar yang sedang tidak bisa dipilih tidak disarankan. */
export function petunjukOrang(kasus: Kasus, kurang: KurangOrang, id: IdOrang | undefined, milik: IdOrang): string {
  if (kurang === 'keadaan') return t('hitung.isian.petunjuk.keadaan');
  if (kurang === 'kabar') return t('hitung.isian.petunjuk.kabar');
  if (kurang === 'baligh') return t('hitung.isian.petunjuk.baligh');
  return id && !alasanWaktu(kasus, id, milik, 'tidakDiketahui') ? t('hitung.isian.petunjuk.waktu_tak_tahu') : t('hitung.isian.petunjuk.waktu');
}

const KALIMAT_KURANG: Record<KurangOrang, (siapa: string) => string> = {
  keadaan: siapa => t('hitung.isian.kurang.belum_diisi', { siapa }),
  waktu: siapa => t('hitung.isian.kurang.waktu', { siapa }),
  kabar: siapa => t('hitung.isian.kurang.kabar', { siapa }),
  baligh: siapa => t('hitung.isian.kurang.baligh', { siapa }),
};
/** Di kaki kartu: siapa saja yang kurang, dan kurang apa. */
function ringkasKurang(daftar: Array<{ siapa: string; kurang: KurangOrang | null }>): string | null {
  const belum = daftar.flatMap(satu => (satu.kurang ? [{ siapa: kapital(satu.siapa), kurang: satu.kurang }] : []));
  if (!belum.length) return null;
  if (belum.length > MAKS_NAMA_DI_KALIMAT) return t('hitung.isian.kurang.banyak', { jumlah: belum.length });
  const siapa = gabung(belum.map(satu => satu.siapa));
  const jenis = new Set(belum.map(satu => satu.kurang));
  return jenis.size > 1 ? t('hitung.isian.kurang.campur', { siapa }) : KALIMAT_KURANG[belum[0]!.kurang](siapa);
}

// ─── Daftar orang dan orang tetap ─────────────────────────────────────────────

/** Baris orang di kartu `milik`; keadaannya dibaca terhadap `milik`, bukan terhadap almarhum pertama. */
export function barisOrang(kasus: Kasus, milik: IdOrang, id: IdOrang, peran?: string): Tampilan {
  const baris = tampilkan(kasus, id, peran);
  if (baris.jenis === 'belumDiisi') return baris;
  const keadaan = keadaanDi(kasus, milik, id);
  return { ...baris, jenis: keadaan, keadaan: KEADAAN_RINGKAS[keadaan] };
}

function sebutKeadaan(kasus: Kasus, milik: IdOrang, id: IdOrang): string {
  const keadaan = keadaanDi(kasus, milik, id);
  const nama = kapital(sebutan(kasus, id));
  return keadaan === 'hidup' || keadaan === 'khuntsa' || keadaan === 'dalamKandungan' ? nama : `${nama} (${KEADAAN_RINGKAS[keadaan]})`;
}

/** Pertanyaan "Ada …?" berisi orang; `semua` = calon isinya, yang sudah bertempat di tempat lain disaring. */
export function tanyaOrang(l: Lembar, p: Pick<Pertanyaan, 'id' | 'teks' | 'pendek' | 'kunci' | 'sebutan' | 'tidakDapat' | 'tambahan' | 'keterangan'>
  & { pemilik?: IdOrang; semua: IdOrang[]; kurangKosong?: string; terisi?: boolean; ringkasKosong?: string | undefined }): Pertanyaan {
  const { semua, pemilik = l.milik, kurangKosong, terisi, ringkasKosong = t('umum.tidak_ada'), ...sisa } = p;
  const isi = semua.filter(id => belumBertempat(l, id, p.id));
  const jawaban = l.jawab[p.id];
  const kurang = ringkasKurang(isi.map(id => ({ siapa: sebutan(l.kasus, id), kurang: kurangOrang(l.kasus, id) })))
    ?? ((terisi ?? isi.length > 0) || jawaban === 'tidak' ? null
      : jawaban === 'ya' ? kurangKosong ?? t('hitung.isian.kurang.tambahkan', { sebutan: p.sebutan! }) : t('hitung.isian.kurang.ya_tidak'));
  return tambahPertanyaan(l, { ...sisa, milik: pemilik, bentuk: 'orang', orang: isi, kurang,
    rincian: isi.map(id => barisOrang(l.kasus, pemilik, id)),
    ringkas: isi.length ? isi.map(id => sebutKeadaan(l.kasus, pemilik, id)).join(', ')
      : jawaban === 'ya' ? t('hitung.kanvas.ya') : ringkasKosong });
}

export const SEBUTAN_TETAP: Partial<Record<KunciAhliWaris, string>> = {
  AYAH: t('hitung.ayah'), IBU: t('hitung.ibu'), KAKEK: t('hitung.pohon.hub_kakek_dari_ayah'),
  NENEK_DARI_AYAH: t('hitung.pohon.hub_nenek_dari_ayah'), NENEK_DARI_IBU: t('hitung.pohon.hub_nenek_dari_ibu'),
};
const TETAP_ALMARHUM_LAIN: Partial<Record<KunciAhliWaris, (orang: string) => string>> = {
  KAKEK: orang => t('hitung.isian.tetap.kakek', { orang }),
  NENEK_DARI_AYAH: orang => t('hitung.isian.tetap.nenek_dari_ayah', { orang }),
  NENEK_DARI_IBU: orang => t('hitung.isian.tetap.nenek_dari_ibu', { orang }),
};
/** Di kartu almarhum lain, "Ayah" saja rancu dengan ayah almarhum pertama. */
export function sebutTetap(kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris): string {
  if (milik === kasus.graf.idPewaris) return SEBUTAN_TETAP[kunci]!;
  const orang = sebutan(kasus, milik);
  const lain = TETAP_ALMARHUM_LAIN[kunci];
  return lain ? lain(orang) : t('hitung.isian.sebutan_dari', { sebutan: SEBUTAN_TETAP[kunci]!, orang });
}

/** Ayah, ibu, kakek, nenek: satu baris per posisi, ada orangnya atau belum. */
export function tanyaTetap(l: Lembar, p: Pick<Pertanyaan, 'id' | 'pendek'> & {
  kunci: KunciAhliWaris[]; teks: (kunci: KunciAhliWaris[]) => string; alasan: (kunci: KunciAhliWaris[]) => string | undefined;
}): void {
  const { kasus, milik } = l;
  const orangDi = (kunci: KunciAhliWaris) => orangTetap(kasus, milik, kunci);
  const slot = p.kunci.filter(kunci => {
    const ada = orangDi(kunci);
    return ada ? belumBertempat(l, ada, p.id) : perluDitanya(kasus, milik, milik, kunci);
  });
  if (!slot.length) return;
  const terisi = slot.flatMap(kunci => (orangDi(kunci) ? [{ id: orangDi(kunci)!, peran: sebutTetap(kasus, milik, kunci) }] : []));
  const kurang = ringkasKurang(slot.map(kunci => {
    const id = orangDi(kunci);
    return { siapa: (id && kasus.graf.orang[id]!.nama) || sebutTetap(kasus, milik, kunci), kurang: id ? kurangOrang(kasus, id) : 'keadaan' };
  }));
  const keterangan = p.alasan(slot);
  tambahPertanyaan(l, { id: p.id, milik, bentuk: 'tetap', pendek: p.pendek, teks: p.teks(slot), ...(keterangan ? { keterangan } : {}),
    orang: terisi.map(satu => satu.id), kunci: slot, kurang, rincian: terisi.map(satu => barisOrang(kasus, milik, satu.id, satu.peran)),
    ringkas: terisi.map(({ id, peran }) => `${kasus.graf.orang[id]!.nama || peran} ${KEADAAN_RINGKAS[keadaanDi(kasus, milik, id)]}`).join(', ') });
}

// ─── Jawaban pilihan ──────────────────────────────────────────────────────────

/** Pilihan yang sedang terpilih. Urutan wafat dibaca dari kasus: jawaban yang bertentangan dengan urutan tercatat bukan jawaban. */
export function nilaiPilihan(kasus: Kasus, p: Pick<Pertanyaan, 'id' | 'calon'>): string | undefined {
  const jawaban = kasus.jawaban?.[p.id];
  if (p.id === 'kamu') return kasus.saya === null ? 'lain' : kasus.saya;
  const [jenis, a = '', b = ''] = p.id.split(':');
  if (tentangKehamilan(p.id)) return nilaiKehamilan(kasus, { ...p, milik: a });
  if (jenis === 'kehamilanSama' && jawaban === 'tanya') return undefined;
  if (jenis !== 'urutan') return jawaban;
  const bersama = kelompokBersama(kasus, a, b);
  if (bersama) return waktuBersama(bersama.keadaan);
  const urutan = daftarAlmarhum(kasus);
  const [dulu, kemudian] = urutan.indexOf(a) < urutan.indexOf(b) ? [a, b] : [b, a];
  // Tahunnya sudah menentukan urutannya: terjawab, walau dulu dipilih lain.
  return jawaban === dulu || alasanTahun(kasus, kemudian, dulu) ? dulu : undefined;
}

/**
 * Jawaban hanya berlaku bila semua orang di daftarnya sudah ditawarkan waktu dijawab; yang muncul belakangan membuatnya
 * ditanyakan lagi. Kasus lama menjawab tiap perempuan tersendiri, atau tidak mencatat laki-laki mana yang ditawarkan.
 */
function nilaiKehamilan(kasus: Kasus, p: Pick<Pertanyaan, 'id' | 'milik' | 'calon'>): 'ada' | 'tidak' | undefined {
  const jawaban = kasus.jawaban ?? {};
  const calon = p.calon ?? [];
  const adalahPerempuan = (id: IdOrang) => kasus.graf.orang[id]!.jenisKelamin === 'P';
  const calonAyahDicatat = !!jawaban[tandaCalonAyahDicatat(p.milik)];
  const sudahDitawarkan = (id: IdOrang) => (adalahPerempuan(id) ? !!jawaban[tandaHamil(p.milik, id)] : !calonAyahDicatat || !!jawaban[tandaDisebut(p.milik, id)]);
  if (!calon.every(sudahDitawarkan)) return undefined;
  // Kasus lama tidak pernah menawarkan mantan istri almarhum itu sendiri.
  const calonLama = calon.filter(id => id !== p.milik);
  const cukupPerPerempuan = !calonAyahDicatat && calonLama.length > 0 && (calonLama.every(adalahPerempuan) || (jawaban[TANDA_DARI_LUAR] === 'ya' && calon.some(adalahPerempuan)));
  if (!jawaban[p.id] && !cukupPerPerempuan) return undefined;
  return jawaban[p.id] === 'ada' || dicentang(kasus, p).length ? 'ada' : 'tidak';
}

/** Orang yang tercentang pada `agama:`, `sebab:`, dan pertanyaan kehamilan (laki-laki = istrinya yang hamil); faktanya sendiri yang disimpan, bukan daftarnya. */
export function dicentang(kasus: Kasus, p: Pick<Pertanyaan, 'id' | 'milik' | 'calon'>): IdOrang[] {
  const kena = p.id.startsWith('agama:') ? (id: IdOrang) => kasus.graf.orang[id]!.agama !== 'islam'
    : tentangKehamilan(p.id) ? (id: IdOrang) => (kasus.graf.orang[id]!.jenisKelamin === 'P' ? kasus.jawaban?.[tandaHamil(p.milik, id)] === 'ya'
      : kartuPenyebut(kasus, id).includes(p.milik) && !!janinLainDari(kasus, id))
    : (id: IdOrang) => !!kasus.penyebabWafat?.[p.milik]?.includes(id);
  return (p.calon ?? []).filter(kena);
}

export function tanyaPilih(l: Lembar, p: Pick<Pertanyaan, 'id' | 'teks' | 'pendek' | 'pilihan' | 'terkunci'>
  & { bentuk?: Bentuk; kurang?: string; singkat?: Record<string, string> }): void {
  const { singkat, kurang, ...sisa } = p;
  const nilai = nilaiPilihan(l.kasus, p);
  tambahPertanyaan(l, { bentuk: 'yaTidak', ...sisa, milik: l.milik, orang: [], kunci: [],
    kurang: nilai ? null : kurang ?? t('hitung.isian.kurang.ya_tidak'),
    ringkas: singkat?.[nilai ?? ''] ?? p.pilihan!.find(([pilihan]) => pilihan === nilai)?.[1] ?? '' });
}

export const sebutCalon = (kasus: Kasus, { label }: Pick<Pertanyaan, 'label'>, id: IdOrang): string => label?.[id] ?? kapital(sebutan(kasus, id));

/** Dua pilihan; pilihan `buka` menampilkan daftar centang. */
export function tanyaCentang(l: Lembar, p: Pick<Pertanyaan, 'id' | 'teks' | 'pendek' | 'keterangan' | 'label' | 'petunjuk'>
  & { pilihan: Array<[string, string]>; calon: IdOrang[]; buka: string; singkat?: string; awalan?: string }): void {
  const { buka, singkat, awalan = '', ...sisa } = p;
  const nilai = nilaiPilihan(l.kasus, p);
  const dipilih = dicentang(l.kasus, { ...sisa, milik: l.milik });
  const [[, pertama], [, kedua]] = p.pilihan as [[string, string], [string, string]];
  const tutup = p.pilihan.find(([pilihan]) => pilihan !== buka)![1];
  const kurang = !nilai ? t('hitung.isian.kurang.pilih_dua', { pertama, kedua })
    : nilai === buka && !dipilih.length ? t('hitung.isian.kurang.centang', { pilihan: tutup }) : null;
  tambahPertanyaan(l, { ...sisa, milik: l.milik, bentuk: 'centang', orang: [], kunci: [], kurang,
    ringkas: nilai === buka ? `${awalan}${dipilih.map(id => sebutCalon(l.kasus, p, id)).join(', ')}`
      : singkat ?? p.pilihan.find(([pilihan]) => pilihan === nilai)?.[1] ?? '' });
}
