import { beforeEach, expect, test } from 'vitest';
import { bacaSesiKuisSelesai, bacaSesiKuisTertunda, catatSesiKuisSelesai, hapusSesiKuisTertunda, simpanSesiKuisTertunda, type SesiKuisSelesai } from './sesiKuisLokal';

beforeEach(() => localStorage.clear());
const sesi = (id: string, selesai: number): SesiKuisSelesai => ({ id, paket: 'bab-4', modulTerkunci: 3, mode: 'langsung', jumlah: 2, benar: 1, selesai, jawaban: [{ kode: 'K-1', pilihan: 'p0' }, { kode: 'K-2', pilihan: null }] });

test('sesi selesai tersimpan, terbaru dulu, dan dibatasi jumlahnya', () => {
  for (let urutan = 0; urutan < 60; urutan++) catatSesiKuisSelesai(sesi(`s${urutan}`, urutan));
  const semua = bacaSesiKuisSelesai();
  expect(semua).toHaveLength(50);
  expect(semua[0]!.id).toBe('s59');
});

test('sesi tertunda: simpan, baca, hapus; satu paket satu sesi', () => {
  expect(bacaSesiKuisTertunda()).toEqual([]);
  simpanSesiKuisTertunda({ idSesi: 'u', paket: 'bab-4', modulTerkunci: 3, mode: 'akhir', akun: true, kodeSoal: ['K-1', 'K-2'], pilihan: ['p1', null], posisi: 1, diubahPada: 5 });
  simpanSesiKuisTertunda({ idSesi: 'u', paket: 'bab-4', modulTerkunci: 3, mode: 'akhir', akun: true, kodeSoal: ['K-1', 'K-2'], pilihan: ['p1', 'p0'], posisi: 1, diubahPada: 9 });
  expect(bacaSesiKuisTertunda()).toHaveLength(1);
  expect(bacaSesiKuisTertunda()[0]!.pilihan).toEqual(['p1', 'p0']);
  hapusSesiKuisTertunda('bab-4');
  expect(bacaSesiKuisTertunda()).toEqual([]);
});

test('data rusak dibaca sebagai kosong', () => {
  localStorage.setItem('arif-waris:sesi-kuis-selesai', '{bukan json');
  localStorage.setItem('arif-waris:sesi-kuis-tertunda', '"x"');
  expect(bacaSesiKuisSelesai()).toEqual([]);
  expect(bacaSesiKuisTertunda()).toEqual([]);
});
