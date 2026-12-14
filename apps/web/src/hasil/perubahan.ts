// "Apa yang berubah": membandingkan hasil kasus yang sama sebelum dan sesudah susunan keluarga atau harta diubah
// (saran reviewer W-02; kemampuan ke-2 "laboratorium": melihat apa yang berubah). Murni: tanpa I/O, tanpa aturan fikih;
// semua angka sudah dihitung engine dan datang lewat ringkas().
import type { Kasus } from '../kasus';
import type { RingkasanHasil } from './ringkasan';
import { pecahanTeks } from './ringkasan';

export interface PotretBagian {
  penerima: Array<{ id: string; nama: string; bagian: string; nominal: bigint }>;
  terhalang: Array<{ id: string; nama: string; alasan: string }>;
}

export type PerubahanBagian =
  | { jenis: 'berubah'; nama: string; lama: string; baru: string; selisih: bigint }
  | { jenis: 'baru'; nama: string; baru: string; nominal: bigint }
  | { jenis: 'terhalang'; nama: string; lama: string; alasan: string }
  | { jenis: 'dihapus'; nama: string; lama: string };

export const potretDari = (ringkasan: RingkasanHasil): PotretBagian => ({
  penerima: ringkasan.penerima.map(({ id, nama, saham, nominal }) => ({ id, nama, bagian: pecahanTeks(saham, ringkasan.penyebut, 'sederhana'), nominal })),
  terhalang: ringkasan.terhalang.map(({ id, nama, alasan }) => ({ id, nama, alasan })),
});

export function bandingkanBagian(sebelum: PotretBagian, sesudah: PotretBagian): PerubahanBagian[] {
  const perubahan: PerubahanBagian[] = [];
  for (const lama of sebelum.penerima) {
    const baru = sesudah.penerima.find(orang => orang.id === lama.id);
    if (baru) {
      if (baru.bagian !== lama.bagian || baru.nominal !== lama.nominal) {
        perubahan.push({ jenis: 'berubah', nama: baru.nama, lama: lama.bagian, baru: baru.bagian, selisih: baru.nominal - lama.nominal });
      }
      continue;
    }
    const halang = sesudah.terhalang.find(orang => orang.id === lama.id);
    perubahan.push(halang ? { jenis: 'terhalang', nama: lama.nama, lama: lama.bagian, alasan: halang.alasan } : { jenis: 'dihapus', nama: lama.nama, lama: lama.bagian });
  }
  for (const baru of sesudah.penerima) {
    if (!sebelum.penerima.some(orang => orang.id === baru.id)) perubahan.push({ jenis: 'baru', nama: baru.nama, baru: baru.bagian, nominal: baru.nominal });
  }
  return perubahan;
}

// Ingatan satu kasus di memori halaman: hasil Hasil dibuka ulang setelah "Ubah", jadi perbandingan harus selamat dari pemasangan ulang
// layarnya. Tidak disimpan ke penyimpanan: muat ulang halaman = mulai bersih, dan data kasus tidak ikut tertinggal di perangkat lain.
let ingatan: { kunci: string; sekarang: string; potret: PotretBagian; perubahan: PerubahanBagian[]; kasus?: Kasus | undefined; sebelum?: Kasus | undefined } | undefined;

const kunciPotret = (potret: PotretBagian): string =>
  JSON.stringify(potret, (_nama, nilai: unknown) => (typeof nilai === 'bigint' ? `${nilai}n` : nilai));

/** Idempoten: dipanggil tiap render dengan hasil yang sama mengembalikan daftar perubahan yang sama. */
export function amatiHasil(kunciKasus: string, potret: PotretBagian, kasus?: Kasus): PerubahanBagian[] {
  const kunci = kunciPotret(potret);
  if (!ingatan || ingatan.kunci !== kunciKasus) ingatan = { kunci: kunciKasus, sekarang: kunci, potret, perubahan: [], kasus };
  else if (ingatan.sekarang !== kunci) ingatan = { kunci: kunciKasus, sekarang: kunci, potret, perubahan: bandingkanBagian(ingatan.potret, potret), kasus, sebelum: ingatan.kasus };
  return ingatan.perubahan;
}

/** Susunan kasus sebelum perubahan yang sedang ditampilkan panel; kosong bila tak ada perubahan atau kasusnya tak diingat. */
export const kasusSebelumnya = (): Kasus | undefined => (ingatan && ingatan.perubahan.length > 0 ? ingatan.sebelum : undefined);

export function tutupPerubahan(): void {
  if (ingatan) ingatan = { ...ingatan, perubahan: [] };
}
