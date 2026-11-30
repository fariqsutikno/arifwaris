// Satu-satunya modul yang menyentuh database untuk `pnpm amin:kb --upsert`: mengisi tabel kb_potongan lewat service role
// dan menghapus baris yang sudah tak ada di KB. Kolom `madzhab` ditambah migrasi F1 (PR amin-f1-migrasi).
import { createClient } from '@supabase/supabase-js';
import type { PotonganKb } from './potong';

/** Potongan + kolom pencarian turunan (akar kata, pertanyaan contoh dipisah baris); bukan bagian isi KB. */
export type PotonganSiapIsi = PotonganKb & { akar: string; pertanyaan_contoh: string };

const UKURAN_BATCH = 100;

export const idKedaluwarsa = (ada: readonly string[], baru: readonly Pick<PotonganKb, 'id'>[]): string[] => {
  const dipakai = new Set(baru.map(p => p.id));
  return ada.filter(id => !dipakai.has(id));
};

export async function isiKbPotongan(url: string, kunciServis: string, potongan: readonly PotonganSiapIsi[]): Promise<{ diisi: number; dihapus: number }> {
  const klien = createClient(url, kunciServis, { auth: { persistSession: false } });
  for (let i = 0; i < potongan.length; i += UKURAN_BATCH) {
    const { error } = await klien.from('kb_potongan').upsert(potongan.slice(i, i + UKURAN_BATCH));
    if (error) throw new Error(`upsert kb_potongan gagal: ${error.message}`);
  }
  const { data, error: galatBaca } = await klien.from('kb_potongan').select('id');
  if (galatBaca) throw new Error(`membaca id kb_potongan gagal: ${galatBaca.message}`);
  const usang = idKedaluwarsa((data ?? []).map(b => b.id as string), potongan);
  for (let i = 0; i < usang.length; i += UKURAN_BATCH) {
    const { error } = await klien.from('kb_potongan').delete().in('id', usang.slice(i, i + UKURAN_BATCH));
    if (error) throw new Error(`hapus baris usang gagal: ${error.message}`);
  }
  return { diisi: potongan.length, dihapus: usang.length };
}
