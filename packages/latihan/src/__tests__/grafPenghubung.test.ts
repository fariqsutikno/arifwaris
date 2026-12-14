// Menghapus saudara tidak boleh meninggalkan orang tua penghubung yang dibuat otomatis untuknya (saran reviewer U-08).

import { expect, it } from 'vitest';
import { hapusAhliWaris, tambahAhliWaris } from '../grafAhliWaris';
import { kasusBaru } from '../kasus';

it('orang tua penghubung hilang bersama saudara terakhir', () => {
  const awal = kasusBaru('L').graf;
  const dengan = tambahAhliWaris(awal, 'PEWARIS', 'SAUDARA_KANDUNG');
  expect(Object.values(dengan.orang).filter(orang => orang.penghubung)).toHaveLength(2);
  const saudara = Object.values(dengan.orang).find(orang => !orang.penghubung && orang.id !== 'PEWARIS')!.id;
  const tanpa = hapusAhliWaris(dengan, saudara);
  expect(Object.keys(tanpa.orang)).toEqual(['PEWARIS']);
  expect(tanpa.orang.PEWARIS).toEqual(awal.orang.PEWARIS);
});

it('orang tua penghubung tetap bila masih ada saudara lain', () => {
  const dua = tambahAhliWaris(tambahAhliWaris(kasusBaru('L').graf, 'PEWARIS', 'SAUDARA_KANDUNG'), 'PEWARIS', 'SAUDARI_KANDUNG');
  const satu = Object.values(dua.orang).find(orang => !orang.penghubung && orang.id !== 'PEWARIS')!.id;
  expect(Object.values(hapusAhliWaris(dua, satu).orang).filter(orang => orang.penghubung)).toHaveLength(2);
});
