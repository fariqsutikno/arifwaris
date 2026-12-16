// BLJ-028: contoh berkas di pelajaran menampilkan tabel angka hasil (dari engine), bukan hanya tautan ke Lab.
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Materi } from '../layar/belajar/Materi';
import { daftarPelajaran } from '../konten/sumber';

it('pelajaran 12-1 (kasus berkas biasa) memuat tabel faraidh di bagian contoh', () => {
  const slug = daftarPelajaran().find(p => p.slug.startsWith('12-1'))!.slug;
  const { container } = render(<Materi slug={slug} />);
  expect(container.querySelectorAll('section.contoh-materi').length).toBeGreaterThan(0);
  expect(container.querySelectorAll('section.contoh-materi table.faraidh').length).toBeGreaterThan(0);
});
