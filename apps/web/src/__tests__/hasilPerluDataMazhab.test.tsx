// Ganti mazhab di Hasil: angka ditahan selama ada kerabat yang baru perlu ditanya di mazhab itu [K04-2].
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { Hasil } from '../layar/Hasil';
import { ModalBandingMadzhab } from '../layar/BandingMadzhab';
import { kasusBaru, type Kasus } from '../kasus';
import { isi, lengkapi } from '../isian/__tests__/keluargaUji';

afterEach(cleanup);

/** Ayah hidup, ibu wafat lebih dulu, satu anak laki-laki: nenek dari ayah hanya mewarisi di mazhab Hanbali. */
function kasusAyahAnak(): Kasus {
  let kasus = kasusBaru('L');
  for (const [kunci, keadaan] of [['AYAH', 'hidup'], ['IBU', 'sebelum'], ['ANAK_LK', 'hidup']] as const) kasus = isi(kasus, 'PEWARIS', kunci, keadaan).kasus;
  return { ...lengkapi(kasus), jenisKasus: 'nyata' };
}

test('mazhab Hanbali: yang tampil pertanyaannya, bukan angka', () => {
  const kirim = vi.fn();
  render(<Hasil kasus={{ ...kasusAyahAnak(), madzhab: 'hanbali' }} idSesi="uji" tujuan={null} kirim={kirim} />);
  expect(screen.getByRole('alert').textContent).toContain('Di mazhab Hanbali');
  expect(document.body.textContent).not.toContain('5/6');
  fireEvent.click(screen.getByRole('button', { name: 'Lengkapi data' }));
  expect(kirim).toHaveBeenCalledWith({ jenis: 'KE_LANGKAH', langkah: 3, fokusTanya: 'kakekNenek:PEWARIS' });
});

test('banding mazhab: kolom Hanbali ditandai perlu data tambahan, bukan belum didukung', () => {
  render(<ModalBandingMadzhab kasus={kasusAyahAnak()} aktif="syafii" sembunyiNominal saatPilih={() => {}} saatTutup={() => {}} />);
  expect(screen.getAllByText('Perlu data tambahan').length).toBeGreaterThan(0);
  expect(screen.getByText(/^Mazhab Hanbali.*perlu data tambahan\. Pilih mazhabnya untuk melengkapi\.$/)).toBeTruthy();
});
