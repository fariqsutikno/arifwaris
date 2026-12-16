import { expect, test } from 'vitest';
import { keBarisRiwayatLatihan, keRekapLatihan } from '../supabase/peta.js';

test('rekap_latihan_saya dipetakan ke camelCase; kuis kosong jadi null/0', () => {
  const rekap = keRekapLatihan({
    per_modul: [{ modul: 3, selesai: 4, mandiri: { dasar: 3, menengah: 1, sulit: 0 }, dicoba: { dasar: 3, menengah: 1, sulit: 0 }, kuis_terbaik: null, kuis_jumlah: 0, terakhir_pada: '2026-12-10T00:00:00Z' }],
    rekor: [{ modul: 3, tingkat: 'dasar', rekor: 90, rata: 120, dari: 3 }],
    capaian_bab: [{ modul: 3, tingkat: 2, dicapai_pada: '2026-12-10T00:00:00Z' }],
  });
  expect(rekap.perModul[0]).toMatchObject({ modul: 3, selesai: 4, kuisTerbaik: null, kuisJumlah: 0, terakhirPada: '2026-12-10T00:00:00Z' });
  expect(rekap.rekor[0]).toEqual({ modul: 3, tingkat: 'dasar', rekor: 90, rata: 120, dari: 3 });
  expect(rekap.capaianBab).toEqual([{ modul: 3, tingkat: 2, dicapaiPada: '2026-12-10T00:00:00Z' }]);
  expect(keRekapLatihan({}).perModul).toEqual([]);
});

test('baris riwayat: hitung belum selesai (predikat null) dan sesi kuis', () => {
  expect(keBarisRiwayatLatihan({ jenis: 'hitung', soal_id: 'G1-A', modul: [3, 4], tingkat: 'dasar', predikat: null, detik_aktif: null, waktu: 'w' }))
    .toEqual({ jenis: 'hitung', soalId: 'G1-A', modul: [3, 4], tingkat: 'dasar', predikat: null, detikAktif: null, waktu: 'w', jumlahSoal: null, persen: null });
  expect(keBarisRiwayatLatihan({ jenis: 'kuis', soal_id: 'u1', modul: [3], jumlah_soal: 5, persen: 80, waktu: 'w' }))
    .toMatchObject({ jenis: 'kuis', soalId: 'u1', jumlahSoal: 5, persen: 80, tingkat: null });
});
