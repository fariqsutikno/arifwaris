import { expect, test } from 'vitest';
import type { KejadianPercobaan } from '@waris/latihan';
import { keKiriman } from '../akun/kiriman';

const dasar = { id: 'a', idSesiSoal: 's', soalId: 'K-01', revisiSoal: 'r', jenisSoal: 'tabel', mode: 'latihan', konteks: { jenis: 'mandiri' }, aksi: 'periksa',
  isian: null, jangkar: null, hasilKolom: null, benarSemua: true, dimulaiPada: '2026-12-15T00:00:00Z', versi: { engine: 'x', ruleset: 'syafii', madzhab: 'bawaan', kunci: '' } } as unknown as KejadianPercobaan;

test('detikAktif ikut dikirim bila ada, tidak muncul bila tidak ada', () => {
  expect(keKiriman({ ...dasar, detikAktif: 252 }).detikAktif).toBe(252);
  expect('detikAktif' in keKiriman(dasar)).toBe(false);
});
