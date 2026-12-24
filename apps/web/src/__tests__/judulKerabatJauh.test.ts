// PRK-005: contoh dzawil arham (pelajaran 12) bernama dari kerabat yang diisi, bukan "Belum ada ahli waris".
import { expect, it } from 'vitest';
import { bacaKasusMateri } from '../konten/materiSementara';
import { cariPelajaran } from '../konten/sumber';
import { ringkasKasus } from '../riwayat';

it('kasus berkas pelajaran 12-1 berjudul nama kerabatnya', () => {
  const berkas = cariPelajaran('12-1-dzawil-arham')!.blok.flatMap(blok => (blok.jenis === 'kasusBerkas' ? [blok.berkas] : []));
  expect(berkas.length).toBeGreaterThan(0);
  for (const nama of berkas) expect(ringkasKasus(bacaKasusMateri(nama)!).judul).not.toBe('Belum ada ahli waris');
});
