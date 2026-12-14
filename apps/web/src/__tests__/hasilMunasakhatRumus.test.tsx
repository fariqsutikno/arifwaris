import { describe, expect, it } from 'vitest';
import { hitungIsian, tambahAhliWaris } from '../checklist';
import { jalankan } from '@waris/latihan';
import { kasusBaru, type Kasus } from '../kasus';
import { rumusGabungan } from '../hasil/Munasakhat';
import { ringkas } from '../hasil/ringkasan';
import { susunTeksRingkasan } from '../hasil/ringkasanTeks';

/** Pewaris: istri, anak lk (Budi), anak pr. Budi wafat sebelum pembagian, meninggalkan istri dan anak pr. */
function kasusBerlapis(): Kasus {
  const awal = kasusBaru('L');
  let graf = ['ISTRI', 'ANAK_LK', 'ANAK_PR'].reduce((g, kunci) => tambahAhliWaris(g, 'PEWARIS', kunci as 'ISTRI'), awal.graf);
  const idBudi = hitungIsian(graf, 'PEWARIS').ANAK_LK![0]!;
  graf = { ...graf, orang: { ...graf.orang, [idBudi]: { ...graf.orang[idBudi]!, nama: 'Budi' } } };
  graf = tambahAhliWaris(tambahAhliWaris(graf, idBudi, 'ISTRI'), idBudi, 'ANAK_PR');
  return { ...awal, graf, urutanWafat: [idBudi], tirkah: { kotor: 300_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
}

describe('rumus dan teks Bagikan munasakhat (HSL-023)', () => {
  it('rumus bagian dari dua mayit (M2: istri 16 = 9 + 7) dan kalimat Bagikan kasus berlapis (HSL-023)', () => {
    const graf = kasusBerlapis().graf;
    const [id] = Object.keys(graf.orang);
    const rantai = [{ gabung: { wafqMasalah: 3n, wafqSaham: 7n, rincian: { [id!]: { sebelum: 3n, dariMayit: 1n, sesudah: 16n } } } }] as never;
    expect(rumusGabungan(graf, rantai)).toEqual([{ id, sebelum: 3n, pengaliLama: 3n, lama: 9n, dariMayit: 1n, pengaliBaru: 7n, baru: 7n, jumlah: 16n }]);
    const kasus = kasusBerlapis();
    const teks = susunTeksRingkasan(ringkas(kasus, jalankan(kasus)), kasus, { sembunyiNominal: false, bentuk: 'sederhana' });
    expect(teks).toContain('Budi (Anak laki-laki) wafat sebelum harta dibagi, jadi bagiannya diteruskan ke ahli warisnya.');
  });
});
