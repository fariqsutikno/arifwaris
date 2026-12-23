import { describe, expect, it, vi } from 'vitest';
import { ambilProfilKartu } from './ambil';

const env = { urlSupabase: 'https://x.supabase.co', kunciAnon: 'anon' };
const jawab = (isi: unknown, ok = true) => vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => ({ ok, status: ok ? 200 : 500, json: async () => isi }) as Response);

describe('ambilProfilKartu', () => {
  it('memetakan jawaban profil_publik', async () => {
    const ambil = jawab({ nama_lengkap: 'Siti', nama_pengguna: 'siti', peran: null, institusi: null, rekap: { per_modul: [{ selesai: 3 }], capaian_bab: [{ modul: 1, tingkat: 3 }] } });
    const hasil = await ambilProfilKartu('SITI', env, ambil);
    expect(hasil).toMatchObject({ namaPengguna: 'siti', rekap: { perModul: [{ selesai: 3 }], capaianBab: [{ modul: 1, tingkat: 3 }] } });
    expect(JSON.parse(ambil.mock.calls[0]![1]!.body as string)).toEqual({ p_nama_pengguna: 'siti' });
  });
  it('null dari server = null', async () => expect(await ambilProfilKartu('siti', env, jawab(null))).toBeNull());
  it('nama tak sah tidak menyentuh jaringan', async () => {
    const ambil = jawab(null);
    expect(await ambilProfilKartu('a b/../', env, ambil)).toBeNull();
    expect(ambil).not.toHaveBeenCalled();
  });
  it('galat server dilempar, bukan dianggap tak ada', async () => {
    await expect(ambilProfilKartu('siti', env, jawab(null, false))).rejects.toThrow('500');
  });
});
