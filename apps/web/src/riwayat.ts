// "Terakhir dibuka": kasus yang pernah dibuka di wizard atau layar hasil, terbaru di atas, disimpan di perangkat ini,
// otomatis tanpa perlu ditekan. Kasus yang belum sampai hasil tetap dicatat (ditandai data belum lengkap) supaya bisa
// dilanjutkan. Satu entri per sesi (mulai kasus / impor / buka dari riwayat): mengubah kasus
// di layar hasil memperbarui entri sesinya. Tiap entri mencatat sumbernya. Entri yang tidak dibuka lebih dari 30
// hari dibuang. Beda dengan tersimpan.ts: hanya yang disimpan manual lewat tombol Simpan, tanpa kedaluwarsa.

import { hitungTirkah, type IdOrang, type KunciAhliWaris } from '@waris/engine';
import { hitungIsian, jenisDari, daftarDzawilArham, peranDariMayit } from './checklist';
import { adaJatahDzawilArham, menerima } from './ujiHipotetis';
import { formatRupiah } from './format';
import { dariJson, keJson, type Kasus } from './kasus';
import { LABEL_SEHARI } from './konten/ahliWaris';
import { perluPeriksaCerita } from './keadaanOrang';
import { laporPenyimpananPenuh } from './penyimpanan';
import { LANGKAH_HASIL, langkahTerjauh } from './layar/wizard/validasi';
import { angka, bahasaArab, t } from './terjemah';

const KUNCI_RIWAYAT = 'arif-waris:riwayat';
const HARI = 24 * 60 * 60 * 1000;
export const HARI_SIMPAN = 30;
export const MASA_SIMPAN = HARI_SIMPAN * HARI;
/** Beranda Hitung menampilkan riwayat dua pekan terakhir; sisanya di halaman Riwayat. */
export const MASA_BERANDA = 14 * HARI;

export type SumberRiwayat =
  | { jenis: 'sendiri' }
  | { jenis: 'impor' }
  | { jenis: 'materi' }
  | { jenis: 'latihan'; kode: string };

export interface EntriRiwayat { id: string; waktu: number; sumber: SumberRiwayat; judul: string; keterangan: string; lengkap: boolean; kasus: Kasus }
interface EntriTersimpan { id: string; waktu: number; sumber?: SumberRiwayat; kasus: string }

/** Hanya kasus (sendiri/impor) yang tinggal di Kasusmu; soal tinggal di Latihan, contoh materi tidak disimpan. */
export const adalahKasusPengguna = (sumber: SumberRiwayat): boolean => sumber.jenis === 'sendiri' || sumber.jenis === 'impor';

/** Entri lama bersumber latihan/materi disembunyikan di sini, tetapi tidak dihapus dari penyimpanan. */
export function bacaRiwayat(): EntriRiwayat[] {
  return bacaTersimpan().filter(entri => adalahKasusPengguna(entri.sumber ?? { jenis: 'sendiri' })).flatMap(entri => {
    const hasil = dariJson(entri.kasus);
    return hasil.berhasil
      ? [{ id: entri.id, waktu: entri.waktu, sumber: entri.sumber ?? { jenis: 'sendiri' }, ...ringkasKasus(hasil.kasus), kasus: hasil.kasus }]
      : [];
  });
}

/** Kasus pengguna yang ada di penyimpanan tetapi tak terbaca versi ini; ditampilkan sebagai jumlah, bukan disembunyikan diam-diam (SEC-038). */
export const jumlahRiwayatTakTerbaca = (): number =>
  bacaTersimpan().filter(entri => adalahKasusPengguna(entri.sumber ?? { jenis: 'sendiri' }) && !dariJson(entri.kasus).berhasil).length;

/** Catat atau perbarui entri sesi `id`; `waktu` = terakhir dibuka/diubah. */
export function catatRiwayat(id: string, kasus: Kasus, waktu: number, sumber: SumberRiwayat): void {
  const json = keJson(kasus);
  // Kasus yang persis sama (mis. dibuka lagi dari riwayat lalu tidak diubah) tidak dicatat dua kali.
  // Entri yang tak terbaca versi ini (dibuat versi aplikasi lain) tidak ikut dipangkas 30 hari: data yang tak bisa dibaca jangan dibuang (SEC-038).
  const lain = bacaTersimpan().filter(entri => entri.id !== id && entri.kasus !== json && (waktu - entri.waktu <= MASA_SIMPAN || !dariJson(entri.kasus).berhasil));
  simpanTersimpan([{ id, waktu, sumber, kasus: json }, ...lain]);
}

/** Catat kasus sebagai entri baru hanya bila isinya belum ada di riwayat (mis. kasus tersimpan dari versi lama). */
export function catatBilaBelumAda(id: string, kasus: Kasus, waktu: number): void {
  const json = keJson(kasus);
  // Entri versi lama dibaca dulu: kasus yang sama tertulis berbeda sesudah dinaikkan versinya.
  const isiSama = (tersimpan: string) => {
    const dibaca = dariJson(tersimpan);
    return dibaca.berhasil && keJson(dibaca.kasus) === json;
  };
  if (!bacaTersimpan().some(entri => entri.kasus === json || isiSama(entri.kasus))) catatRiwayat(id, kasus, waktu, { jenis: 'sendiri' });
}

export const hapusRiwayat = (id?: string): void => simpanTersimpan(id ? bacaTersimpan().filter(entri => entri.id !== id) : []);

export function labelSumber(sumber: SumberRiwayat): string {
  switch (sumber.jenis) {
    case 'sendiri': return t('hitung.skenario_pribadi');
    case 'impor': return t('hitung.impor_file');
    case 'materi': return t('hitung.contoh_materi');
    case 'latihan': return t('hitung.soal_latihan_kode', { kode: sumber.kode });
  }
}

/** Dzawil arham tidak punya kunci peran; disebut di judul hanya yang hidup dan memang mendapat sesuatu. */
function dzawilArhamPenerima(kasus: Kasus): IdOrang[] {
  const { graf } = kasus;
  const hidup = daftarDzawilArham(graf, graf.idPewaris).filter(id => graf.orang[id]!.statusHidup !== 'wafat');
  return hidup.length > 0 && adaJatahDzawilArham(kasus) ? hidup.filter(id => menerima(kasus, id)) : [];
}

/** [sebutan hubungan, banyaknya] */
function hitungPerSebutan({ graf }: Kasus, orang: IdOrang[]): Array<readonly [string, number]> {
  const banyak = new Map<string, number>();
  for (const id of orang) {
    const sebutan = peranDariMayit(graf, graf.idPewaris, id) ?? t('hitung.kerabat');
    banyak.set(sebutan, (banyak.get(sebutan) ?? 0) + 1);
  }
  return [...banyak];
}

/** Kerabat jauh (dzawil arham) tak punya kunci isian baku; judulnya memakai nama yang diisi, bukan "Belum ada ahli waris" (PRK-005). */
function namaKerabat(kasus: Kasus): string {
  const { graf } = kasus;
  return Object.values(graf.orang).filter(orang => orang.id !== graf.idPewaris && !orang.penghubung && orang.nama).map(orang => orang.nama).join(t('hitung.teks'));
}

/** "Istri, 2 Anak perempuan, Ayah" dan "Rp 120.000.000" (atau "Data belum lengkap"). */
export function ringkasKasus(kasus: Kasus): { judul: string; keterangan: string; lengkap: boolean } {
  const isian = hitungIsian(kasus.graf, kasus.graf.idPewaris);
  // [R13-3] janin memegang peran anak/saudara di engine, tetapi kelaminnya belum diketahui: disebut "Janin".
  const adalahJanin = (id: string) => kasus.graf.orang[id]!.statusHidup === 'dalamKandungan';
  const jumlahJanin = Object.values(isian).flat().filter(id => adalahJanin(id!)).length;
  const berperan = [
    ...Object.entries(isian).map(([kunci, daftar]) =>
      [LABEL_SEHARI[kunci as KunciAhliWaris] ?? jenisDari(kunci as KunciAhliWaris)?.label ?? kunci, daftar!.filter(id => !adalahJanin(id)).length] as const),
    [t('hitung.nama.janin'), jumlahJanin] as const,
  ].filter(([, banyak]) => banyak > 0);
  const sebut = (daftar: Array<readonly [string, number]>) =>
    daftar.map(([label, banyak]) => (banyak > 1 ? `${angka(String(banyak))} ${label}` : label)).join(t('hitung.teks'));
  // Tanpa ahli waris berperan: dzawil arham penerima (nama, atau hubungannya bila tak bernama); tanpa mereka, nama yang diisi (PRK-005).
  const jauh = dzawilArhamPenerima(kasus);
  const namaJauh = jauh.flatMap(id => (kasus.graf.orang[id]!.nama ? [[kasus.graf.orang[id]!.nama!, 1] as const] : []));
  const takBernama = hitungPerSebutan(kasus, jauh.filter(id => !kasus.graf.orang[id]!.nama));
  const judul = (berperan.length > 0 ? sebut([...berperan, ...hitungPerSebutan(kasus, jauh)])
    : jauh.length > 0 ? sebut([...namaJauh, ...takBernama]) : namaKerabat(kasus))
    || t('hitung.belum_ada_ahli_waris');
  if (langkahTerjauh(kasus) !== LANGKAH_HASIL) return { judul, keterangan: t('hitung.data_belum_lengkap'), lengkap: false };
  const munasakhat = perluPeriksaCerita(kasus) ? t('hitung.penutup.ada_kondisi_khusus') : '';
  return { judul, keterangan: `${t('hitung.kasusmu_dibagi', { jumlah: formatRupiah(hitungTirkah(kasus.tirkah).jejak.bersih) })}${munasakhat}`, lengkap: true };
}

function bacaTersimpan(): EntriTersimpan[] {
  try {
    const daftar: unknown = JSON.parse(localStorage.getItem(KUNCI_RIWAYAT) ?? '[]');
    return Array.isArray(daftar) ? daftar : [];
  } catch {
    return [];
  }
}

function simpanTersimpan(daftar: EntriTersimpan[]): void {
  try {
    localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(daftar));
  } catch {
    // Mode privat / penyimpanan penuh: riwayat tidak disimpan, aplikasi tetap jalan, pengguna diberi tahu.
    laporPenyimpananPenuh();
  }
}

/** "baru saja", "5 menit lalu", "kemarin", atau tanggal; hanya untuk tampilan. */
export function waktuRelatif(waktu: number, sekarang: number): string {
  const menit = Math.floor((sekarang - waktu) / 60_000);
  if (menit < 1) return t('hitung.baru_saja');
  // Bahasa Arab: format bawaan Intl dengan angka Arab (٠١٢).
  const lokal = bahasaArab() ? 'ar-u-nu-arab' : 'id';
  const rtf = new Intl.RelativeTimeFormat(lokal, { numeric: 'auto' });
  if (menit < 60) return rtf.format(-menit, 'minute');
  if (menit < 60 * 24) return rtf.format(-Math.round(menit / 60), 'hour');
  if (menit < 60 * 24 * 7) return rtf.format(-Math.round(menit / (60 * 24)), 'day');
  return new Date(waktu).toLocaleDateString(bahasaArab() ? 'ar-u-nu-arab' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
