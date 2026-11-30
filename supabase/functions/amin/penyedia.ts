// Satu-satunya tempat AMIN memanggil penyedia AI (format OpenAI chat completions). Menerima daftar kandidat dari
// bacaPenyedia (secret AMIN_PENYEDIA); mencoba berurutan sampai satu menjawab. `ambil` dan jam disuntik: uji memakai penyedia palsu.
// Kunci dan isi percakapan tidak pernah dicatat di log; hanya nama model dan status HTTP.
import type { PesanChat, Penyedia } from './logika.ts';

export type HasilAi = { ok: true; teks: string; masuk: number | null; keluar: number | null } | { ok: false };
const BATAS_WAKTU_PANGGILAN_MS = 30_000;
export const TENGGAT_TOTAL_MS = 60_000;      // seluruh satu jawaban (panggilan, ulangan, panggilan ke-2)
export const SISA_WAKTU_MIN_MS = 10_000;     // sisa lebih kecil dari ini: tak memulai panggilan baru
export const TOKEN_KELUAR_MAKS = 800;        // jawaban ≤ 120 kata + JSON; mencegah keluaran liar yang mahal

interface OpsiPanggilan { ambil?: typeof fetch; tenggatMs?: number }

export async function panggilPenyedia(daftar: readonly Penyedia[], pesan: readonly PesanChat[], suhu: number, opsi: OpsiPanggilan = {}): Promise<HasilAi> {
  const { ambil = fetch, tenggatMs = TENGGAT_TOTAL_MS } = opsi;
  const tenggat = AbortSignal.timeout(tenggatMs);
  for (const { url, kunci, model } of daftar) {
    if (tenggat.aborted) break;
    try {
      const respons = await ambil(`${url}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${kunci}` },
        body: JSON.stringify({ model, messages: pesan, temperature: suhu, max_tokens: TOKEN_KELUAR_MAKS, response_format: { type: 'json_object' } }),
        signal: AbortSignal.any([tenggat, AbortSignal.timeout(BATAS_WAKTU_PANGGILAN_MS)]),
      });
      const json = (respons.ok ? await respons.json().catch(() => null) : null) as { choices?: { message?: { content?: unknown } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } } | null;
      const isi = json?.choices?.[0]?.message?.content;
      if (typeof isi === 'string' && isi.trim()) {
        return { ok: true, teks: isi, masuk: json?.usage?.prompt_tokens ?? null, keluar: json?.usage?.completion_tokens ?? null };
      }
      console.warn('amin: penyedia gagal, coba berikutnya', model, respons.status);
    } catch {
      console.warn('amin: penyedia tak terjangkau atau kehabisan waktu, coba berikutnya', model);
    }
  }
  return { ok: false };
}

// Pemanggil untuk satu permintaan: satu tenggat total dibagi semua panggilan jawaban itu. Jam disuntik (uji).
export function buatPemanggil(daftar: readonly Penyedia[], opsi: { ambil?: typeof fetch; sekarang?: () => number; tenggatTotalMs?: number } = {}) {
  const { sekarang = Date.now, tenggatTotalMs = TENGGAT_TOTAL_MS } = opsi;
  const mulai = sekarang();
  return async (pesan: readonly PesanChat[], suhu: number): Promise<HasilAi> => {
    const sisa = tenggatTotalMs - (sekarang() - mulai);
    if (sisa < SISA_WAKTU_MIN_MS) return { ok: false };
    return panggilPenyedia(daftar, pesan, suhu, { ...(opsi.ambil ? { ambil: opsi.ambil } : {}), tenggatMs: sisa });
  };
}
