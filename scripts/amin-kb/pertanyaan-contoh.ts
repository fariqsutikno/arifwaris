// Pertanyaan contoh per potongan KB (AMIN, pencarian tingkat B): 5-10 pertanyaan gaya awam per potongan yang ikut diindeks
// (kolom kb_potongan.pertanyaan_contoh) supaya "orang hilang" menemukan potongan bab Mafqud walau kata itu tak ada di isinya.
// Hanya untuk PERINGKAT pencarian: tidak pernah dikirim ke AI atau ditampilkan, jadi bukan sumber hukum dan tak memuat fikih.
// Modul murni: hash, validasi keluaran penyedia, dan pelengkapan berkas JSON dengan `tanya` yang disuntik (penyedia atau palsu).
// Berkas JSON (`pertanyaan-contoh.json`) ditinjau di repo; entri hanya dipakai bila hash potongan masih sama (potongan berubah = usang).
import { createHash } from 'node:crypto';
import type { PotonganKb } from './potong';

export const BERKAS_CONTOH = new URL('./pertanyaan-contoh.json', import.meta.url);
export const PERTANYAAN_MIN = 3;           // di bawah ini keluaran dianggap gagal
export const PERTANYAAN_MAKS = 10;
export const PANJANG_PERTANYAAN_MAKS = 200;
export const ISI_MIN_KARAKTER = 80;        // potongan lebih pendek (kepala bab) tak layak ditanyai
export const ISI_KIRIM_MAKS_KARAKTER = 3000;

export type SumberContoh = 'draf-claude' | 'palsu' | `penyedia:${string}`;
export interface EntriContoh { sumber: SumberContoh; hash: string; ditinjau: boolean; pertanyaan: string[] }
export interface BerkasContoh { catatan: string; entri: Record<string, EntriContoh> }
export type Tanya = (pesan: { role: 'system' | 'user'; content: string }[]) => Promise<{ ok: true; teks: string; model: string } | { ok: false }>;

export const CATATAN_BERKAS = 'Pertanyaan contoh hanya untuk peringkat pencarian (tidak dikirim ke AI/pengguna). sumber "draf-claude" = ditulis Claude dari isi potongan, BUKAN keluaran penyedia; "palsu" = uji alur, tidak dipakai; ditinjau=false = belum dibaca pemilik. Hash = judul+isi; potongan berubah = entri usang dan diabaikan.';

export const hashPotongan = (p: Pick<PotonganKb, 'judul' | 'isi'>): string => createHash('sha1').update(`${p.judul}\n${p.isi}`).digest('hex').slice(0, 12);

/** Pertanyaan yang boleh diindeks: entri ada, hash cocok, dan bukan palsu. Dipakai amin:kb --keluar/--upsert. */
export const contohDipakai = (p: PotonganKb, berkas: BerkasContoh): string[] => {
  const entri = berkas.entri[p.id];
  return entri && entri.hash === hashPotongan(p) && entri.sumber !== 'palsu' ? entri.pertanyaan : [];
};

export function bacaPertanyaanContoh(teks: string): string[] | null {
  let json: unknown;
  try { json = JSON.parse(teks); } catch { return null; }
  const mentah = (json as { pertanyaan?: unknown } | null)?.pertanyaan;
  if (!Array.isArray(mentah)) return null;
  const bersih = mentah.filter((x): x is string => typeof x === 'string').map(x => x.replace(/\s+/g, ' ').trim())
    .filter(x => x.length >= 8 && x.length <= PANJANG_PERTANYAAN_MAKS);
  const unik = bersih.filter((x, i) => bersih.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i).slice(0, PERTANYAAN_MAKS);
  return unik.length >= PERTANYAAN_MIN ? unik : null;
}

export const susunPesanContoh = (p: Pick<PotonganKb, 'judul' | 'isi'>) => [
  { role: 'system' as const, content: `Kamu menulis pertanyaan contoh untuk mesin pencari di aplikasi belajar waris Islam. Diberi satu potongan dokumen, tulis ${PERTANYAAN_MIN + 2} sampai ${PERTANYAAN_MAKS} pertanyaan singkat dalam bahasa Indonesia sehari-hari yang jawabannya ada di potongan itu: sebagian bergaya awam tanpa istilah Arab ("ayah meninggal, siapa dapat?"), sebagian memakai istilah di potongan. Jangan menambah fakta, jangan menyalin kalimat, tanpa nomor. Keluaran JSON saja: {"pertanyaan": ["...", "..."]}.` },
  { role: 'user' as const, content: `Judul: ${p.judul}\n\n${p.isi.slice(0, ISI_KIRIM_MAKS_KARAKTER)}` },
];

/** Penyedia palsu untuk `--palsu` dan uji: judul diubah jadi pertanyaan generik; alur yang sama dengan penyedia asli. */
export const tanyaPalsu: Tanya = async pesan => {
  const judul = /^Judul: (.*)$/m.exec(pesan.at(-1)?.content ?? '')?.[1]?.replace(/^[\d.a-z]+\s+/, '') ?? 'topik ini';
  return { ok: true, model: 'palsu', teks: JSON.stringify({ pertanyaan: [`Apa itu ${judul}?`, `Jelaskan ${judul}`, `Bagaimana ${judul}?`] }) };
};

export interface OpsiLengkapi { palsu: boolean; maks: number; ulang: boolean; awalanId?: string }

/** Potongan yang perlu dibuatkan: tanpa entri, entri usang, atau (mode asli) entri palsu; `ulang` = juga entri penyedia. Draf Claude tak ditimpa. */
export function butuhContoh(potongan: readonly PotonganKb[], berkas: BerkasContoh, { palsu, ulang, awalanId }: Pick<OpsiLengkapi, 'palsu' | 'ulang' | 'awalanId'>): PotonganKb[] {
  return potongan.filter(p => {
    if (p.isi.length < ISI_MIN_KARAKTER || (awalanId && !p.id.startsWith(awalanId))) return false;
    const entri = berkas.entri[p.id];
    if (!entri || entri.hash !== hashPotongan(p)) return true;
    if (palsu) return false;
    return entri.sumber === 'palsu' || (ulang && entri.sumber.startsWith('penyedia:'));
  });
}

export async function lengkapiContoh(potongan: readonly PotonganKb[], berkas: BerkasContoh, tanya: Tanya, opsi: OpsiLengkapi): Promise<{ berkas: BerkasContoh; gagal: string[] }> {
  const entri = { ...berkas.entri };
  const gagal: string[] = [];
  for (const p of butuhContoh(potongan, berkas, opsi).slice(0, opsi.maks)) {
    const jawaban = await tanya(susunPesanContoh(p));
    const pertanyaan = jawaban.ok ? bacaPertanyaanContoh(jawaban.teks) : null;
    if (!jawaban.ok || !pertanyaan) { gagal.push(p.id); continue; }
    entri[p.id] = { sumber: opsi.palsu ? 'palsu' : `penyedia:${jawaban.model}`, hash: hashPotongan(p), ditinjau: false, pertanyaan };
  }
  return { berkas: { catatan: CATATAN_BERKAS, entri }, gagal };
}

export function hitungContoh(potongan: readonly PotonganKb[], berkas: BerkasContoh): { dipakai: number; usang: number; belum: number } {
  const hitung = { dipakai: 0, usang: 0, belum: 0 };
  for (const p of potongan) {
    if (contohDipakai(p, berkas).length) hitung.dipakai++;
    else if (berkas.entri[p.id] && berkas.entri[p.id]!.sumber !== 'palsu') hitung.usang++;
    else hitung.belum++;
  }
  return hitung;
}
