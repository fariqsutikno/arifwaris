// Jejak perangkat → baris Riwayat: satu tempat yang membaca penyimpanan (progres, predikat, isian, sesi kuis) untuk `susunRiwayat`.

import { bacaSemuaBantuanSoal } from '../../bantuanSoal';
import { bacaSemuaIsianSoal, hitungTerisi } from '../../isianSoal';
import { bacaProgresLatihan } from '../../progres';
import { infoSoalDariKode } from './penguasaanPerangkat';
import { susunRiwayat, type BarisRiwayat } from './riwayat';
import { bacaSesiKuisSelesai } from './sesiKuisLokal';

export function bacaRiwayatPerangkat(): BarisRiwayat[] {
  const isian = bacaSemuaIsianSoal();
  const bantuan = bacaSemuaBantuanSoal();
  return susunRiwayat({
    progres: Object.fromEntries(Object.entries(bacaProgresLatihan('hitung')).map(([kode, progres]) => [kode, { benar: progres.benar, diubahPada: progres.diubahPada }])),
    predikat: Object.fromEntries(Object.entries(bantuan).map(([kode, isi]) => [kode, isi.predikat])),
    isian: Object.fromEntries(Object.entries(isian).map(([kode, isi]) => [kode, { diubahPada: isi.diubahPada, terisi: hitungTerisi(isi.isian), ...(isi.detikAktif !== undefined ? { detikAktif: isi.detikAktif } : {}) }])),
    // Soal selesai: waktu dari jejak penyelesaian; isian sudah dihapus saat selesai.
    detik: Object.fromEntries(Object.entries(bantuan).map(([kode, isi]) => [kode, isi.detikAktif])),
    sesiKuis: bacaSesiKuisSelesai(),
    infoSoal: infoSoalDariKode,
  });
}
