// Satu-satunya jalan fungsi ini membaca data: RPC `profil_publik` sebagai anon (kunci anon memang publik; RLS tabel tak dilonggarkan).
import type { ProfilKartu } from './kartu';

export interface LingkunganAmbil { urlSupabase: string; kunciAnon: string }
const POLA_NAMA = /^[a-z0-9._]{3,30}$/;

/** null = pribadi, tak ada, atau nama tak sah: pemanggil tak boleh membedakannya. Galat jaringan/server dilempar (bukan "tak ada"). */
export async function ambilProfilKartu(nama: string, env: LingkunganAmbil, ambil: typeof fetch = fetch): Promise<ProfilKartu | null> {
  const kecil = nama.toLowerCase();
  if (!POLA_NAMA.test(kecil)) return null;
  const jawaban = await ambil(`${env.urlSupabase}/rest/v1/rpc/profil_publik`, {
    method: 'POST',
    headers: { apikey: env.kunciAnon, authorization: `Bearer ${env.kunciAnon}`, 'content-type': 'application/json' },
    body: JSON.stringify({ p_nama_pengguna: kecil }),
  });
  if (!jawaban.ok) throw new Error(`profil_publik ${jawaban.status}`);
  const baris = await jawaban.json() as Record<string, any> | null;
  if (!baris) return null;
  return {
    namaLengkap: baris.nama_lengkap ?? null, namaPengguna: baris.nama_pengguna, peran: baris.peran ?? null, institusi: baris.institusi ?? null,
    rekap: {
      perModul: (baris.rekap?.per_modul ?? []).map((m: any) => ({ selesai: m.selesai ?? 0 })),
      capaianBab: (baris.rekap?.capaian_bab ?? []).map((c: any) => ({ modul: c.modul, tingkat: c.tingkat })),
    },
  };
}
