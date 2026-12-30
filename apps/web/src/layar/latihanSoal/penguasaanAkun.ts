// Tingkat bab untuk akun: rekap dari server (`rekap_latihan_saya`, dihitung dari kejadian yang ditulis server, spec K2) digabung
// dengan ringkasan perangkat (spec §10.2: server tetap penentu). Menerima: ringkasan perangkat + rekap server (null = belum
// dimuat/gagal/tamu). Memutuskan: hitungan per bab dari server, tingkat = tertinggi dari {tingkat perangkat, tingkat dari rekap
// server, capaian_bab tersimpan} sehingga tidak pernah turun (P9) dan hasil yang belum tersinkron tidak hilang. Murni.

import type { RekapLatihanServer } from '@waris/data';
import { rekapBabDariServer, tingkatBab, type TingkatBab } from '@waris/latihan';
import type { BabRingkas } from './penguasaanPerangkat';

export function gabungDenganServer(perangkat: readonly BabRingkas[], server: RekapLatihanServer | null): BabRingkas[] {
  if (!server) return [...perangkat];
  return perangkat.map(bab => {
    const baris: RekapLatihanServer['perModul'][number] | undefined = server.perModul.find(isi => isi.modul === bab.modul);
    const rekapServer = rekapBabDariServer(baris, bab.rekap);
    // Kuis dari soal pelajaran belum terbit di database, jadi hanya tercatat di perangkat; nilai yang lebih baik dipakai.
    const nilaiKuis = [rekapServer.kuisTerbaik, bab.rekap.kuisTerbaik].filter(nilai => nilai !== null);
    const rekap = {
      ...rekapServer,
      kuisDikerjakan: Math.max(rekapServer.kuisDikerjakan, bab.rekap.kuisDikerjakan),
      kuisTerbaik: nilaiKuis.length ? Math.max(...nilaiKuis) : null,
    };
    const tersimpan = Math.max(0, ...server.capaianBab.filter(isi => isi.modul === bab.modul).map(isi => isi.tingkat));
    const tingkat = Math.max(bab.tingkat, tingkatBab(rekap), tersimpan) as TingkatBab;
    const waktuServer = baris?.terakhirPada ? Date.parse(baris.terakhirPada) : null;
    const terakhir = [bab.terakhir, waktuServer].filter((nilai): nilai is number => nilai !== null && !Number.isNaN(nilai));
    return { ...bab, rekap, tingkat, terakhir: terakhir.length ? Math.max(...terakhir) : null };
  });
}
