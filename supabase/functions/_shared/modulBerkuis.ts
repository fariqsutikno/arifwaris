// Modul yang punya kuis terbit, dibaca dari ketersediaan (P1). Dipakai catat-percobaan (capaian) dan soal-hari-ini (tingkat bab).
// MODUL_DARI_BAB_KB datang dari bundel penilai.js milik catat-percobaan, jadi dilewatkan sebagai argumen.
// deno-lint-ignore no-explicit-any
type KlienServis = any;

export async function modulBerkuis(servis: KlienServis, modulDariBab: Record<number, number>): Promise<Set<number>> {
  const { data, error } = await servis.from('entri_konten')
    .select('revisi_terbit:revisi!entri_konten_revisi_terbit_id_fkey(isi)').eq('jenis', 'soal_kuis').not('revisi_terbit_id', 'is', null);
  if (error) throw new Error(error.message);
  const modul = new Set<number>();
  for (const baris of data as Array<{ revisi_terbit: { isi: { bab?: number } } | null }>) {
    const bab = baris.revisi_terbit?.isi?.bab;
    const asal = typeof bab === 'number' ? modulDariBab[bab] : undefined;
    if (asal !== undefined) modul.add(asal);
  }
  return modul;
}

