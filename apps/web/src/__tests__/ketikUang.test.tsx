// Isian uang diketik tombol demi tombol: yang ditolak atau berkoma tetap terlihat, supaya ketikan lanjutannya tidak
// menyambung ke angka lama dan mengubah jumlahnya diam-diam.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import { IsianUang } from '../layar/wizard/IsianUang';

afterEach(cleanup);

function Uji() {
  const [nilai, setNilai] = useState(0n);
  return <><IsianUang id="uang" label="Harta" nilai={nilai} saatUbah={setNilai} />
    <button type="button" onClick={() => setNilai(lama => lama + 1_000_000n)}>tambah</button><output>{String(nilai)}</output></>;
}
const kotak = () => screen.getByLabelText<HTMLInputElement>('Harta');
const tersimpan = () => document.querySelector('output')!.textContent;
const pesan = () => document.querySelector('.pesan-galat')?.textContent ?? null;
/** Satu tombol di posisi kursor, seperti browser; '\b' = Backspace. */
function tekan(tombol: string) {
  const isian = kotak();
  const { value, selectionStart, selectionEnd } = isian;
  const awal = tombol === '\b' && selectionStart === selectionEnd ? Math.max(0, selectionStart! - 1) : selectionStart!;
  const sisipan = tombol === '\b' ? '' : tombol;
  fireEvent.change(isian, { target: { value: value.slice(0, awal) + sisipan + value.slice(selectionEnd!), selectionStart: awal + sisipan.length, selectionEnd: awal + sisipan.length } });
}
function ketik(teks: string) {
  render(<Uji />);
  kotak().focus();
  for (const tombol of teks) tekan(tombol);
}
const KOMA = 'Tulis tanpa koma, sampai rupiah penuh.';

it.each([
  ['1500,50', '1.500,50', '1500', '1.500', KOMA],
  ['1.000,00', '1.000,00', '1000', '1.000', null],
  ['-5', '-5', '0', '', 'Jumlahnya tidak bisa minus.'],
  ['15a0', '15a0', '15', '15', 'Tulis angkanya saja, tanpa huruf.'],
])('"%s": selama fokus tampil apa adanya; sesudah ditinggalkan kotak = yang tersimpan', (teks, selamaFokus, nilai, sesudah, galat) => {
  ketik(teks);
  expect([kotak().value, tersimpan(), pesan()]).toEqual([selamaFokus, nilai, galat]);
  fireEvent.blur(kotak());
  expect([kotak().value, tersimpan(), pesan()]).toEqual([sesudah, nilai, galat]);
});

it('menghapus ",50" menghilangkan pesan', () => {
  ketik('1500,50\b\b\b');
  expect([kotak().value, tersimpan(), pesan()]).toEqual(['1.500', '1500', null]);
});

it('menghapus digit di tengah: kursor tetap di tempatnya', () => {
  ketik('123456');
  kotak().setSelectionRange(3, 3);   // 123|.456
  tekan('\b');
  expect([kotak().value, tersimpan(), kotak().selectionStart]).toEqual(['12.456', '12456', 2]);
});

it('draf dan pesannya dibuang bila nilai diubah dari luar', () => {
  ketik('1500,5');
  fireEvent.click(screen.getByRole('button', { name: 'tambah' }));
  expect([kotak().value, pesan()]).toEqual(['1.001.500', null]);
});
