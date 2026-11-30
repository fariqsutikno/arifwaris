// Satu-satunya tempat AMIN memanggil penyedia AI (format OpenAI chat completions). Menerima daftar kandidat dari
// bacaPenyedia (secret AMIN_PENYEDIA); mencoba berurutan sampai satu menjawab. `ambil` disuntik: uji memakai penyedia palsu.
// Kunci dan isi percakapan tidak pernah dicatat di log; hanya nama model dan status HTTP.
import type { PesanChat, Penyedia } from './logika.ts';

export type HasilAi = { ok: true; teks: string; masuk: number | null; keluar: number | null } | { ok: false };
const BATAS_WAKTU_PANGGILAN_MS = 30_000;

export async function panggilPenyedia(
  daftar: readonly Penyedia[], pesan: readonly PesanChat[], suhu: number, ambil: typeof fetch = fetch,
): Promise<HasilAi> {
  for (const { url, kunci, model } of daftar) {
    try {
      const respons = await ambil(`${url}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${kunci}` },
        body: JSON.stringify({ model, messages: pesan, temperature: suhu, response_format: { type: 'json_object' } }),
        signal: AbortSignal.timeout(BATAS_WAKTU_PANGGILAN_MS),
      });
      const json = respons.ok ? await respons.json().catch(() => null) : null;
      const isi = json?.choices?.[0]?.message?.content;
      if (typeof isi === 'string' && isi.trim()) {
        return { ok: true, teks: isi, masuk: json.usage?.prompt_tokens ?? null, keluar: json.usage?.completion_tokens ?? null };
      }
      console.warn('amin: penyedia gagal, coba berikutnya', model, respons.status);
    } catch {
      console.warn('amin: penyedia tak terjangkau, coba berikutnya', model);
    }
  }
  return { ok: false };
}
