import type { SupabaseClient } from '@supabase/supabase-js';
import { expect, test } from 'vitest';
import { buatAminSupabase } from '../supabase/amin.js';

const permintaan = { pertanyaan: 'q', kartu: { halaman: 'umum' as const, judul: 'B', rute: 'beranda' } };
const klienGalat = (status: number, badan?: unknown) => ({
  functions: { invoke: async () => ({ data: null, error: { context: { status, json: async () => { if (badan === undefined) throw new Error('bukan json'); return badan; } } } }) },
}) as unknown as SupabaseClient;

test('tanyaAmin: 401 dari gateway (tanpa badan fungsi) = BELUM_MASUK; galat lain tanpa badan = GAGAL_AI', async () => {
  expect(await buatAminSupabase(klienGalat(401)).tanyaAmin(permintaan)).toEqual({ ok: false, galat: 'BELUM_MASUK' });
  expect(await buatAminSupabase(klienGalat(500)).tanyaAmin(permintaan)).toEqual({ ok: false, galat: 'GAGAL_AI' });
});

test('tanyaAmin: badan ok:false dari fungsi dipakai apa adanya (KOIN_HABIS membawa terisiPada)', async () => {
  const badan = { ok: false, galat: 'KOIN_HABIS', terisiPada: '2026-12-02T17:00:00.000Z', saldo: 0 };
  expect(await buatAminSupabase(klienGalat(402, badan)).tanyaAmin(permintaan)).toEqual(badan);
});
