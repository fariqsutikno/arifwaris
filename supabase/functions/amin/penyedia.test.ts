import { expect, test } from 'vitest';
import { panggilPenyedia } from './penyedia.ts';

const daftar = [{ url: 'https://satu.example/v1', kunci: 'RAHASIA-1', model: 'm1' }, { url: 'https://dua.example/v1', kunci: 'RAHASIA-2', model: 'm2' }];
const pesan = [{ role: 'user' as const, content: 'halo' }];
const respons = (status: number, badan: unknown) => new Response(JSON.stringify(badan), { status });

test('kandidat pertama gagal → kandidat kedua dipakai; format OpenAI chat completions dengan json_object', async () => {
  const dipanggil: { url: string; badan: Record<string, unknown>; auth: string }[] = [];
  const ambil = (async (url: string, init: RequestInit) => {
    dipanggil.push({ url, badan: JSON.parse(init.body as string), auth: (init.headers as Record<string, string>).Authorization! });
    return dipanggil.length === 1 ? respons(429, {}) : respons(200, { choices: [{ message: { content: '{"a":1}' } }], usage: { prompt_tokens: 12, completion_tokens: 3 } });
  }) as unknown as typeof fetch;
  expect(await panggilPenyedia(daftar, pesan, 0.2, ambil)).toEqual({ ok: true, teks: '{"a":1}', masuk: 12, keluar: 3 });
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
    expect(await panggilPenyedia(daftar, pesan, 0.2, ambil)).toEqual({ ok: false });
  } finally { console.warn = asli; }
  expect(log.join('\n')).not.toContain('RAHASIA');
});
