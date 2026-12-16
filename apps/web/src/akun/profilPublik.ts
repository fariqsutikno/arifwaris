// Mengubah keadaan publik/pribadi profil. Menjadikan publik mencatat persetujuan 'profil_publik' (P7) lebih dulu; server menolak
// `publik = true` tanpa persetujuan itu, jadi urutan ini wajib. Menerima: repo, profil tersimpan. Menyerahkan: profil baru yang sudah tersimpan.

import type { Profil } from '@waris/data';
import { VERSI_KEBIJAKAN_PRIVASI } from './persetujuan';
import type { RepoAkun } from './sinkron';

export const GALAT_TANPA_NAMA_PENGGUNA = 'TANPA_NAMA_PENGGUNA';

export async function aturProfilPublik(repo: RepoAkun, profil: Profil, publik: boolean): Promise<Profil> {
  if (publik) {
    if (!profil.namaPengguna) throw new Error(GALAT_TANPA_NAMA_PENGGUNA);
    await repo.pengguna.aturPersetujuan('profil_publik', true, VERSI_KEBIJAKAN_PRIVASI);
  }
  const baru: Profil = { ...profil, publik };
  await repo.pengguna.simpanProfil(baru);
  return baru;
}
