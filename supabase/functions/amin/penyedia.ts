// Satu-satunya tempat AMIN memanggil penyedia AI (format OpenAI chat completions). Menerima daftar kandidat dari
// bacaPenyedia (secret AMIN_PENYEDIA); mencoba berurutan sampai satu menjawab (tiap penyedia diulang SEKALI untuk kegagalan sementara). `ambil` dan jam disuntik: uji memakai penyedia palsu.
// Kunci dan isi percakapan tidak pernah dicatat di log; hanya nama model dan status HTTP.
import type { PesanChat, Penyedia } from './logika.ts';

export type HasilAi = { ok: true; teks: string; masuk: number | null; keluar: number | null } | { ok: false };
const BATAS_WAKTU_PANGGILAN_MS = 30_000;
export const TENGGAT_TOTAL_MS = 60_000;      // seluruh satu jawaban (panggilan, ulangan, panggilan ke-2)
export const SISA_WAKTU_MIN_MS = 10_000;     // sisa lebih kecil dari ini: tak memulai panggilan baru
export const TOKEN_KELUAR_MAKS = 800;        // jawaban ≤ 120 kata + JSON; mencegah keluaran liar yang mahal

interface OpsiPanggilan { ambil?: typeof fetch; tenggatMs?: number; sekarang?: () => number }

const PERCOBAAN_MAKS_PER_PENYEDIA = 2;       // satu panggilan + satu ulangan untuk kegagalan sementara
// Sementara = layak diulang ke penyedia yang sama: 200 berisi kosong, 408/429, 5xx. 4xx lain (401/403/400/404) = salah konfigurasi: tak diulang.
const adalahStatusSementara = (status: number) => status === 408 || status === 429 || status >= 500;

type Percobaan = { jenis: 'ok'; hasil: Extract<HasilAi, { ok: true }> } | { jenis: 'sementara' } | { jenis: 'tetap' };

async function cobaSekali(url: string, kunci: string, model: string, pesan: readonly PesanChat[], suhu: number, ambil: typeof fetch, tenggat: AbortSignal): Promise<Percobaan> {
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
      return { jenis: 'ok', hasil: { ok: true, teks: isi, masuk: json?.usage?.prompt_tokens ?? null, keluar: json?.usage?.completion_tokens ?? null } };
    }
    console.warn('amin: penyedia gagal', model, respons.status, respons.ok ? 'isi kosong' : '');
    return { jenis: respons.ok || adalahStatusSementara(respons.status) ? 'sementara' : 'tetap' };
  } catch {
    console.warn('amin: penyedia tak terjangkau atau kehabisan waktu', model);
    return { jenis: 'sementara' };
  }
}

export async function panggilPenyedia(daftar: readonly Penyedia[], pesan: readonly PesanChat[], suhu: number, opsi: OpsiPanggilan = {}): Promise<HasilAi> {
  const { ambil = fetch, tenggatMs = TENGGAT_TOTAL_MS, sekarang = Date.now } = opsi;
  const mulai = sekarang();
  const tenggat = AbortSignal.timeout(tenggatMs);
  const sisaMs = () => tenggatMs - (sekarang() - mulai);
  for (const { url, kunci, model } of daftar) {
    for (let percobaan = 1; percobaan <= PERCOBAAN_MAKS_PER_PENYEDIA; percobaan++) {
      if (tenggat.aborted) return { ok: false };
      const hasil = await cobaSekali(url, kunci, model, pesan, suhu, ambil, tenggat);
      if (hasil.jenis === 'ok') return hasil.hasil;
      // Panggilan gagal tak menghasilkan token, jadi ulangan tidak menambah koin yang ditagih (biaya dari panggilan yang berhasil saja).
      if (hasil.jenis === 'tetap' || sisaMs() < SISA_WAKTU_MIN_MS) break;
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
