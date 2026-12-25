// Linimasa mode "Langkah demi langkah" untuk dzawil arham (bab 14): harta → harta untuk kerabat jauh (tanzil, perantara, turun) → hasil.
// Bab pipeline fardh/ashl/tashih tidak berlaku (pembagi berasal dari tanzil), jadi tanpa tabel bertahap. Kalimat dari skripDzawilArham.ts
// dan skrip hasil; tidak ada hitungan fikih di sini.

import type { GrafKeluarga } from '@waris/engine';
import { babHarta, babHasil, type Bab } from './cerita.js';
import { buatKonteks, type HasilOk, type Konteks } from './context.js';
import { buatSebutArham } from './dzawilArham.js';
import type { SebutanOrang } from './people.js';
import { visualPohon, type IdTahap, type Langkah, type Linimasa, type PeranPohon, type Tahap } from './linimasa.js';
import { LAMA, babHartaSkrip, babHasilSkrip, type HasilSkrip } from './skrip.js';
import { babDzawilArhamSkrip } from './skripDzawilArham.js';
import { papanDari, type BarisPenjelasan, type Kamus } from './segments.js';

export function susunLinimasaDzawilArham(hasil: HasilOk, graf: GrafKeluarga, opsi: { kamus: Kamus; sebutanOrang?: SebutanOrang }): Linimasa {
  const dasar = buatKonteks(hasil, graf, { kamus: opsi.kamus, bahasa: 'id' });
  const sebut = buatSebutArham(dasar, graf, ids => dasar.sebutan.sebut(ids), opsi.sebutanOrang);
  const konteks: Konteks = { ...dasar, sebutan: { ...dasar.sebutan, sebut } };
  const pilih = (skrip: HasilSkrip, lama: () => Bab | undefined): Bab | undefined => (skrip === LAMA ? lama() : skrip);
  const daftar: Array<[IdTahap, Bab | undefined]> = [
    ['harta', pilih(babHartaSkrip(konteks), () => babHarta(konteks))],
    ['dzawilArham', babDzawilArhamSkrip(konteks, sebut)],
    ['hasil', pilih(babHasilSkrip(konteks), () => babHasil(konteks))],
  ];
  const tahap: Tahap[] = daftar.flatMap(([id, bab]) => (bab ? [{ id, judul: bab.judul, langkah: bab.daftarBaris.map(langkahDariBaris) }] : []));
  gambarPohon(tahap, hasil, dasar);
  return { tahap, tabel: [] };
}

/**
 * HSL-169: film dzawil arham dulu tanpa gambar. Pohon tampil sejak langkah pertama tahap dzawil arham; tiap langkah tanzil menyorot
 * kerabat dan perantaranya; sesudah tanzil terakhir (dan di tahap hasil) pohon kembali ke keadaan akhir menurut jejak engine.
 */
function gambarPohon(tahap: Tahap[], hasil: HasilOk, konteks: Konteks): void {
  const akhir = visualPohon(hasil);
  const arham = tahap.find(satu => satu.id === 'dzawilArham');
  const penutup = tahap.find(satu => satu.id === 'hasil');
  if (penutup?.langkah[0]) penutup.langkah[0] = { ...penutup.langkah[0], visual: akhir };
  if (!arham?.langkah[0]) return;
  arham.langkah[0] = { ...arham.langkah[0], visual: akhir };
  let dari = 0;
  let terakhirTanzil = -1;
  for (const tanzil of konteks.daftarLangkah('DZAWIL_ARHAM_TANZIL')) {
    const urut = arham.langkah.findIndex((langkah, indeks) => indeks >= dari && langkah.jenis === 'keluarga'
      && langkah.narasi.subjek?.length === 1 && langkah.narasi.subjek[0] === tanzil.idOrang && JSON.stringify(langkah.refs) === JSON.stringify(tanzil.refs));
    if (urut < 0) continue;
    const sorot: Record<string, PeranPohon> = { [tanzil.idOrang]: 'ahliWaris', [tanzil.perantara]: 'ahliWaris' };
    arham.langkah[urut] = { ...arham.langkah[urut]!, visual: { jenis: 'pohon', sorot } };
    dari = urut + 1;
    terakhirTanzil = urut;
  }
  const sesudah = arham.langkah[terakhirTanzil + 1];
  if (terakhirTanzil >= 0 && sesudah) arham.langkah[terakhirTanzil + 1] = { ...sesudah, visual: akhir };
}

const langkahDariBaris = (baris: BarisPenjelasan): Langkah => ({
  bagian: baris.subjek?.length ? 'keluarga' : 'hitung', ...(baris.jenis ? { jenis: baris.jenis } : {}), ...(baris.hitungan ? { hitungan: baris.hitungan } : {}), narasi: baris, papan: papanDari(baris), refs: baris.refs,
});
