// Dari pilihan pelajar ke satu soal bank yang bisa dikerjakan. Bank hanya menyimpan indeks (kode, label, tingkat, modul);
// kode diurai di klien, dan yang tak bisa dinilai layar (tak ada tabel isiannya) dilewati, lalu dicari di jendela berikutnya.

import type { SoalHitung, Tingkat } from '@waris/content';
import type { RepositoriBankSoal } from '@waris/data';
import { cariSoal } from './soalBank';

const JUMLAH_KANDIDAT = 10;
const JUMLAH_CUPLIKAN = 6;
const PUTARAN_MAKS = 3;
/** Dzawil arham tanzil hampir semuanya tanpa tabel isian (jalur ganda), jadi tak ditawarkan di Latihan. */
const LABEL_TANPA_TABEL = ['dzawilArham'];

export interface PilihanBank { tingkat?: Tingkat | undefined; modul?: number | undefined }

const saringanBank = (pilihan: PilihanBank, jumlah: number, benih: string) => ({
  ...(pilihan.tingkat ? { tingkat: pilihan.tingkat } : {}), ...(pilihan.modul ? { modul: pilihan.modul } : {}),
  label: { tanpa: LABEL_TANPA_TABEL }, jumlah, benih,
});

/** Beberapa soal acak yang bisa dinilai layar, untuk cuplikan di panel bank; kandidat dobel supaya yang tanpa tabel tak mengurangi isinya. */
export async function cariCuplikanBank(bank: RepositoriBankSoal, pilihan: PilihanBank, benih: string): Promise<SoalHitung[]> {
  const daftarKode = await bank.cariSoal(saringanBank(pilihan, JUMLAH_CUPLIKAN * 2, benih));
  return daftarKode.map(cariSoal).filter((soal): soal is SoalHitung => soal !== undefined).slice(0, JUMLAH_CUPLIKAN);
}

/** Undefined bila tak ada soal yang cocok; galat jaringan/basis data dilempar ke pemanggil. */
export async function cariSoalBank(bank: RepositoriBankSoal, pilihan: PilihanBank, benih: string): Promise<SoalHitung | undefined> {
  for (let putaran = 0; putaran < PUTARAN_MAKS; putaran++) {
    const daftarKode = await bank.cariSoal(saringanBank(pilihan, JUMLAH_KANDIDAT, `${benih}#${putaran}`));
    if (daftarKode.length === 0) return undefined;
    for (const kode of daftarKode) {
      const soal = cariSoal(kode);
      if (soal) return soal;
    }
  }
  return undefined;
}

/** Beberapa kode acak yang bisa dinilai layar, untuk dialog Beri aku soal (yang memilih sendiri di antara kandidat). */
export async function cariCuplikanKode(bank: RepositoriBankSoal, pilihan: PilihanBank, benih: string): Promise<string[]> {
  const daftarKode = await bank.cariSoal(saringanBank(pilihan, JUMLAH_KANDIDAT, benih));
  return daftarKode.filter(kode => cariSoal(kode) !== undefined);
}
