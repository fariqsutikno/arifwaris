// Judul dalil di layar. Klaim di KB ditulis untuk penelaah; sebagian punya kalimat awam di diksi (KB tidak diubah).
import { cariDiksi } from './sumber';

export function judulDalil({ kode, klaim }: { kode: string; klaim: string }): string {
  const kunci = `rujukan.judul_awam.${kode.toLowerCase().replace('-', '_')}`;
  // Klaim KB hanya berbahasa Indonesia, jadi penggantinya pun begitu.
  return cariDiksi(kunci)?.id ?? sebutMadzhab(klaim);
}

const MADZHAB_BERKODE = { SYF: 'syafii', HNB: 'hanbali', HNF: 'hanafi', MLK: 'maliki' };

/** Kode madzhab di KB → namanya. Di tengah kalimat diberi kurung supaya tetap terbaca. */
function sebutMadzhab(klaim: string): string {
  return klaim.replace(/\[(SYF|HNB|HNF|MLK)\]/g, (_, kode: keyof typeof MADZHAB_BERKODE, posisi: number) => {
    const nama = cariDiksi(`hitung.madzhab_${MADZHAB_BERKODE[kode]}`)!.id;
    return /(^|\(|; |menurut )$/.test(klaim.slice(0, posisi)) ? nama : `(${nama})`;
  });
}
