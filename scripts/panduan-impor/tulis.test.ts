import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { buatMemori } from '@waris/data';
import { bacaBerkasPanduan, imporPanduan } from './tulis';

const berkas = JSON.parse(readFileSync(new URL('../../konten/panduan-fitur.json', import.meta.url), 'utf8'));

describe('panduan fitur awal', () => {
  test('semua entri lolos skema dan slug unik', () => {
    expect(bacaBerkasPanduan(berkas).length).toBeGreaterThanOrEqual(19);
  });
  test('slug kembar atau tujuan tak sah ditolak', () => {
    const satu = { slug: 'a', judul: 'A', isi: 'x' };
    expect(() => bacaBerkasPanduan({ entri: [satu, satu] })).toThrow(/kembar/);
    expect(() => bacaBerkasPanduan({ entri: [{ ...satu, tujuan: 'dapur' }] })).toThrow(/panduan a/);
  });
  test('impor menulis draf, impor ulang dilewati', async () => {
    const repo = buatMemori({ sesi: { userId: 'u', email: 'u@lokal' }, peran: { u: 'admin' } });
    const daftar = bacaBerkasPanduan(berkas);
    const pertama = await imporPanduan(repo, daftar, false);
    expect(pertama.ditulis).toHaveLength(daftar.length);
    const kedua = await imporPanduan(repo, daftar, false);
    expect(kedua.ditulis).toHaveLength(0);
  });
});
