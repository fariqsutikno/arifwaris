import { expect, test } from 'vitest';
import { buatPemanggil, panggilPenyedia, SISA_WAKTU_MIN_MS, TOKEN_KELUAR_MAKS } from './penyedia.ts';

const daftar = [{ url: 'https://satu.example/v1', kunci: 'RAHASIA-1', model: 'm1' }, { url: 'https://dua.example/v1', kunci: 'RAHASIA-2', model: 'm2' }];
const pesan = [{ role: 'user' as const, content: 'halo' }];
const respons = (status: number, badan: unknown) => new Response(JSON.stringify(badan), { status });

test('kandidat pertama salah konfigurasi (401) → kandidat kedua dipakai; format OpenAI chat completions dengan json_object', async () => {
  const dipanggil: { url: string; badan: Record<string, unknown>; auth: string }[] = [];
  const ambil = (async (url: string, init: RequestInit) => {
    dipanggil.push({ url, badan: JSON.parse(init.body as string), auth: (init.headers as Record<string, string>).Authorization! });
    return dipanggil.length === 1 ? respons(401, {}) : respons(200, { choices: [{ message: { content: '{"a":1}' } }], usage: { prompt_tokens: 12, completion_tokens: 3 } });
  }) as unknown as typeof fetch;
  expect(await panggilPenyedia(daftar, pesan, 0.2, { ambil })).toEqual({ ok: true, teks: '{"a":1}', masuk: 12, keluar: 3 });
  expect(dipanggil.map(d => d.url)).toEqual(['https://satu.example/v1/chat/completions', 'https://dua.example/v1/chat/completions']);
  expect(dipanggil[1]!.badan).toMatchObject({ model: 'm2', temperature: 0.2, response_format: { type: 'json_object' }, messages: pesan });
  expect(dipanggil[1]!.auth).toBe('Bearer RAHASIA-2');
});

test('semua gagal (galat jaringan, isi kosong): ok:false tanpa melempar dan tanpa membocorkan kunci ke log', async () => {
  const log: string[] = [];
  const asli = console.warn;
  console.warn = (...a: unknown[]) => log.push(a.join(' '));
  try {
    const ambil = (async (url: string) => { if (url.startsWith('https://satu')) throw new Error('jaringan'); return respons(200, { choices: [{ message: { content: '  ' } }] }); }) as unknown as typeof fetch;
    expect(await panggilPenyedia(daftar, pesan, 0.2, { ambil })).toEqual({ ok: false });
  } finally { console.warn = asli; }
  expect(log.join('\n')).not.toContain('RAHASIA');
});

test('max_tokens dikirim; penyedia lambat dibatalkan oleh tenggat total (tanpa jaringan)', async () => {
  let badan: Record<string, unknown> = {};
  const lambat = ((_url: string, init: RequestInit) => new Promise((_selesai, tolak) => {
    badan = JSON.parse(init.body as string);
    init.signal!.addEventListener('abort', () => tolak(new Error('dibatalkan')));
  })) as unknown as typeof fetch;
  const mulai = Date.now();
  expect(await panggilPenyedia(daftar, pesan, 0.2, { ambil: lambat, tenggatMs: 40 })).toEqual({ ok: false });
  expect(badan.max_tokens).toBe(TOKEN_KELUAR_MAKS);
  expect(Date.now() - mulai).toBeLessThan(2000);   // satu tenggat untuk semua kandidat, bukan 30 dtk per kandidat
});

test('buatPemanggil: sisa waktu kurang dari batas minimum → tidak memanggil penyedia sama sekali', async () => {
  let jam = 0;
  let dipanggil = 0;
  const ambil = (async () => { dipanggil++; return respons(200, { choices: [{ message: { content: '{}' } }] }); }) as unknown as typeof fetch;
  const tanya = buatPemanggil(daftar, { ambil, sekarang: () => jam, tenggatTotalMs: 60_000 });
  expect((await tanya(pesan, 0.2)).ok).toBe(true);
  jam = 60_000 - SISA_WAKTU_MIN_MS + 1;       // panggilan ulang/kedua di ujung tenggat
  expect(await tanya(pesan, 0.2)).toEqual({ ok: false });
  expect(dipanggil).toBe(1);
});

const sukses = (isi = '{"a":1}') => respons(200, { choices: [{ message: { content: isi } }], usage: { prompt_tokens: 12, completion_tokens: 3 } });
const kosong = () => respons(200, { choices: [{ message: { content: '' } }] });
const urutan = (...jawaban: (() => Response | Promise<Response>)[]) => {
  const dipanggil: string[] = [];
  const ambil = (async (url: string) => { dipanggil.push(url); const buat = jawaban[Math.min(dipanggil.length - 1, jawaban.length - 1)]!; return buat(); }) as unknown as typeof fetch;
  return { ambil, dipanggil };
};
const satuPenyedia = [daftar[0]!];

test('200 berisi kosong lalu sukses: diulang SEKALI ke penyedia yang sama dan berhasil', async () => {
  const { ambil, dipanggil } = urutan(kosong, () => sukses());
  expect(await panggilPenyedia(satuPenyedia, pesan, 0.2, { ambil })).toEqual({ ok: true, teks: '{"a":1}', masuk: 12, keluar: 3 });
  expect(dipanggil).toHaveLength(2);
});

test('kosong dua kali: ok:false setelah tepat dua panggilan (tidak berulang tanpa batas)', async () => {
  const { ambil, dipanggil } = urutan(kosong);
  expect(await panggilPenyedia(satuPenyedia, pesan, 0.2, { ambil })).toEqual({ ok: false });
  expect(dipanggil).toHaveLength(2);
});

test('kegagalan sementara lain (429, 503, galat jaringan) diulang sekali; sukses di ulangan dipakai', async () => {
  for (const gagal of [() => respons(429, {}), () => respons(503, {}), () => { throw new Error('jaringan'); }]) {
    const { ambil, dipanggil } = urutan(gagal, () => sukses());
    expect((await panggilPenyedia(satuPenyedia, pesan, 0.2, { ambil })).ok).toBe(true);
    expect(dipanggil).toHaveLength(2);
  }
});

test('salah konfigurasi (400/401/403/404) tidak diulang', async () => {
  for (const status of [400, 401, 403, 404]) {
    const { ambil, dipanggil } = urutan(() => respons(status, {}), () => sukses());
    expect(await panggilPenyedia(satuPenyedia, pesan, 0.2, { ambil })).toEqual({ ok: false });
    expect(dipanggil, String(status)).toHaveLength(1);
  }
});

test('sisa tenggat kurang dari batas minimum: tidak diulang; ulangan juga tak melewati tenggat total', async () => {
  const { ambil, dipanggil } = urutan(kosong, () => sukses());
  expect(await panggilPenyedia(satuPenyedia, pesan, 0.2, { ambil, tenggatMs: SISA_WAKTU_MIN_MS - 1 })).toEqual({ ok: false });
  expect(dipanggil).toHaveLength(1);
  // Jam palsu: panggilan pertama "memakan" hampir seluruh tenggat → tak ada ulangan.
  let jam = 0;
  const lambat = urutan(() => { jam += 55_000; return kosong(); }, () => sukses());
  expect(await panggilPenyedia(satuPenyedia, pesan, 0.2, { ambil: lambat.ambil, sekarang: () => jam })).toEqual({ ok: false });
  expect(lambat.dipanggil).toHaveLength(1);
});

test('ulangan satu penyedia tidak menahan penyedia berikutnya: kosong dua kali di yang pertama → yang kedua dipakai', async () => {
  const { ambil, dipanggil } = urutan(kosong, kosong, () => sukses());
  expect((await panggilPenyedia(daftar, pesan, 0.2, { ambil })).ok).toBe(true);
  expect(dipanggil.map(u => u.slice(8, 12))).toEqual(['satu', 'satu', 'dua.']);
});
