// @vitest-environment jsdom
// T098b: jawaban kuis tersimpan berpindah dari nomor pilihan (urutan lama) ke kode pilihan.
import { beforeEach, describe, expect, it } from 'vitest';
import { indeksPilihanBerkode, kodePilihan } from '@waris/content';
import { bacaAntrean } from '../akun/antrean';
import { kodeJawaban } from '../jawabanKuis';
import indeksLama from '../indeksLamaKuis.json';
import { bacaSesiKuisSelesai, bacaSesiKuisTertunda } from '../layar/latihanSoal/sesiKuisLokal';
import { migrasiJawabanKuis } from '../migrasiJawaban';
import { bacaProgresLatihan } from '../progres';
import { daftarPelajaran, daftarSoalKuis } from '../konten/sumber';

const semuaSoalMateri = () => {
  const temuan: Array<{ kode: string; indeksBenar: number; pilihan: Parameters<typeof kodePilihan>[0][] }> = [];
  const jalan = (nilai: unknown): void => {
    if (!nilai || typeof nilai !== 'object') return;
    const blok = nilai as { jenis?: string; soal?: (typeof temuan)[number] };
    if (blok.jenis === 'soal' && blok.soal) temuan.push(blok.soal);
    else Object.values(nilai).forEach(jalan);
  };
  jalan(daftarPelajaran());
  return temuan;
};
const simpan = (kunci: string, nilai: unknown) => localStorage.setItem(`arif-waris:${kunci}`, JSON.stringify(nilai));

describe('konversi jawaban kuis lama', () => {
  beforeEach(() => localStorage.clear());

  it('setiap kode di tabel urutan lama masih menunjuk pilihan soal pelajaran yang ada', () => {
    const soal = new Map(semuaSoalMateri().map(isi => [isi.kode, isi]));
    for (const [kode, daftar] of Object.entries(indeksLama)) {
      for (const lama of daftar) expect(indeksPilihanBerkode(soal.get(kode)!, lama), kode).toBeDefined();
    }
  });

  it('nomor lama soal pelajaran menunjuk teks yang sama walau urutannya sudah diacak', () => {
    // K-1.1-3 sebelum pengacakan: pilihan pertama = "Tidak ada yang keliru …"; sekarang di urutan kedua.
    const soal = semuaSoalMateri().find(isi => isi.kode === 'K-1.1-3')!;
    expect(indeksPilihanBerkode(soal, kodeJawaban('K-1.1-3', 0))).toBe(1);
  });

  it('soal yang urutannya tidak berubah memakai soal terpasang; yang tak dikenal null', () => {
    const soal = daftarSoalKuis()[0]!;
    expect(kodeJawaban(soal.kode, 1)).toBe(kodePilihan(soal.pilihan[1]!));
    expect(kodeJawaban('K-tak-ada', 0)).toBeNull();
  });

  it('progres, sesi selesai, sesi tertunda, dan antrean luring dikonversi; diulang tidak berubah', () => {
    const [satu, dua] = daftarSoalKuis() as [ReturnType<typeof daftarSoalKuis>[number], ReturnType<typeof daftarSoalKuis>[number]];
    const kode = kodePilihan(satu.pilihan[1]!);
    const latihan = { soalSlug: satu.kode, jenis: 'kuis', benar: false, jawabanTerakhir: 1, jumlahCoba: 1, diubahPada: '2026-12-01T00:00:00Z' };
    simpan('progres-latihan', { [`kuis:${satu.kode}`]: latihan });
    simpan('sesi-kuis-selesai', [{ id: 's', paket: 'acak', jawaban: [{ kode: satu.kode, pilihan: 1 }, { kode: dua.kode, pilihan: null }] }]);
    simpan('sesi-kuis-tertunda', [{ idSesi: 't', paket: 'acak', kodeSoal: [satu.kode, dua.kode], pilihan: [1, null] }]);
    simpan('antrean', [
      { tabel: 'latihan', baris: latihan },
      { tabel: 'kegiatan', baris: { id: 'k', jenis: 'kuis', slug: satu.kode, benar: false, indeksPilihan: 1 } },
    ]);
    migrasiJawabanKuis();
    migrasiJawabanKuis();
    expect(bacaProgresLatihan('kuis')[satu.kode]!.jawabanTerakhir).toBe(kode);
    expect(bacaSesiKuisSelesai()[0]!.jawaban.map(isi => isi.pilihan)).toEqual([kode, null]);
    expect(bacaSesiKuisTertunda()[0]!.pilihan).toEqual([kode, null]);
    expect(bacaAntrean()).toEqual([
      { tabel: 'latihan', baris: { ...latihan, jawabanTerakhir: kode } },
      { tabel: 'kegiatan', baris: { id: 'k', jenis: 'kuis', slug: satu.kode, benar: false, kodePilihan: kode } },
    ]);
  });
});
