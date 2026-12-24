// Judul dalil di layar. Klaim di KB ditulis untuk penelaah; sebagian punya kalimat awam di diksi (KB tidak diubah).
import { cariDiksi } from './sumber';

export function judulDalil({ kode, klaim }: { kode: string; klaim: string }): string {
  const kunci = `rujukan.judul_awam.${kode.toLowerCase().replace('-', '_')}`;
  // Klaim KB hanya berbahasa Indonesia, jadi penggantinya pun begitu.
  return cariDiksi(kunci)?.id ?? klaim;
}
