import { describe, expect, it, vi } from 'vitest';
import { dataKartu, tanggapiMeta } from './tanggapan';
import { pohonKartu } from './pohonKartu';

const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'k', VITE_DOMAIN_PUBLIK: 'https://arif.id/' };
const permintaan = (nama: string) => new Request(`https://arif.id/api/profil?nama=${nama}`);
const stubServer = (isi: unknown, ok = true) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok, status: ok ? 200 : 500, json: async () => isi }) as Response));
const publik = { nama_lengkap: 'Siti', nama_pengguna: 'siti', peran: 'mahasiswa', institusi: null, rekap: { per_modul: [{ selesai: 2 }], capaian_bab: [{ modul: 1, tingkat: 4 }] } };

describe('tanggapiMeta', () => {
  it('profil publik: meta berisi nama dan gambar, domain dari env tanpa garis miring akhir', async () => {
    stubServer(publik);
    const html = await (await tanggapiMeta(permintaan('siti'), env)).text();
    expect(html).toContain('Siti di Arif Waris');
    expect(html).toContain('https://arif.id/api/profil-kartu?nama=siti');
  });
  it('pribadi/tak ada dan galat server: meta umum, tak membocorkan nama', async () => {
    stubServer(null);
    const a = await (await tanggapiMeta(permintaan('rahasia'), env)).text();
    stubServer(null, false);
    const rb = await tanggapiMeta(permintaan('rahasia'), env);
    expect(a).not.toContain('rahasia'); expect(a).not.toContain('og:image');
    expect(rb.headers.get('cache-control')).toBe('public, s-maxage=30');
    expect(await rb.text()).toBe(a);
  });
});

describe('dataKartu + pohonKartu', () => {
  it('null untuk pribadi; pohon memuat nama, 15 petak, tanpa data lain', async () => {
    stubServer(null);
    expect(await dataKartu(permintaan('x'), env)).toBeNull();
    stubServer(publik);
    const isi = (await dataKartu(permintaan('siti'), env))!;
    const json = JSON.stringify(pohonKartu(isi));
    expect(json).toContain('Siti');
    expect(json.match(/borderRadius/g)).toHaveLength(15);
    expect(json).not.toMatch(/user_id|email/);
  });
});
