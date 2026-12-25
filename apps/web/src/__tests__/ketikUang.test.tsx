// Isian uang diketik tombol demi tombol: yang ditolak atau berkoma tetap terlihat, supaya ketikan lanjutannya tidak
// menyambung ke angka lama dan mengubah jumlahnya diam-diam.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import { acakDariBenih } from '../acakBerbenih';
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
  fireEvent.input(isian, { target: { value: value.slice(0, awal) + sisipan + value.slice(selectionEnd!), selectionStart: awal + sisipan.length, selectionEnd: awal + sisipan.length },
    ...(sisipan ? { inputType: 'insertText', data: sisipan } : { inputType: 'deleteContentBackward' }) });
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

const SEN = 'Tulis sampai rupiah penuh, tanpa sen.';

it.each([
  ['1500,500', '1500', KOMA], ['1.500,000', '1500', KOMA], ['1.5,000.000', '1', KOMA], ['12,5,000', '12', KOMA], ['1,500', '1', KOMA],
  ['1,500,000', '1500000', null], ['1500,0', '1500', null], ['1500,-', '1500', null],
  ['1500.50', '1500', SEN], ['1.5', '1', SEN], ['.5', '0', SEN], ['1.5000', '1', SEN], ['1500.', '1500', SEN],
  ['1.500.000', '1500000', null], ['1500.000', '1500000', null], ['1500000', '1500000', null],
  ['Rp 1.500.000.-', '1500000', null], ['Rp. 5000', '5000', null],
])('"%s" diketik tombol demi tombol: sesudah ditinggalkan tersimpan %s', (teks, nilai, galat) => {
  ketik(teks);
  fireEvent.blur(kotak());
  expect([tersimpan(), kotak().value, pesan()]).toEqual([nilai, nilai === '0' ? '' : Number(nilai).toLocaleString('id-ID'), galat]);
});

it('selama masih mengetik, titik yang kelompoknya belum lengkap tidak ditegur', () => {
  ketik('1.5');
  expect([kotak().value, tersimpan(), pesan()]).toEqual(['1.5', '1', null]);
});

it('menghapus digit dari angka yang titiknya sudah benar tetap membaca titik sebagai ribuan [T271]', () => {
  ketik('15000\b');
  expect([kotak().value, tersimpan()]).toEqual(['1.500', '1500']);
  cleanup();
  ketik('1.500.000\b');
  expect([kotak().value, tersimpan(), pesan()]).toEqual(['150.000', '150000', null]);
});

it('tempelan yang titiknya tidak membentuk ribuan disimpan bagian depannya dan ditegur', () => {
  render(<Uji />);
  fireEvent.input(kotak(), { target: { value: '1.5000' }, inputType: 'insertFromPaste' });
  expect([tersimpan(), kotak().value, pesan()]).toEqual(['1', '1', SEN]);
});

it('menimpa pilihan bukan menghapus: titik pada tempelan atau ketikan penggantinya tetap diperiksa', () => {
  ketik('999999999');
  fireEvent.input(kotak(), { target: { value: '1.5000' }, inputType: 'insertFromPaste' });
  expect([tersimpan(), pesan()]).toEqual(['1', SEN]);
  cleanup();
  ketik('1500000');
  kotak().setSelectionRange(0, kotak().value.length);
  for (const tombol of '.5') tekan(tombol);
  fireEvent.blur(kotak());
  expect([tersimpan(), pesan()]).toEqual(['0', SEN]);
});

// Teks sah menurut aturan: angka dengan titik ribuan utuh (boleh ",0", ",00", ",-", ".-") atau ribuan gaya Inggris dua koma ke atas.
const TEKS_SAH = /^(?:\d*|\d+(?:\.\d{3})*(?:,0{1,2}|[,.]-)?|\d{1,3}(?:,\d{3}){2,})$/;

it('acak: sesudah ditinggalkan yang tampil = yang tersimpan, tidak pernah membesar, dan teks tak sah selalu ditegur', () => {
  const tombol = ['0', '0', '0', '1', '5', '9', '.', ',', 'a', '-', '\b'];
  const acak = acakDariBenih('isian-uang');
  for (let putaran = 0; putaran < 600; putaran++) {
    const urutan = Array.from({ length: 1 + Math.floor(acak() * 11) }, () => tombol[Math.floor(acak() * tombol.length)]!);
    render(<Uji />);
    kotak().focus();
    for (const satu of urutan) tekan(satu);
    const terlihat = kotak().value;
    fireEvent.blur(kotak());
    const jejak = `${JSON.stringify(urutan.join(''))} terlihat "${terlihat}"`;
    const nilai = BigInt(tersimpan()!);
    expect(kotak().value, jejak).toBe(nilai === 0n ? '' : Number(nilai).toLocaleString('id-ID'));
    const angkaDiketik = urutan.join('').replace(/\D/g, '');
    expect(nilai <= BigInt(angkaDiketik || '0'), jejak).toBe(true);
    if (!TEKS_SAH.test(terlihat)) expect(pesan(), jejak).not.toBeNull();
    cleanup();
  }
});

it('Q5: pesan dibuang saat "tidak punya harta" mengatur nilai yang sama-sama 0', () => {
  function Bersamaan() {
    const [kotor, setKotor] = useState<bigint>();
    return <><IsianUang id="uang" label="Harta" nilai={kotor ?? 0n} tampilkanNol={kotor === 0n} saatUbah={(n, kosong) => setKotor(kosong ? undefined : n)} />
      <button type="button" onClick={() => setKotor(0n)}>tidak punya</button></>;
  }
  render(<Bersamaan />);
  tekan('a');
  expect(pesan()).not.toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'tidak punya' }));
  expect([kotak().value, pesan()]).toEqual(['0', null]);
});

// V8: seret-lepas dan penggantian teks (ejaan otomatis) sama utuhnya dengan tempelan.
it.each(['insertFromDrop', 'insertReplacementText'])('%s "1.5000" tidak diam-diam menjadi 15.000', inputType => {
  ketik('999999999');
  fireEvent.input(kotak(), { target: { value: '1.5000' }, inputType });
  expect(tersimpan()).not.toBe('15000');
  expect(pesan()).not.toBeNull();
});
