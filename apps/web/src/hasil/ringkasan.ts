// Ringkasan layar hasil: HasilTampil (OK) → data siap tampil untuk sidebar, pohon, tabel, dan modal.
// Semua angka diambil dari engine (tabel, statusOrang, jejak); di sini hanya dipilih, diberi nama, dan diformat.

import { hitungTirkah, orangDalamKejadian, type DuniaTaqdir, type GrafKeluarga, type HartaGharqa, type HasilGharqa, type HasilTaqdir, type IdOrang, type InputTirkah, type KeadaanGharqa, type KunciAhliWaris, type LangkahJejak, type StatusOrang } from '@waris/engine';
import { adaBagianTurunan, babakRantai } from '@waris/explain';
import { nomorBabak } from './munasakhat';
import { fpb } from '@waris/math';
import { DAFTAR_JENIS, jenisDari, type Kelompok } from '../checklist';
import { labelHubungan } from '../checklist';
import { formatRupiahRingkas, namaOrang, penyebutAkhir } from '../format';
import { jalankan, type HasilMunasakhatOk, type HasilOk, type HasilTampil } from '@waris/latihan';
import type { Kasus } from '../kasus';
import { namaSingkat } from '../keadaanOrang';
import { angka, bahasaArab, t } from '../terjemah';

type LangkahTirkah = Extract<LangkahJejak, { jenis: 'TIRKAH' }>;
type Nisbah = Extract<LangkahJejak, { jenis: 'PERBANDINGAN_NISAB' }>['hubungan'];

export interface Penerima {
  id: IdOrang;
  /** Untuk daftar dan kartu: "Anak laki-laki kedua". */
  nama: string;
  /** Untuk sel tabel sempit: "Anak laki-laki 2". */
  namaSel?: string;
  kunci: KunciAhliWaris | undefined;
  kelompok: Kelompok;
  saham: bigint;
  nominal: bigint;
  /** "Bagian tertentu 1/6", "Sisa (ashabah)", ... */
  keterangan: string;
  /** Pecahan fardh kelompoknya bila ada (dipakai mencocokkan ahwal). */
  fardh?: { n: bigint; d: bigint };
  ashabah: boolean;
  /** Kode alasan fardh dari jejak engine (ADA_FARU_WARITS, UMARIYYATAIN, ...), untuk mencocokkan ahwal. */
  kodeAlasan?: string;
  /** Gharqa: rincian per harta, menggantikan pecahan di daftar ("Rp 37,5 jt dari Ahmad + Rp 8,3 jt dari Budi"). */
  rincian?: string;
}

/** Kenapa bagian seseorang ditahan (13.0b): menunggu kelahiran, kabar, kepastian, atau ingatan urutan wafat (gharqa keadaan 3). */
export type SebabDitahan = 'bayi' | 'kabar' | 'bersamaBayi' | 'lewatMitra' | 'kepastian' | 'urutan';
export interface OrangDitahan { id: IdOrang; nama: string; kunci: KunciAhliWaris | undefined; kelompok: Kelompok; sebab: SebabDitahan; mitra?: string }
export type JenisBelumPasti = 'haml' | 'mafqud' | 'khuntsa';

export interface BarisSisa { id: string; judul: string; keterangan: string; /** " · dari H"; kosong bila hanya satu harta. */ dari?: string }

/** Satu harta anggota gharqa, dibagi sendiri (13d). */
export interface HartaRingkas { mayit: IdOrang; nama: string; /** Sebutan peran menurut mayit pemilik harta ini (bukan menurut almarhum pertama). */ statusOrang: Record<IdOrang, StatusOrang>; bersih: bigint; jamiah: bigint; saham: Record<string, bigint>; nominal: Record<string, bigint>; nominalMauquf: bigint }

export interface Terhalang { id: IdOrang; nama: string; namaSel?: string; kunci: KunciAhliWaris | undefined; kelompok: Kelompok; alasan: string }

export interface TentangKasus {
  kelas?: 'adilah' | 'ailah' | 'raddA' | 'raddB';
  ashl?: { nilai: bigint; hubungan?: Nisbah; penyebut: bigint[] };
  aul?: { dari: bigint; menjadi: bigint };
  tashih?: { dari: bigint; jadi: bigint; hubungan?: Nisbah };
  jamiah?: bigint;
  /** Munasakhat: 'aul/radd bisa terjadi di tahap mana pun, bukan hanya tahap pertama (saran reviewer W-10). */
  tahapPenyesuaian?: Array<{ tahap: number; aul?: { dari: bigint; menjadi: bigint } }>;
  /** Taqdir: jami'ah semua kemungkinan, yang diberikan sekarang, dan yang ditahan (saham). */
  kemungkinan?: { jumlah: number; jamiah: bigint; diberikan: bigint; mauquf: bigint };
  /** Gharqa: mas'alah (jami'ah) tiap harta. */
  perHarta?: Array<{ nama: string; jamiah: bigint }>;
}

export interface RingkasanHasil {
  jenis: 'biasa' | 'munasakhat' | 'taqdir' | 'menunggu' | 'gharqa';
  penerima: Penerima[];
  terhalang: Terhalang[];
  /** Tashih (kasus biasa) atau jami'ah (munasakhat): jumlah semua saham. */
  penyebut: bigint;
  tirkah: LangkahTirkah;
  sisaPembulatan: bigint;
  /** Munasakhat: nama mayit kedua dan seterusnya (wafat sebelum harta dibagi). */
  meninggalSebelumDibagi?: string[];
  /** Hanya pasangan yang mewarisi: sisa harta keluar dari ahli waris (engine `sisaKeluar`). Munasakhat: satu per mayit. */
  /** `ditahan`: bagian mauquf (13.0b); tidak jadi baris di daftar (orangnya ada di kelompok Ditahan), hanya di penjumlahan. */
  daftarSisaKeluar: Array<{ id: string; saham: bigint; nominal: bigint; judul: string; keterangan: string; dari?: string; ditahan?: true; /** Gharqa: seperti `Penerima.rincian`. */ rincian?: string }>;
  tentang: TentangKasus;
  statusOrang: Record<IdOrang, StatusOrang>;
  /** Untuk penanda L/P di tabel dan daftar; khuntsa dan janin tidak tercantum (jenis kelaminnya belum pasti). */
  jenisKelamin: Record<IdOrang, 'L' | 'P'>;
  /** Taqdir/gharqa: harta (rupiah) yang ditahan dan siapa yang menunggu. */
  ditahan?: { nominal: bigint; orang: OrangDitahan[] };
  taqdir?: { daftarDunia: DuniaTaqdir[]; diberikan: Record<IdOrang, bigint>; mauquf: bigint; adaBagianTurunan: boolean; sumber: Array<{ id: IdOrang; nama: string; jenis: JenisBelumPasti }> };
  gharqa?: { keadaan: KeadaanGharqa; anggota: IdOrang[]; harta: HartaRingkas[]; skenario?: Array<{ urutan: IdOrang[]; harta: HartaRingkas[] }>; /** Baris `sisaKeluar:<mayit>` yang ada di harta mana pun. */ sisa: BarisSisa[] };
}

/** Hanya hasil biasa/munasakhat yang OK punya satu tabel bagian; taqdir, gharqa, menunggu, galat tidak. */
export const bisaDiringkas = (tampil: HasilTampil): boolean =>
  (tampil.jenis === 'biasa' || tampil.jenis === 'munasakhat') && tampil.hasil.status === 'OK';

export function ringkas(kasus: Kasus, tampil: HasilTampil): RingkasanHasil {
  if (tampil.jenis === 'biasa' && tampil.hasil.status === 'OK') return ringkasBiasa(kasus.graf, tampil.hasil);
  if (tampil.jenis === 'munasakhat' && tampil.hasil.status === 'OK') return ringkasMunasakhat(kasus, tampil.hasil);
  if ((tampil.jenis === 'taqdir' || tampil.jenis === 'menunggu') && tampil.hasil.status === 'OK') return ringkasTaqdir(kasus, tampil.hasil, tampil.jenis);
  if (tampil.jenis === 'gharqa' && (tampil.hasil.status === 'OK' || tampil.hasil.status === 'MAUQUF')) return ringkasGharqa(kasus, tampil.hasil);
  throw new Error('ringkas hanya untuk hasil OK');
}

const jenisKelaminDari = (graf: GrafKeluarga): RingkasanHasil['jenisKelamin'] =>
  Object.fromEntries(Object.values(graf.orang).filter(orang => !orang.khuntsa && orang.statusHidup !== 'dalamKandungan').map(orang => [orang.id, orang.jenisKelamin]));

/** Peran di bawah nama ("Istri"), kecuali namanya memang sudah peran itu. */
export const peranDari = (orang: Pick<Penerima, 'nama' | 'kunci'>): string | undefined => {
  // [R13-3] kelamin janin belum diketahui: peran yang dipinjamkan ke engine ("Anak laki-laki") tidak ditulis.
  const janin = t('hitung.nama.janin');
  if (orang.nama === janin || orang.nama.startsWith(`${janin} `) || orang.nama.includes(`(${janin})`)) return undefined;
  const label = orang.kunci && jenisDari(orang.kunci)?.label;
  return label && !orang.nama.startsWith(label) ? label : undefined;
};

export type BentukPecahan = 'sederhana' | 'sama';

export function pecahanTeks(saham: bigint, penyebut: bigint, bentuk: BentukPecahan): string {
  if (bentuk === 'sama' || saham === 0n) return angka(`${saham}/${penyebut}`);
  const faktor = fpb(saham, penyebut);
  return angka(`${saham / faktor}/${penyebut / faktor}`);
}

/** Persen untuk tampilan saja (dua desimal, format Indonesia); bukan jalur hitung. */
export function persenTeks(saham: bigint, penyebut: bigint): string {
  const perSepuluhRibu = (saham * 10000n * 10n / penyebut + 5n) / 10n;   // dibulatkan ke 0,01%
  return `${(Number(perSepuluhRibu) / 100).toLocaleString(bahasaArab() ? 'ar-u-nu-arab' : 'id-ID', { maximumFractionDigits: 2 })}%`;
}

/** Kartu pembulatan hanya muncul bila pembagian dengan pembulatan Rp 1 masih menyisakan sisa (tidak habis dibagi). */
export function adaTidakPas(kasus: Kasus): boolean {
  const tampil = jalankan({ ...kasus, satuanPembulatan: 1n });
  // Taqdir (haml, mafqud, khuntsa) ikut: bagian yang cair dan yang ditahan harus menutup ke total harta (HSL-024).
  if ((tampil.jenis !== 'biasa' && tampil.jenis !== 'munasakhat' && tampil.jenis !== 'taqdir') || tampil.hasil.status !== 'OK') return false;
  return tampil.hasil.pembulatan.sisaPembulatan > 0n;
}

// [R09-9] pasangan tidak menerima radd; sisa ke dzawil arham [R14-3], bila tidak ada ke baitul mal [R02-1].
const TEKS_SISA_KELUAR = {
  dzawilArham: { judul: t('hitung.sisa_untuk_dzawil_arham'), keterangan: t('hitung.suami_istri_tidak_menerima_sisa') },
  baitulMal: { judul: t('hitung.sisa_dzawil_arham_baitul_mal'), keterangan: t('hitung.untuk_dzawil_arham_bila_ada_bila') },
  // [R09-8] kebijakan sisa ke baitul mal teratur (K09-1).
  baitulMalTeratur: { judul: t('hitung.sisa_untuk_baitul_mal'), keterangan: t('hitung.baitul_mal_teratur') },
} as const;

const keteranganDari = (nama: string) => { const dari = t('hitung.dari_nama', { nama }); return { keterangan: dari, dari }; };

// ─── Kasus biasa ──────────────────────────────────────────────────────────────

// ─── Urutan tampil ───────────────────────────────────────────────────────────
// Satu urutan baku di tabel faraidh, kartu pembagian, tebakan, daftar terhalang, wizard, dan narasi (HSL-192, keputusan Opus 2026-12-16):
// pasangan → keturunan → orang tua dan kakek-nenek → saudara → kerabat lain; di dalam kelompok mengikuti DAFTAR_JENIS (urutan wizard).
const URUTAN_KELOMPOK: Record<Kelompok, number> = { pasangan: 0, keturunan: 1, leluhur: 2, saudara: 3 };
const urutanJenis = (kunci: KunciAhliWaris | undefined) => DAFTAR_JENIS.findIndex(jenis => jenis.kunci === kunci);

/** Baris tabel engine diurutkan untuk tampilan; isi (saham, sel) tidak diubah. */
export function urutkanBaris<T extends HasilOk['tabel']['baris'][number]>(daftar: T[], statusOrang: Record<IdOrang, StatusOrang>): T[] {
  const kunciBaris = (baris: T) => kunciDari(statusOrang[Object.keys(baris.perOrang)[0] ?? '']);
  return [...daftar].sort((a, b) => URUTAN_KELOMPOK[kelompokDari(kunciBaris(a))] - URUTAN_KELOMPOK[kelompokDari(kunciBaris(b))] || urutanJenis(kunciBaris(a)) - urutanJenis(kunciBaris(b)));
}

const menurutKelompok = <T extends { kelompok: Kelompok }>(daftar: T[]): T[] =>
  [...daftar].sort((a, b) => URUTAN_KELOMPOK[a.kelompok] - URUTAN_KELOMPOK[b.kelompok]);

/** Tanpa kunci ahli waris (dzawil arham, termasuk yang terhalang) kelompoknya hanya untuk warna, jangan ditulis. */
export const kelompokTertulis = (ringkasan: RingkasanHasil, id: IdOrang, kelompok: Kelompok | undefined) =>
  kunciDari(ringkasan.statusOrang[id]) ? kelompok : undefined;

export function ringkasBiasa(graf: GrafKeluarga, hasil: HasilOk): RingkasanHasil {
  const penyebut = penyebutAkhir(hasil.tabel);
  const alasanPerKelompok = new Map(hasil.jejak.flatMap(langkah => (langkah.jenis === 'FARDH' ? [[langkah.kelompok, langkah.alasan.kode] as const] : [])));
  const jadd = new Map(hasil.jejak.flatMap(langkah => (langkah.jenis === 'FARDH' && langkah.alasan.kode === 'JADD_WAL_IKHWAH' ? [[langkah.kelompok, langkah.alasan.terpilih] as const] : [])));
  const barisUrut = urutkanBaris(hasil.tabel.baris, hasil.statusOrang);
  // [R08-3][R04-7] ashabah yang tidak kebagian (qarib masy'um, 'aul): bukan penerima, dicatat di daftar tidak mendapat bagian.
  const tanpaBagian = (baris: { perOrang: Record<IdOrang, { saham: bigint }> }) => Object.entries(baris.perOrang).filter(([, { saham }]) => saham === 0n).map(([id]) => id);
  const penerima = barisUrut.flatMap(baris => Object.entries(baris.perOrang).filter(([, { saham }]) => saham > 0n).map(([id, { saham, nominal }]): Penerima => {
    const kunci = kunciDari(hasil.statusOrang[id]);
    return {
      id, nama: namaOrang(graf, hasil.statusOrang, id), namaSel: namaOrang(graf, hasil.statusOrang, id), kunci, kelompok: kelompokDari(kunci), saham, nominal,
      keterangan: keteranganBagian(graf, hasil.statusOrang, baris, id, jadd.get(baris.kelompok)) + asalInduk(graf, hasil.statusOrang, id, kunci),
      ...(baris.fardh ? { fardh: { n: baris.fardh.n, d: baris.fardh.d } } : {}),
      ashabah: !!baris.ashabah,
      ...(alasanPerKelompok.has(baris.kelompok) ? { kodeAlasan: alasanPerKelompok.get(baris.kelompok)! } : {}),
    };
  }));
  return {
    jenis: 'biasa', penerima, penyebut,
    terhalang: menurutKelompok([
      ...daftarTerhalang(graf, hasil.statusOrang),
      ...barisUrut.flatMap(tanpaBagian).map((id): Terhalang => {
        const kunci = kunciDari(hasil.statusOrang[id]);
        return { id, nama: namaOrang(graf, hasil.statusOrang, id), namaSel: namaOrang(graf, hasil.statusOrang, id), kunci, kelompok: kelompokDari(kunci), alasan: t('hitung.tidak_ada_sisa_untuknya') };
      }),
    ]),
    tirkah: langkahTirkah(hasil.jejak),
    sisaPembulatan: hasil.pembulatan.sisaPembulatan,
    daftarSisaKeluar: hasil.sisaKeluar
      ? [{ id: 'sisaKeluar', saham: hasil.sisaKeluar.saham, nominal: hasil.sisaKeluar.nominal, ...TEKS_SISA_KELUAR[hasil.sisaKeluar.tujuan] }] : [],
    tentang: tentangKasus(hasil.jejak),
    statusOrang: hasil.statusOrang,
    jenisKelamin: jenisKelaminDari(graf),
  };
}

/** Baris yang menggabungkan jenis berbeda (akdariyyah, musyarrakah) memberi bagian bersama; kakek di jadd wal ikhwah 'tsulutsul baqi' = 1/3 sisa. */
function keteranganBagian(graf: GrafKeluarga, statusOrang: Record<IdOrang, StatusOrang>, baris: HasilOk['tabel']['baris'][number], id: IdOrang, pilihanJadd: string | undefined): string {
  if (!baris.fardh) return adalahDzawilArham(statusOrang[id]) ? t('hitung.dzawil_arham') : t('hitung.sisa_ashabah');
  const fardh = angka(`${baris.fardh.n}/${baris.fardh.d}`);
  const lain = baris.anggota.filter(idLain => idLain !== id && kunciDari(statusOrang[idLain]) !== kunciDari(statusOrang[id]));
  if (lain.length > 0) return t('hitung.bagian_gabungan_fardh', { fardh, dengan: lain.map(idLain => namaOrang(graf, statusOrang, idLain)).join(t('umum.dan')) });
  if (pilihanJadd === 'tsulutsBaqi') return t('hitung.sepertiga_sisa_fardh', { fardh });
  return t('hitung.bagian_tertentu_fardh', { fardh });
}

/** Cucu/keponakan/sepupu: " · dari Ahmad" supaya jelas dari cabang mana, termasuk induk yang sudah wafat. */
function asalInduk(graf: GrafKeluarga, statusOrang: Record<IdOrang, StatusOrang>, id: IdOrang, kunci: KunciAhliWaris | undefined): string {
  const idInduk = kunci && jenisDari(kunci)?.kunciInduk ? graf.orang[id]?.idAyah : undefined;
  if (!idInduk) return '';
  const induk = graf.orang[idInduk]!;
  return t('hitung.dari_nama', { nama: namaOrang(graf, statusOrang, idInduk) }) + (induk.penghubung || induk.statusHidup === 'wafat' ? t('hitung.sudah_wafat') : '');
}

// ─── Munasakhat ───────────────────────────────────────────────────────────────

function ringkasMunasakhat(kasus: Kasus, hasil: HasilMunasakhatOk): RingkasanHasil {
  const { graf } = kasus;
  // Tiap orang dinamai dari mayit tempat ia pertama kali menjadi ahli waris (bukan "kerabat" mayit lain).
  const statusOrang = gabungStatus(hasil.daftarLangkah.map(langkah => langkah.hasil.statusOrang));
  const labelDuaSudut = labelDuaSudutMunasakhat(graf, hasil);
  /** Satu nama per orang di seluruh hasil: penerima, yang terhalang, dan asal sisa yang keluar. */
  const namaTahap = (id: IdOrang) => namaOrang(graf, statusOrang, id, labelDuaSudut[id]);
  const penerima = menurutKelompok(Object.entries(hasil.saham).filter(([, saham]) => saham > 0n).map(([id, saham]): Penerima => {
    const kunci = kunciDari(statusOrang[id]);
    return {
      id, nama: namaTahap(id), namaSel: namaTahap(id), kunci, kelompok: kelompokDari(kunci), saham,
      nominal: hasil.nominal[id] ?? 0n, keterangan: t('hitung.saham_dari_jamiah_saham_jami_ah', { saham, jamiah: hasil.jamiah }), ashabah: false,
    };
  }));
  // Terhalang di satu mas'alah tapi menerima dari mayit lain (mis. cucu dari harta kakek, anak dari harta ayahnya) bukan "tidak mendapat".
  const mayit = new Set(hasil.daftarLangkah.map(langkah => langkah.mayit));
  const terhalang = menurutKelompok(hasil.daftarLangkah.flatMap(({ hasil: hasilMayit }) => daftarTerhalang(graf, hasilMayit.statusOrang))
    .filter((orang, indeks, semua) => !((hasil.saham[orang.id] ?? 0n) > 0n) && !mayit.has(orang.id) && semua.findIndex(lain => lain.id === orang.id) === indeks)
    .map(orang => ({ ...orang, nama: namaTahap(orang.id) })));
  const pertama = hasil.daftarLangkah[0]!.hasil;
  const daftarBabak = babakRantai(hasil);
  // Nomor yang sama dengan "Urutan pembagian": yang wafat bersamaan berbagi nomor.
  const nomor = nomorBabak(hasil, daftarBabak);
  const tahapPenyesuaian = daftarBabak.flatMap((babak, indeks) => babak.daftarLangkah.flatMap(langkah => {
    const { aul, kelas } = tentangKasus(langkah.hasil.jejak);
    return aul ? [{ tahap: nomor[indeks]!, aul }] : kelas === 'raddA' || kelas === 'raddB' ? [{ tahap: nomor[indeks]! }] : [];
  }));
  return {
    jenis: 'munasakhat', penerima, terhalang, penyebut: hasil.jamiah,
    daftarSisaKeluar: hasil.sisaKeluar.map(sisa => ({
      id: `sisaKeluar:${sisa.mayit}`, saham: sisa.saham, nominal: sisa.nominal,
      judul: TEKS_SISA_KELUAR[sisa.tujuan].judul, ...keteranganDari(namaTahap(sisa.mayit)),
    })),
    tirkah: langkahTirkah(pertama.jejak),
    sisaPembulatan: hasil.pembulatan.sisaPembulatan,
    tentang: { ...tentangKasus(pertama.jejak), jamiah: hasil.jamiah, tahapPenyesuaian },
    statusOrang,
    jenisKelamin: jenisKelaminDari(graf),
    meninggalSebelumDibagi: [...mayit].slice(1).map(id => namaOrang(graf, statusOrang, id)),
  };
}

// ─── Taqdir dan menunggu kelahiran (13a–c) ────────────────────────────────────

type TaqdirOk = Extract<HasilTaqdir, { status: 'OK' }>;

// [R13-4] yang tetap di semua kemungkinan diberi sekarang (aqall); sisanya mauquf. Menunggu [R13-17]: angka sama, belum dibagi.
function ringkasTaqdir(kasus: Kasus, hasil: TaqdirOk, jenis: 'taqdir' | 'menunggu'): RingkasanHasil {
  const { graf } = kasus;
  const statusOrang = gabungStatus(hasil.daftarDunia.map(dunia => dunia.statusOrang));
  const orang = (id: IdOrang) => { const kunci = kunciDari(statusOrang[id]); return { id, nama: namaOrang(graf, statusOrang, id), kunci, kelompok: kelompokDari(kunci) }; };
  const penerima = menurutKelompok(Object.entries(hasil.diberikan).filter(([id, saham]) => saham > 0n && orangNyata(graf, id))
    .map(([id, saham]): Penerima => ({ ...orang(id), saham, nominal: hasil.nominal[id] ?? 0n, keterangan: '', ashabah: false })));
  const ditahan = orangDitahan(graf, hasil.daftarDunia, hasil.diberikan, hasil.jejak).map(({ id, sebab, mitra }) => ({ ...orang(id), sebab, ...(mitra ? { mitra: mitra.map(idMitra => orang(idMitra).nama).join(', ') } : {}) }));
  const tidakMenerima = new Set([...penerima, ...ditahan].map(o => o.id));
  if (!hasil.daftarDunia.length) throw new Error('invarian taqdir: tanpa kemungkinan');
  const diberikanTotal = penerima.map(o => o.saham).reduce((jumlah, saham) => jumlah + saham, 0n);
  // Kemungkinan janin lahir mati atau orang hilang sudah wafat tidak dihitung: di situ ia tidak ada, bukan tidak terhalang.
  const adaDi = (dunia: DuniaTaqdir, id: IdOrang) => dunia.taqdir[id] !== 'mati';
  const statusHadir = gabungStatus(hasil.daftarDunia.map(dunia => Object.fromEntries(Object.entries(dunia.statusOrang).filter(([id]) => adaDi(dunia, id)))));
  return {
    jenis, penerima, penyebut: hasil.jamiah,
    // Terhalang hanya bila terhalang di semua kemungkinan.
    terhalang: menurutKelompok(daftarTerhalang(graf, statusHadir, hasil.daftarDunia.map(dunia => dunia.statusOrang)).filter(o => !tidakMenerima.has(o.id)
      && hasil.daftarDunia.every(dunia => !adaDi(dunia, o.id) || ['mahjub', 'mamnu'].includes(dunia.statusOrang[o.id]?.jenis ?? '')))),
    tirkah: langkahTirkah(hasil.jejak),
    sisaPembulatan: hasil.pembulatan.sisaPembulatan,
    daftarSisaKeluar: hasil.mauquf > 0n ? [{ id: 'mauquf', saham: hasil.mauquf, nominal: hasil.nominalMauquf, judul: t('hasil.ditahan.ditahan'), keterangan: '', ditahan: true }] : [],
    // Menunggu: belum ada yang diberikan atau ditahan, jadi tanpa hitungan (acuan: kasus Menunggu lahir).
    tentang: jenis === 'menunggu' ? {} : { kemungkinan: { jumlah: hasil.daftarDunia.length, jamiah: hasil.jamiah, diberikan: diberikanTotal, mauquf: hasil.mauquf } },
    statusOrang,
    jenisKelamin: jenisKelaminDari(graf),
    ditahan: { nominal: hasil.nominalMauquf, orang: ditahan },
    taqdir: {
      daftarDunia: hasil.daftarDunia, diberikan: hasil.diberikan, mauquf: hasil.mauquf,
      adaBagianTurunan: adaBagianTurunan(hasil),
      sumber: Object.keys(hasil.daftarDunia[0]!.taqdir).filter(id => orangNyata(graf, id)).map(id => ({ id, nama: namaOrang(graf, statusOrang, id), jenis: jenisBelumPasti(graf, id) })),
    },
  };
}

const jenisBelumPasti = (graf: GrafKeluarga, id: IdOrang): JenisBelumPasti =>
  (graf.orang[id]?.statusHidup === 'dalamKandungan' ? 'haml' : graf.orang[id]?.statusHidup === 'mafqud' ? 'mafqud' : 'khuntsa');

/** Yang punya bagian di salah satu kemungkinan dan belum menerima penuh; sumber ketidakpastian yang tidak mendapat di mana pun tidak ikut. */
function orangDitahan(graf: GrafKeluarga, daftarDunia: DuniaTaqdir[], diberikan: Record<IdOrang, bigint>, jejak: LangkahJejak[]): Array<{ id: IdOrang; sebab: SebabDitahan; mitra?: IdOrang[] | undefined }> {
  const alasan = new Map(jejak.flatMap(langkah => (langkah.jenis === 'TAQDIR_PEMBERIAN' ? [[langkah.idOrang, langkah] as const] : [])));
  const sumber = Object.keys(daftarDunia[0]?.taqdir ?? {});
  // `kelompok` ikut: ashabah yang jumlahnya belum berbatas (janin laki-laki) tidak punya angka saham, tetapi punya bagian.
  const punyaBagian = [...new Set(daftarDunia.flatMap(dunia => [
    ...Object.keys(dunia.saham).filter(id => dunia.saham[id]! > 0n), ...dunia.kelompok.flatMap(kelompok => kelompok.anggota)]))];
  // Sumber yang punya bagian selalu disebut (mis. khuntsa/mafqud yang sudah diberi aqall tetap menunggu sisanya).
  // Bagiannya berubah antar kemungkinan: ikut menunggu walau sudah menerima sebagian (mis. saudara ketika khuntsa terbukti laki-laki atau perempuan).
  const berubah = (id: string) => new Set(daftarDunia.map(dunia => dunia.saham[id] ?? 0n)).size > 1;
  return [...new Set([...sumber.filter(id => punyaBagian.includes(id)), ...punyaBagian.filter(id => !((diberikan[id] ?? 0n) > 0n) || berubah(id))])].filter(id => orangNyata(graf, id)).map(id => ({
    id,
    sebab: graf.orang[id]?.statusHidup === 'dalamKandungan' ? 'bayi' : graf.orang[id]?.statusHidup === 'mafqud' ? 'kabar'
      // [R13-15] [SYF] mitra ashabah haml tidak diberi apa pun (13a.4).
      : alasan.get(id)?.alasan === 'kelasD' ? 'bersamaBayi' : alasan.get(id)?.alasan === 'lewatMitra' ? 'lewatMitra' : 'kepastian',
    mitra: alasan.get(id)?.mitra,
  }));
}

// ─── Gharqa (13d) ─────────────────────────────────────────────────────────────

type GharqaSelesai = Extract<HasilGharqa, { status: 'OK' | 'MAUQUF' }>;

// [R13-10] tidak saling mewarisi: tiap harta dibagi sendiri; daftar memakai total per orang dengan rincian per harta.
// Keadaan 3 [SYF]: semua harta ditahan, tiap urutan yang mungkin hanya bahan musyawarah.
function ringkasGharqa(kasus: Kasus, hasil: GharqaSelesai): RingkasanHasil {
  const { graf } = kasus;
  const semuaHarta = hasil.status === 'OK' ? hasil.harta : hasil.skenario.flatMap(skenario => skenario.harta);
  const statusOrang = gabungStatus(semuaHarta.flatMap(harta => harta.daftarStatus.map(mas => mas.statusOrang)));
  const orang = (id: IdOrang) => { const kunci = kunciDari(statusOrang[id]); return { id, nama: namaOrang(graf, statusOrang, id), kunci, kelompok: kelompokDari(kunci) }; };
  // Dua mayit tanpa nama dengan peran sama ("Anak laki-laki") diberi nomor supaya kolom dan kalimat harta tidak kembar (HSL-022).
  const namaMayit = (id: IdOrang) => {
    const nama = namaSingkat(kasus, id);
    const kembar = (kasus.gharqa?.anggota ?? []).filter(lain => namaSingkat(kasus, lain) === nama);
    return kembar.length > 1 ? `${nama} ${kembar.indexOf(id) + 1}` : nama;
  };
  const tirkahMayit = (id: IdOrang) => hitungTirkah(tirkahGharqa(kasus, id)).jejak;
  const susun = (harta: HartaGharqa): HartaRingkas => ({
    mayit: harta.mayit, nama: namaMayit(harta.mayit), statusOrang: harta.daftarStatus.find(mas => mas.mayit === harta.mayit)?.statusOrang ?? statusOrang, bersih: tirkahMayit(harta.mayit).bersih, jamiah: harta.jamiah,
    saham: harta.saham, nominal: harta.nominal, nominalMauquf: harta.nominalMauquf,
  });
  const anggota = kasus.gharqa?.anggota ?? [];
  const tirkah = jumlahTirkah(anggota.map(tirkahMayit));
  // Yang wafat sesudah kelompok dan bagiannya memang diteruskan (ada mas'alahnya); yang tidak kebagian dilewati [R12-1].
  const punyaMasalah = new Set(semuaHarta.flatMap(harta => harta.daftarStatus.map(mas => mas.mayit)));
  const sesudah = orangDalamKejadian(kasus.urutanWafat).filter(id => punyaMasalah.has(id)).map(namaMayit);
  const dasar = {
    ...(sesudah.length ? { meninggalSebelumDibagi: sesudah } : {}),
    jenis: 'gharqa' as const, statusOrang, jenisKelamin: jenisKelaminDari(graf), tirkah, daftarSisaKeluar: [] as RingkasanHasil['daftarSisaKeluar'], tentang: {} as TentangKasus,
  };
  if (hasil.status === 'MAUQUF') {
    const skenario = hasil.skenario.map(({ urutan, harta }) => ({ urutan, harta: harta.map(susun) }));
    const ids = [...new Set(skenario.flatMap(sk => sk.harta.flatMap(h => Object.keys(h.saham).filter(id => orangNyata(graf, id) && h.saham[id]! > 0n))))];
    // Orang hilang atau janin tidak diberi apa pun di skenario mana pun, tetapi bagiannya tetap ditunggu [R13-4].
    const hartaSkenario = hasil.skenario.flatMap(sk => sk.harta);
    const menunggu = orangDitahan(graf, hartaSkenario.flatMap(h => h.daftarDunia ?? []), {}, hartaSkenario.flatMap(h => h.jejak)).filter(o => !ids.includes(o.id));
    return {
      ...dasar, penerima: [], terhalang: [], penyebut: 1n, sisaPembulatan: 0n,
      ditahan: { nominal: tirkah.bersih, orang: menurutKelompok([...ids.map(id => ({ ...orang(id), sebab: 'urutan' as const })), ...menunggu.map(({ id, sebab }) => ({ ...orang(id), sebab }))]) },
      gharqa: { keadaan: kasus.gharqa!.keadaan, anggota, harta: [], skenario, sisa: barisSisaGharqa(hasil.skenario.flatMap(sk => sk.harta), namaMayit) },
    };
  }
  const harta = hasil.harta.map(susun);
  const uang = (nilai: bigint) => formatRupiahRingkas(nilai);
  const asalHarta = (id: string) => harta.filter(h => (h.saham[id] ?? 0n) > 0n);
  // Penyebut ringkasan = rupiah, jadi pecahan tiap baris diambil dari harta asalnya.
  const rincianDari = (id: string) => {
    const dari = asalHarta(id);
    const [satu] = dari;
    return dari.length === 1 ? t('hasil.gharqa.pecahan_dari_harta', { pecahan: pecahanTeks(satu!.saham[id]!, satu!.jamiah, 'sederhana'), nama: satu!.nama })
      : dari.map(h => t('hasil.gharqa.rupiah_dari', { uang: uang(h.nominal[id] ?? 0n), nama: h.nama })).join(' + ');
  };
  const penerima = menurutKelompok([...new Set(harta.flatMap(h => Object.keys(h.nominal)))].filter(id => orangNyata(graf, id)).flatMap((id): Penerima[] => {
    const dari = asalHarta(id);
    const nominal = dari.reduce((jumlah, h) => jumlah + (h.nominal[id] ?? 0n), 0n);
    if (!dari.length) return [];
    return [{ ...orang(id), saham: nominal, nominal, keterangan: '', ashabah: false, rincian: rincianDari(id) }];
  }));
  const terima = new Set(penerima.map(o => o.id));
  const nominalMauquf = harta.reduce((jumlah, h) => jumlah + h.nominalMauquf, 0n);
  const sisa = barisSisaGharqa(hasil.harta, namaMayit);
  // Penyebut gharqa = harta bersih, jadi saham = nominal (sama dengan penerima).
  const sisaKeluar = sisa.map(baris => {
    const nominal = harta.reduce((jumlah, h) => jumlah + (h.nominal[baris.id] ?? 0n), 0n);
    return { ...baris, saham: nominal, nominal, rincian: rincianDari(baris.id) };
  });
  const dibagi = [...penerima, ...sisaKeluar].reduce((jumlah, o) => jumlah + o.nominal, 0n);
  const daftarDunia = hasil.harta.flatMap(h => h.daftarDunia ?? []);
  const diberikan = Object.fromEntries(penerima.map(o => [o.id, harta.reduce((jumlah, h) => jumlah + (h.saham[o.id] ?? 0n), 0n)]));
  const jejakSemua = hasil.harta.flatMap(h => h.jejak);
  return {
    ...dasar, penerima, penyebut: tirkah.bersih > 0n ? tirkah.bersih : 1n,
    terhalang: menurutKelompok(harta.flatMap(h => daftarTerhalang(graf, statusOrangHarta(hasil.harta, h.mayit)))
      .filter((o, indeks, semua) => !terima.has(o.id) && semua.findIndex(lain => lain.id === o.id) === indeks)),
    sisaPembulatan: tirkah.bersih - dibagi - nominalMauquf,
    daftarSisaKeluar: [...sisaKeluar,
      ...(hasil.harta.some(h => h.mauquf > 0n) ? [{ id: 'mauquf', saham: nominalMauquf, nominal: nominalMauquf, judul: t('hasil.ditahan.ditahan'), keterangan: '', ditahan: true as const }] : [])],
    tentang: { perHarta: harta.map(h => ({ nama: h.nama, jamiah: h.jamiah })) },
    // Saham, bukan rupiah: tanpa harta pun orang yang menunggu tetap tercatat.
    ...(hasil.harta.some(h => h.mauquf > 0n) ? { ditahan: { nominal: nominalMauquf, orang: orangDitahan(graf, daftarDunia, diberikan, jejakSemua).filter(o => !terima.has(o.id)).map(({ id, sebab, mitra }) => ({ ...orang(id), sebab, ...(mitra ? { mitra: mitra.map(idMitra => orang(idMitra).nama).join(', ') } : {}) })) } } : {}),
    gharqa: { keadaan: kasus.gharqa!.keadaan, anggota, harta, sisa },
  };
}

// [R09-9] kunci `sisaKeluar:<mayit>` bukan orang. Tujuannya [R14-3][R02-1][R09-8] ada di jejak pembagian harta mayit itu.
function barisSisaGharqa(daftarHarta: HartaGharqa[], namaMayit: (id: IdOrang) => string): BarisSisa[] {
  const daftarId = new Set(daftarHarta.flatMap(h => Object.keys(h.saham).filter(id => id.startsWith(AWALAN_SISA))));
  return [...daftarId].map(id => {
    const mayit = id.slice(AWALAN_SISA.length);
    // ponytail: jejak engine untuk harta yang diteruskan munasakhat (R12-6) tidak membawa tujuan; dipakai baitul mal / dzawil arham.
    const [tujuan = 'baitulMal'] = daftarHarta.filter(h => h.mayit === mayit)
      .flatMap(h => h.jejak.flatMap(langkah => (langkah.jenis === 'SISA_KELUAR' ? [langkah.tujuan] : [])));
    const { judul, keterangan } = TEKS_SISA_KELUAR[tujuan];
    const { dari } = keteranganDari(namaMayit(mayit));
    return { id, judul, keterangan: `${keterangan}${dari}`, dari };
  });
}

const AWALAN_SISA = 'sisaKeluar:';
const TANPA_TIRKAH: InputTirkah = { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n };
/** Tirkah tiap anggota gharqa: pewaris dari isian utama, anggota lain dari isian gharqa (tanpa isian = 0, sama dengan jalankan). */
export const tirkahGharqa = (kasus: Kasus, mayit: IdOrang): InputTirkah =>
  (mayit === kasus.graf.idPewaris ? kasus.tirkah : kasus.gharqa?.tirkah[mayit] ?? TANPA_TIRKAH);

function jumlahTirkah(daftar: LangkahTirkah[]): LangkahTirkah {
  const [pertama, ...lain] = daftar;
  if (!pertama) throw new Error('invarian gharqa: tanpa anggota');
  const BIDANG = ['kotor', 'tajhiz', 'hutang', 'wasiatDiminta', 'wasiatBatas', 'wasiatDipakai', 'wasiatButuhIjazah', 'bersih',
    'tajhizTerbayar', 'tajhizTakTertutup', 'hutangTerbayar', 'hutangTakTertutup', 'sisaSetelahHutang', 'wasiatTakTerpenuhi'] as const;
  return lain.reduce((jumlah, satu) => ({ ...jumlah, ...Object.fromEntries(BIDANG.map(bidang => [bidang, jumlah[bidang] + satu[bidang]])) }), pertama!);
}

const statusOrangHarta = (daftarHarta: HartaGharqa[], mayit: IdOrang) => daftarHarta.find(h => h.mayit === mayit)?.daftarStatus[0]?.statusOrang ?? {};

// ─── Bantuan ──────────────────────────────────────────────────────────────────

/** Status gabungan beberapa mas'alah: yang pernah jadi ahli waris memakai status ahli warisnya. */
/**
 * Orang yang pertama menjadi ahli waris dari mayit babak (bukan pewaris utama) dilabeli dua sudut (HSL-144):
 * peran terhadap pewaris utama · hubungan ke mayit babaknya, mis. "Cucu laki-laki · anak Budi".
 * Hanya bila kedua sebutan ada dan berbeda; selebihnya engine/namaOrang tetap memberi label peran biasa.
 */
function labelDuaSudutMunasakhat(graf: GrafKeluarga, hasil: HasilMunasakhatOk): Record<IdOrang, string> {
  const hasilLabel: Record<IdOrang, string> = {};
  const sudahDinilai = new Set<IdOrang>();
  for (const [indeks, langkah] of hasil.daftarLangkah.entries()) {
    for (const [id, status] of Object.entries(langkah.hasil.statusOrang)) {
      if (status.jenis !== 'ahliWaris' || sudahDinilai.has(id)) continue;
      sudahDinilai.add(id); // babak pertama ia menjadi ahli waris menentukan sebutannya (sama dengan gabungStatus)
      if (indeks === 0) continue;
      const utama = labelHubungan(graf, graf.idPewaris, id);
      const ke = labelHubungan(graf, langkah.mayit, id);
      if (!utama || !ke || utama === ke) continue;
      const namaMayit = graf.orang[langkah.mayit]?.nama?.trim() || labelHubungan(graf, graf.idPewaris, langkah.mayit) || t('hitung.almarhum');
      const relasi = /^Anak /.test(ke) ? t('hitung.relasi_anak_mayit', { nama: namaMayit }) : t('hitung.relasi_lain_mayit', { hubungan: ke.toLowerCase(), nama: namaMayit });
      hasilLabel[id] = t('hitung.label_dua_sudut', { utama, relasi });
    }
  }
  return hasilLabel;
}

function gabungStatus(daftar: Array<Record<IdOrang, StatusOrang>>): Record<IdOrang, StatusOrang> {
  const statusOrang: Record<IdOrang, StatusOrang> = {};
  for (const satu of daftar) {
    for (const [id, status] of Object.entries(satu)) {
      if (!statusOrang[id] || (statusOrang[id]!.jenis !== 'ahliWaris' && status.jenis === 'ahliWaris')) statusOrang[id] = status;
    }
  }
  return statusOrang;
}

const orangNyata = (graf: GrafKeluarga, id: IdOrang): boolean => !!graf.orang[id] && !graf.orang[id]!.penghubung;

function tentangKasus(jejak: LangkahJejak[]): TentangKasus {
  const tentang: TentangKasus = {};
  const kelas = jejak.find(langkah => langkah.jenis === 'KELAS_MASALAH');
  if (kelas?.jenis === 'KELAS_MASALAH') tentang.kelas = kelas.kelas;
  const nisbahAshl = jejak.filter((langkah): langkah is Extract<LangkahJejak, { jenis: 'PERBANDINGAN_NISAB' }> =>
    langkah.jenis === 'PERBANDINGAN_NISAB' && langkah.tujuan === 'ashl');
  const terakhir = nisbahAshl.at(-1);
  if (terakhir) {
    tentang.ashl = { nilai: terakhir.hasil, hubungan: terakhir.hubungan, penyebut: [nisbahAshl[0]!.a, ...nisbahAshl.map(langkah => langkah.b)] };
  } else if (kelas?.jenis === 'KELAS_MASALAH') {
    tentang.ashl = { nilai: kelas.ashl, penyebut: [kelas.ashl] };
  }
  const aul = jejak.find(langkah => langkah.jenis === 'AUL');
  if (aul?.jenis === 'AUL') tentang.aul = { dari: aul.dari, menjadi: aul.menjadi };
  const tashih = jejak.find(langkah => langkah.jenis === 'TASHIH');
  if (tashih?.jenis === 'TASHIH') {
    const inkisar = jejak.find(langkah => langkah.jenis === 'PERBANDINGAN_NISAB' && langkah.tujuan === 'inkisar');
    tentang.tashih = { dari: tashih.dasar, jadi: tashih.hasil, ...(inkisar?.jenis === 'PERBANDINGAN_NISAB' ? { hubungan: inkisar.hubungan } : {}) };
  }
  return tentang;
}

function langkahTirkah(jejak: LangkahJejak[]): LangkahTirkah {
  const langkah = jejak.find((langkahIni): langkahIni is LangkahTirkah => langkahIni.jenis === 'TIRKAH');
  if (!langkah) throw new Error('jejak engine tanpa langkah TIRKAH');
  return langkah;
}

/** `semuaKemungkinan`: pada taqdir, penghalang hanya yang menghalangi di semua kemungkinan; orang yang belum pasti (mafqud, haml) bukan penghalang, bagiannya ditahan (13.0b). */
function daftarTerhalang(graf: GrafKeluarga, statusOrang: Record<IdOrang, StatusOrang>, semuaKemungkinan: Array<Record<IdOrang, StatusOrang>> = [statusOrang]): Terhalang[] {
  return Object.entries(statusOrang).flatMap(([id, status]): Terhalang[] => {
    if (graf.orang[id]?.penghubung || (status.jenis !== 'mahjub' && status.jenis !== 'mamnu')) return [];
    const kunci = kunciDari(status);
    const penghalangTetap = status.jenis === 'mahjub'
      ? status.oleh.filter(idLain => semuaKemungkinan.every(dunia => { const lain = dunia[id]; return lain?.jenis === 'mahjub' && lain.oleh.includes(idLain); }))
      : [];
    const alasan = status.jenis === 'mahjub'
      ? t('hitung.terhalang_oleh_oleh', { oleh: (penghalangTetap.length ? penghalangTetap : status.oleh).map(idLain => namaOrang(graf, statusOrang, idLain)).join(t('umum.dan')) })
      : t('hitung.tidak_mewarisi_karena_alasan', { alasan: ALASAN_MANI[status.mani] });
    return [{ id, nama: namaOrang(graf, statusOrang, id), namaSel: namaOrang(graf, statusOrang, id), kunci, kelompok: kelompokDari(kunci), alasan }];
  });
}

const ALASAN_MANI: Record<Extract<StatusOrang, { jenis: 'mamnu' }>['mani'], string> = {
  qatl: t('hitung.terlibat_dalam_penyebab_kematian_almarhum'), ikhtilafDin: t('hitung.berbeda_agama_dengan_almarhum'), riqq: t('hitung.berstatus_budak'),
  istibham: t('hitung.urutan_wafatnya_tidak_diketahui'), daur: t('hitung.akan_menimbulkan_hitungan_berputar_daur'),
};

/** Bab 14 vs bab 5: baris tabel tanpa fardh bisa ashabah (bab 5) atau dzawil arham (bab 14); yang membedakan hanya peran di statusOrang. */
export const adalahDzawilArham = (status: StatusOrang | undefined): boolean =>
  status?.jenis === 'ahliWaris' && status.peran.kunci === 'DZAWIL_ARHAM';

export function kunciDari(status: StatusOrang | undefined): KunciAhliWaris | undefined {
  if (!status || !('peran' in status)) return undefined;
  const kunci = status.peran.kunci;
  return kunci === 'DZAWIL_ARHAM' || kunci === 'BUKAN_AHLI_WARIS' ? undefined : kunci;
}

const kelompokDari = (kunci: KunciAhliWaris | undefined): Kelompok => (kunci && jenisDari(kunci)?.kelompok) || 'saudara';

/** HSL-176: paman, keponakan, dan sepupu masuk kelompok "saudara" di checklist, tetapi bukan saudara. */
const KERABAT_SISI = new Set<KunciAhliWaris>(['KEPONAKAN_KANDUNG', 'KEPONAKAN_SEBAPAK', 'PAMAN_KANDUNG', 'PAMAN_SEBAPAK', 'SEPUPU_KANDUNG', 'SEPUPU_SEBAPAK']);

/** Nama kelompok ahli waris untuk keterangan di bawah nama (tabel, modal orang). */
export const teksKelompok = (kelompok: Kelompok, kunci?: KunciAhliWaris): string =>
  kelompok === 'saudara' && kunci && KERABAT_SISI.has(kunci) ? t('hitung.kerabat_sisi') : ({ pasangan: t('hitung.pasangan'), keturunan: t('hitung.keturunan'), leluhur: t('hitung.leluhur'), saudara: t('hitung.saudara') })[kelompok];
