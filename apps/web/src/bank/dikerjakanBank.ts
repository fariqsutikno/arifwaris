// Berapa soal bank yang sudah dikerjakan pelajar (ada catatan progres, benar atau jawabannya dibuka), total dan per modul.
// Soal berlabel beberapa modul dihitung di tiap modulnya, sama seperti stok di ringkasan bank.

import type { ProgresLatihan } from '@waris/data';
import { adalahKodeGenerator, soalDariKode } from '@waris/latihan';

export interface DikerjakanBank { total: number; perModul: Record<number, number> }

export function hitungDikerjakanBank(progres: Record<string, ProgresLatihan>): DikerjakanBank {
  const hasil: DikerjakanBank = { total: 0, perModul: {} };
  for (const kode of Object.keys(progres).filter(adalahKodeGenerator)) {
    const soal = soalDariKode(kode);
    if (!soal.ok) continue;
    hasil.total += 1;
    for (const modul of soal.modul) hasil.perModul[modul] = (hasil.perModul[modul] ?? 0) + 1;
  }
  return hasil;
}
