// Beranda: tim tampil di halaman Tentang; kartu Latihan jujur soal asal angka (BRD-003).
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, test } from 'vitest';
import { daftarFaq, daftarSoalHitung } from '../konten/sumber';
import { Beranda } from '../layar/Beranda';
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
