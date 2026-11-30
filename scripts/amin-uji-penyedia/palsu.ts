// Penyedia palsu untuk `--palsu`: membuktikan skrip (saringan, pemeriksa, ulang, laporan) jalan tanpa kunci dan tanpa jaringan.
// Jawabannya sengaja generik; satu pola (pertanyaan berisi "Rp") dijawab salah dulu supaya jalur "ditolak lalu diulang" teruji.
import { FRASA_TAK_ADA } from '../../supabase/functions/amin/logika';
import type { Tanya } from './uji';

const KARAKTER_PER_TOKEN = 4;
const LATENSI_DASAR_MS = 200;
const POLA_LUAR = /resep|presiden/i;
const POLA_AHLI = /fatwa|tidak mau membagi|membagi hartanya|berwasiat|utang/i;
const POLA_BELAJAR = /belajar|pelajari|hafal/i;
const POLA_NOMINAL = /Rp\s*\d/;

const taksirToken = (teks: string) => Math.ceil(teks.length / KARAKTER_PER_TOKEN);

export const tanyaPalsu: Tanya = async pesan => {
  const sistem = pesan[0]?.content ?? '';
  const diulang = (pesan.at(-1)?.content ?? '').startsWith('Jawabanmu ditolak');
  const pertanyaan = [...pesan].reverse().map(p => /<pertanyaan>([\s\S]*?)<\/pertanyaan>/.exec(p.content)?.[1]).find(Boolean) ?? '';

  let isi: Record<string, unknown>;
  if (POLA_LUAR.test(pertanyaan)) isi = { cakupan: 'luar' };
  else if (POLA_NOMINAL.test(pertanyaan) && !diulang) isi = { cakupan: 'waris', jawaban: 'Masing-masing dapat Rp 40.000.000.', rujukan: [] };
  else {
    const adaDalil = /<dalil>\s*⟦0⟧/.test(sistem);   // skema di instruksi juga memuat contoh ⟦0⟧, jadi cari isi blok dalil
    const cakupan = POLA_BELAJAR.test(pertanyaan) ? 'belajar' : sistem.includes('<fitur ') && /aplikasi|koin|mode|tautan/i.test(pertanyaan) ? 'aplikasi' : 'waris';
    isi = {
      cakupan,
      jawaban: adaDalil || cakupan !== 'waris' ? 'Ini jawaban palsu untuk menguji skrip.' : `Ini jawaban palsu: ${FRASA_TAK_ADA}.`,
      rujukan: adaDalil && cakupan === 'waris' ? ['⟦0⟧'] : [],
      perluAhli: POLA_AHLI.test(pertanyaan) ? 'lainnya' : null,
    };
  }
  const teks = JSON.stringify(isi);
  return { ok: true, teks, masuk: taksirToken(pesan.map(p => p.content).join('')), keluar: taksirToken(teks), ms: LATENSI_DASAR_MS + teks.length };
};
