import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { kasusBaru } from '../kasus';
import { babakKisah } from '../kisah';
import { BabakKisah } from '../layar/periksa/BabakKisah';
import type { Kasus } from '../kasus';
import { saudaraSeibuDenganJanin } from '../isian/__tests__/alat';
import { tambah } from './fixtures/kanvas';

it('kalimat Periksa menyebut anak dari almarhum belakangan lewat orang tuanya', () => {
  const putra = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK');
  const putri = tambah(putra.kasus, 'PEWARIS', 'ANAK_PR');
  const cucu = tambah(putri.kasus, putri.id, 'ANAK_LK');
  const kasus = { ...cucu.kasus, urutanWafat: [putra.id, putri.id] };
  const periksa = teksPeriksa(kasus);
  expect(periksa).toMatch(/anak laki-laki dari anak perempuan/i);
  expect(periksa).not.toMatch(/saudari/i);
});

it('kalimat Periksa menyebut janin sebagai janin, bukan sebagai anak yang sudah lahir', () => {
  const periksa = teksPeriksa(saudaraSeibuDenganJanin({ jumlahAnak: 2, jumlahIstriHamil: 1 }).kasus);
  expect(periksa).toContain('Janin dari Saudara laki-laki seibu belum lahir');
  expect(periksa).not.toMatch(/ke-0/);
});

const teksPeriksa = (kasus: Kasus) => render(<>{babakKisah(kasus).map(babak =>
  <BabakKisah key={babak.idMayit} kasus={kasus} babak={babak} ubah={() => {}} kirim={() => {}} terbuka={false} saatBuka={() => {}} saatTutup={() => {}} />)}</>).container.textContent;
