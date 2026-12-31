// Sesi kuis mode ujian di server → sesi tertunda di perangkat. Sesi yang sudah ditutup server dibiarkan tertunda:
// layar kuis yang mencatat dan menampilkan hasilnya saat dibuka.

import type { BalasanUjian } from '@waris/data';
import { kodeJawaban } from '../jawabanKuis';
import { bacaSesiKuisTertunda, hapusSesiKuisTertunda, simpanSesiKuisTertunda } from '../layar/latihanSoal/sesiKuisLokal';
import { keJamPerangkat } from './server';

export function terapkanSesiKuis({ sesi, sekarang }: BalasanUjian): void {
  const tertunda = bacaSesiKuisTertunda();
  tertunda.filter(lama => lama.akun && lama.idSesi !== sesi?.id).forEach(lama => hapusSesiKuisTertunda(lama.paket));
  if (sesi?.jenis !== 'kuis' || sesi.selesaiPada || !sesi.kodePaket) return;
  const lama = tertunda.find(isi => isi.idSesi === sesi.id);
  const soalSesi = sesi.soalTampil ?? sesi.soal;
  simpanSesiKuisTertunda({
    idSesi: sesi.id, paket: sesi.kodePaket, modulTerkunci: sesi.modulTerkunci, mode: 'akhir', sifat: sesi.sifat, akun: true,
    kodeSoal: soalSesi.map(soal => soal.kode), ...(sesi.soalTampil ? { soalTampil: sesi.soalTampil } : {}),
    // Pilihan yang belum sempat terkirim dari perangkat ini lebih baru daripada draf server.
    pilihan: soalSesi.map(({ kode }, urutan) => (lama?.belumTerkirim?.includes(kode) ? lama.pilihan[urutan] ?? null : kodeJawaban(kode, sesi.jawaban[kode]) ?? null)),
    posisi: lama?.posisi ?? 0, diubahPada: Date.parse(sesi.mulaiPada), batasPada: keJamPerangkat(sesi.batasPada, sekarang),
    // Tryout: hitungan keluar layar hanya ada di perangkat.
    kaliTambah: sesi.kaliTambah, pelanggaran: sesi.sifat === 'tryout' ? lama?.pelanggaran ?? 0 : sesi.pelanggaran, ...(lama?.belumTerkirim ? { belumTerkirim: lama.belumTerkirim } : {}),
  });
}
