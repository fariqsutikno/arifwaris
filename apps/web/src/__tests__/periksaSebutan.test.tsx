import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { kasusBaru } from '../kasus';
import { babakKisah } from '../kisah';
import { BabakKisah } from '../layar/periksa/BabakKisah';
import { tambah } from './fixtures/kanvas';

it('kalimat Periksa menyebut anak dari almarhum belakangan lewat orang tuanya', () => {
  const putra = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK');
  const putri = tambah(putra.kasus, 'PEWARIS', 'ANAK_PR');
  const cucu = tambah(putri.kasus, putri.id, 'ANAK_LK');
  const kasus = { ...cucu.kasus, urutanWafat: [putra.id, putri.id] };
  const { container } = render(<>{babakKisah(kasus).map(babak =>
    <BabakKisah key={babak.idMayit} kasus={kasus} babak={babak} ubah={() => {}} kirim={() => {}} terbuka={false} saatBuka={() => {}} saatTutup={() => {}} />)}</>);
  expect(container.textContent).toMatch(/anak laki-laki dari anak perempuan/i);
  expect(container.textContent).not.toMatch(/saudari/i);
});
