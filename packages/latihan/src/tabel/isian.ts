// Pembacaan isian pelajar yang dipakai penilaian dan ECF: satu pintu supaya keduanya membaca sel dengan aturan sama.

import { angkaLatin } from '../angka.js';
import type { BarisSoal, IsianTabel, Jangkar, KolomSoal, TabelSoal } from './model.js';

export const bersihkan = (teks: string | undefined): string | undefined => (teks?.trim() ? teks.trim() : undefined);

/** Hanya bilangan bulat tak negatif (B2); selain itu dianggap kosong. */
export function bacaBulat(teks: string | undefined): bigint | undefined {
  const bersih = angkaLatin(teks ?? '').trim();
  return /^\d{1,6}$/.test(bersih) ? BigInt(bersih) : undefined;
}

/** Isi sel; sel jangkar selalu berisi kunci. */
export function isiSel(baris: BarisSoal, kolom: KolomSoal, isian: IsianTabel, jangkar: Jangkar | null): string | undefined {
  return jangkar?.idKolom === kolom.id && jangkar.idBaris === baris.id ? baris.kunci[kolom.id] : bersihkan(isian.sel[baris.id]?.[kolom.id]);
}

/** Baris yang dinilai di kolom: berkunci, dan sel bersama hanya di baris pertama kelompoknya [B4]. */
export function barisDinilai(tabel: TabelSoal, kolom: KolomSoal): BarisSoal[] {
  return tabel.baris.filter((baris, indeks) => baris.kunci[kolom.id] !== undefined
    && (baris.kelompok[kolom.id] === undefined || tabel.baris.findIndex(lain => lain.kelompok[kolom.id] === baris.kelompok[kolom.id]) === indeks));
}

/**
 * Draf dan kiriman sebelum T110 mengisi "Asal masalah akhir" per orang; bila kolom itu kini sel bersama dan semua anggota
 * terisi, jumlahnya dipindah ke baris pertama. Sel pertama yang sudah benar tidak disentuh, jadi aman diulang.
 */
export function satukanIsianPerOrang(tabel: TabelSoal, isian: IsianTabel): IsianTabel {
  let sel = isian.sel;
  for (const kolom of tabel.kolom.filter(kolom => kolom.id === 'akhir')) {
    for (const pertama of barisDinilai(tabel, kolom).filter(baris => baris.kelompok[kolom.id] !== undefined)) {
      const anggota = tabel.baris.filter(baris => baris.kelompok[kolom.id] === pertama.kelompok[kolom.id]);
      const nilai = anggota.map(baris => bacaBulat(sel[baris.id]?.[kolom.id]));
      // Anggota kelompok 'aul/radd selalu berbagian sama; angka per orang yang berbeda adalah jawaban salah, bukan untuk dijumlahkan.
      if (nilai.some(isi => isi === undefined || isi !== nilai[0])) continue;
      const kepala = bacaBulat(isian.kepala[kolom.id]);
      if (kepala !== undefined && nilai[0]! * kolom.kepala! === BigInt(pertama.kunci[kolom.id]!) * kepala) continue;
      sel = { ...sel };
      for (const baris of anggota) { const { [kolom.id]: _lama, ...sisa } = sel[baris.id]!; sel[baris.id] = sisa; }
      sel[pertama.id] = { ...sel[pertama.id], [kolom.id]: String(nilai.reduce<bigint>((jumlah, isi) => jumlah + isi!, 0n)) };
    }
  }
  return sel === isian.sel ? isian : { ...isian, sel };
}

/**
 * Klien sebelum T110 bisa menjadikan sel per orang di "Asal masalah akhir" sebagai jangkar (tertulis di layar, jadi tidak ikut
 * isian). Anggota lain dinilai per orang seperti dulu, lalu hasilnya ditulis di sel bersama: angka kelompok bila semua tepat, angka
 * per orang (pasti salah) bila ada yang keliru, kosong bila ada yang kosong. Jangkar dipindah ke anggota yang tidak dinilai supaya
 * sel bersama dibaca dari isian dan kepala kolom tetap harus persis. Null = bukan bentuk lama.
 */
export function jangkarPerOrangLama(tabel: TabelSoal, isian: IsianTabel, jangkar: Jangkar | null): { isian: IsianTabel; jangkar: Jangkar } | null {
  if (jangkar?.idKolom !== 'akhir') return null;
  const kelompok = tabel.baris.find(baris => baris.id === jangkar.idBaris)?.kelompok.akhir;
  if (kelompok === undefined || isian.sel[jangkar.idBaris]?.akhir !== undefined) return null;
  const anggota = tabel.baris.filter(baris => baris.kelompok.akhir === kelompok);
  const pertama = anggota[0]!;
  const kunciKelompok = BigInt(pertama.kunci.akhir!);
  if (kunciKelompok === 0n || kunciKelompok % BigInt(anggota.length) !== 0n) return null;
  const perOrang = kunciKelompok / BigInt(anggota.length);
  const angkaLain = anggota.filter(baris => baris.id !== jangkar.idBaris).map(baris => bacaBulat(isian.sel[baris.id]?.akhir));
  const akhir = angkaLain.includes(undefined) ? '' : String(angkaLain.every(angka => angka === perOrang) ? kunciKelompok : perOrang);
  const sel = { ...isian.sel };
  for (const baris of anggota) { const { akhir: _lama, ...sisa } = sel[baris.id] ?? {}; sel[baris.id] = sisa; }
  sel[pertama.id] = { ...sel[pertama.id], akhir };
  return { isian: { ...isian, sel }, jangkar: { idBaris: anggota.at(-1)!.id, idKolom: 'akhir' } };
}
