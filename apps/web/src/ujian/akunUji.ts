// Khusus uji: perangkat yang sudah masuk akun, dengan server ujian di memori. Pemakai wajib `vi.mock('.../akun/klien')`
// yang mengembalikan `repo.isi`.
import { buatMemori, buatMemoriPengguna } from '@waris/data';
import { aturAkunLokal } from '../akun/antrean';
import { idAcak } from '../idAcak';
import { jawabanUjian, mulaiUjianHitungAkun } from '../layar/latihanSoal/soalUjian';
import { bacaUjianHitung } from '../ujianHitung';

export function pasangServerUji(repo: { isi: unknown }) {
  const server = buatMemoriPengguna(buatMemori({ sesi: { userId: 'a', email: 'a@tes.local' } }));
  repo.isi = { pengguna: server.pengguna };
  aturAkunLokal('a');
  return server;
}

/** Tryout (atau ujian) soal hitung yang sudah berjalan. */
export const mulaiHitungUji = (kode: string[], menitPerSoal: number, sifat: 'tryout' | 'ujian' = 'tryout'): Promise<void> =>
  mulaiUjianHitungAkun(idAcak(), { soal: kode, menitPerSoal, sifat });

/** Isian di perangkat dikirim sebagai draf, seperti yang dilakukan layar. */
export async function kirimDrafUji(server: ReturnType<typeof pasangServerUji>): Promise<void> {
  const { id, soal } = bacaUjianHitung()!;
  await server.pengguna.ujian({ aksi: 'simpan', id, jawaban: jawabanUjian(id, soal.map(satu => satu.kode)) });
}
