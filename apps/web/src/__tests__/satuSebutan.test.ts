// Orang kembar disebut satu bentuk di semua layar: "Anak laki-laki ke-1".
import { expect, it } from 'vitest';
import { namaOrang, sebutanHubungan } from '../format';
import { nomorKembar } from '../latihan';
import { sebutan } from '../isian/sebutan';
import { isian, jawabSisanya, tambahDzawil } from './fixtures/isian';

it('dua orang sehubungan dinomori "ke-N" di Hasil, latihan, dan isian', () => {
  const awal = jawabSisanya(isian({ ayah: 'wafat', ibu: 'wafat', pasangan: true }));
  const { kasus, id } = tambahDzawil(tambahDzawil(awal, 'bibiDariAyah').kasus, 'bibiDariAyah');
  const bernomor = sebutan(kasus, id);
  expect(bernomor).toMatch(/ ke-2$/);
  expect(sebutanHubungan(kasus.graf, 'PEWARIS', id)).toBe(bernomor);
  expect(namaOrang(kasus.graf, {}, id)).toBe(bernomor);
  expect(nomorKembar(['Anak', 'Anak'])).toEqual(['Anak ke-1', 'Anak ke-2']);
});
