// "Lanjut di kolom X" pada kartu Lanjutkan (spec 2026-12-13 §4 butir 2): kolom tabel soal pertama yang masih ada sel
// kosong. Menerima soal + isian tersimpan; menyerahkan judul kolom (null bila tabel tak bisa disusun, kartu lalu memakai "Sudah terisi n dari m").

import type { SoalHitung } from '@waris/content';
import { jalankan, kasusDariSoal, pilihJangkar, susunTabelSoal, type IsianTabel, type Jangkar, type KolomSoal, type TabelSoal } from '@waris/latihan';
import { acakDariBenih } from '../../acakBerbenih';
import { ringkas } from '../../hasil/ringkasan';
import { namaOrang } from '../../format';
import { judulKolomDari } from '../../hasil/TabelLatihan';
import { bacaPercobaanSoal } from '../../isianSoal';

const kosong = (teks: string | undefined): boolean => !teks?.trim();

/** Kolom terkunci dan sel jangkar tidak diisi pelajar, jadi tidak dihitung kosong. */
export function kolomPertamaBelumTerisi(tabel: TabelSoal, isian: IsianTabel, jangkar: Jangkar | null): KolomSoal | null {
  return tabel.kolom.find(kolom => {
    if (kolom.terkunci) return false;
    const kepalaKosong = kolom.kepala !== undefined && kosong(isian.kepala[kolom.id]);
    const selKosong = tabel.baris.some(baris => baris.kunci[kolom.id] !== undefined
      && !(jangkar?.idKolom === kolom.id && jangkar.idBaris === baris.id) && kosong(isian.sel[baris.id]?.[kolom.id]));
    return kepalaKosong || selKosong;
  }) ?? null;
}

export function kolomLanjutDariSoal(soal: SoalHitung, isian: IsianTabel): string | null {
  try {
    const kasus = kasusDariSoal(soal.kasus);
    const tampil = jalankan(kasus);
    const sumber = tampil.jenis === 'biasa' || tampil.jenis === 'munasakhat' || tampil.jenis === 'taqdir' ? tampil.hasil : null;
    if (!sumber || sumber.status !== 'OK') return null;
    const ringkasan = ringkas(kasus, tampil);
    const namaDari = (id: string) => namaOrang(kasus.graf, ringkasan.statusOrang, id);
    const susunan = susunTabelSoal(sumber, namaDari);
    if ('status' in susunan) return null;
    // Benih sama dengan layar soal (`kode:percobaan`), supaya sel jangkar yang sama dikecualikan.
    const jangkar = pilihJangkar(susunan, acakDariBenih(`${soal.kode}:${bacaPercobaanSoal(soal.kode)}`));
    const kolom = kolomPertamaBelumTerisi(susunan, isian, jangkar);
    return kolom ? judulKolomDari(kolom, namaDari) : null;
  } catch {
    return null;
  }
}
