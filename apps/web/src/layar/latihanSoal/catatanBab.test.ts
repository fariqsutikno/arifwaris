import { describe, expect, it } from 'vitest';
import type { RekapLatihanServer } from '@waris/data';
import { catatanBab, soalTerakhirBab } from './catatanBab';
import type { BarisHitung, BarisRiwayat } from './riwayat';

const hitung = (kode: string, lebih: Partial<BarisHitung> = {}): BarisHitung =>
  ({ jenis: 'hitung', kode, modul: [3], tingkat: 'dasar', hasil: 'mandiri', detik: 100, waktu: 1000, rekor: false, ...lebih });

describe('catatan hitung per tingkat dari baris riwayat (tamu)', () => {
  const baris: BarisRiwayat[] = [
    hitung('a', { detik: 120, waktu: 5 }), hitung('b', { detik: 60, waktu: 4 }), hitung('c', { hasil: 'petunjuk', detik: 30, waktu: 3 }),
    hitung('d', { hasil: 'belum', detik: 10, waktu: 2 }), hitung('e', { tingkat: 'menengah', hasil: 'dibuka', waktu: 1 }),
    hitung('lain', { modul: [4] }),
  ];
  const { hitung: tabel } = catatanBab(3, baris, null);
  it('dicoba = selesai apa pun hasilnya (belum selesai tidak); mandiri terpisah', () => {
    expect(tabel[0]).toMatchObject({ tingkat: 'dasar', dicoba: 3, mandiri: 2 });
    expect(tabel[1]).toMatchObject({ tingkat: 'menengah', dicoba: 1, mandiri: 0, waktu: null });
    expect(tabel[2]).toMatchObject({ tingkat: 'sulit', dicoba: 0, mandiri: 0 });
  });
  it('rekor dan rata-rata hanya dari soal mandiri bertanda waktu; petunjuk tidak ikut', () => {
    expect(tabel[0]!.waktu).toEqual({ rekor: 60, rata: 90, dari: 2 });
  });
});

describe('catatan dari rekap server (akun)', () => {
  const server: RekapLatihanServer = {
    perModul: [{ modul: 3, selesai: 9, mandiri: { dasar: 5, menengah: 1, sulit: 0 }, dicoba: { dasar: 6, menengah: 3, sulit: 0 }, kuisTerbaik: 80, kuisJumlah: 2, terakhirPada: null }],
    rekor: [{ modul: 3, tingkat: 'dasar', rekor: 44, rata: 70, dari: 5 }], perTingkat: [], perHari: [], capaianBab: [],
  };
  it('jumlah dan rekor dari server, bukan dari halaman riwayat yang termuat', () => {
    const { hitung: tabel } = catatanBab(3, [], server);
    expect(tabel[0]).toEqual({ tingkat: 'dasar', dicoba: 6, mandiri: 5, waktu: { rekor: 44, rata: 70, dari: 5 } });
    expect(tabel[1]).toMatchObject({ dicoba: 3, mandiri: 1, waktu: null });
  });
  it('bab yang tak ada di server: nol', () => expect(catatanBab(9, [], server).hitung.every(baris => baris.dicoba === 0)).toBe(true));
});

describe('soalTerakhirBab: titik hasil', () => {
  it('paling banyak 5 soal selesai terakhir, urut lama → baru, dengan jumlah tanpa petunjuk', () => {
    const baris = Array.from({ length: 7 }, (_, n) => hitung(`s${n}`, { waktu: n, hasil: n % 2 ? 'petunjuk' : 'mandiri' }));
    baris.push(hitung('blm', { hasil: 'belum', waktu: 99 }));
    const { hasil, tanpaPetunjuk } = soalTerakhirBab(3, baris);
    expect(hasil).toEqual(['mandiri', 'petunjuk', 'mandiri', 'petunjuk', 'mandiri']);
    expect(tanpaPetunjuk).toBe(3);
  });
  it('kosong bila belum ada yang selesai', () => expect(soalTerakhirBab(3, [])).toEqual({ hasil: [], tanpaPetunjuk: 0 }));
});
