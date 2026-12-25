// Beranda: tim tampil di halaman Tentang; kartu Latihan jujur soal asal angka (BRD-003).
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, test } from 'vitest';
import { jalankan, kasusDariSoal } from '@waris/latihan';
import { daftarFaq, daftarSoalHitung } from '../konten/sumber';
import { Beranda } from '../layar/Beranda';
import { PeragaKasus } from '../layar/beranda/Peraga';
import { pecahanTeks, ringkas } from '../hasil/ringkasan';
import { catatLatihan } from '../progres';

const tampil = () => render(<Beranda kasusTerakhir={null} saatKeHitung={() => {}} saatCoba={() => {}} />);

test('kaki halaman: satu kalimat pendek; tautan Tentang hanya di KakiGlobal, tidak dobel', () => {
  tampil();
  expect(screen.queryByRole('link', { name: 'Tentang LabWaris' })).toBeNull();
  expect(screen.getByRole('contentinfo').textContent).not.toContain('Fariq bin Sutikno');
});

test('pertanyaan dijawab di Beranda, bukan pindah ke halaman FAQ', async () => {
  tampil();
  const [entri] = daftarFaq();
  expect(screen.queryByRole('link', { name: entri!.pertanyaan })).toBeNull();
  const lipatan = screen.getByText(entri!.pertanyaan).closest('details')!;
  lipatan.open = true;
  fireEvent(lipatan, new Event('toggle'));
  await waitFor(() => expect(lipatan.querySelector('.br-jawaban')!.textContent!.length).toBeGreaterThan(20), { timeout: 10_000 });
});

test('kartu latihan menyebut jumlah soal yang sudah dikerjakan, bukan pecahan dari seluruh bank', () => {
  localStorage.clear();
  catatLatihan('hitung', daftarSoalHitung()[0]!.kode, true, {});
  tampil();
  expect(screen.getByText(/^\d+ soal hitung dikerjakan$/)).toBeTruthy();
});

test('tamu baru: sapaan menyebut apa ini + satu ajakan; tanpa isian nama dan tanpa ajakan streak (BRD-023, BRD-024)', () => {
  localStorage.clear();
  render(<Beranda kasusTerakhir={null} saatKeHitung={() => {}} saatCoba={() => {}} saatMasuk={() => {}} />);
  expect(screen.getByText('Hitung pembagian warisan, lengkap dengan alasannya')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Coba contoh kasus' })).toBeTruthy();
  expect(screen.queryByLabelText('Siapa namamu?')).toBeNull();
  expect(screen.queryByText(/mulai streak/i)).toBeNull();
});

test('kartu hitung: pohon contoh dari engine hanya untuk pengguna baru; pengguna lama melihat bagian ahli warisnya', () => {
  localStorage.clear();
  const pohon = tampil().container.querySelector('.br-pohon')!;
  expect([...pohon.querySelectorAll('.angka')].map(angka => angka.textContent)).toEqual(['1/6', '1/6', '2/3']);
  const kasus = kasusDariSoal(daftarSoalHitung()[0]!.kasus);
  const lama = render(<Beranda kasusTerakhir={kasus} saatKeHitung={() => {}} saatCoba={() => {}} />).container;
  expect(lama.querySelector('.br-pohon')).toBeNull();
  expect(lama.querySelectorAll('.br-kartu .avatar-orang').length).toBeGreaterThan(0);
  const siap = { ...kasus, tirkah: { ...kasus.tirkah, kotor: 72_000_000n } };
  const ringkasan = ringkas(siap, jalankan(siap));
  const { container } = render(<PeragaKasus kasus={siap} lengkap />);
  expect([...container.querySelectorAll('.br-penerima b')].map(bagian => bagian.textContent))
    .toEqual(ringkasan.penerima.slice(0, 3).map(orang => pecahanTeks(orang.saham, ringkasan.penyebut, 'sederhana')));
});
