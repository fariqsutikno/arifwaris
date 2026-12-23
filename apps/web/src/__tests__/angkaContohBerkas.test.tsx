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

// T101c: contoh berkas munasakhat, taqdir, dan gharqa juga menampilkan tabel angka (bentuk sama dengan layar Hasil).
for (const awalan of ['11-1', '11-3', '13-1', '14-2', '14-3', '14-5', '14-6']) {
  it(`pelajaran ${awalan} memuat tabel angka di bagian contoh`, () => {
    const slug = daftarPelajaran().find(p => p.slug.startsWith(awalan))!.slug;
    const { container } = render(<Materi slug={slug} />);
    expect(container.querySelectorAll('section.contoh-materi table').length).toBeGreaterThan(0);
  });
}

it('taqdir (14-2 mafqud) memakai tabel kemungkinan: bagian pasti + ditahan [KB 13.0]', () => {
  const slug = daftarPelajaran().find(p => p.slug.startsWith('14-2'))!.slug;
  const { container } = render(<Materi slug={slug} />);
  expect(container.querySelector('section.contoh-materi table.tabel-kemungkinan')).not.toBeNull();
});

it('tabel 14-6 [HNB] menyebut sumber sekunder [R13-19]', () => {
  const slug = daftarPelajaran().find(p => p.slug.startsWith('14-6'))!.slug;
  const { container } = render(<Materi slug={slug} />);
  expect(container.querySelector('section.contoh-materi .catatan-madzhab')?.textContent).toContain('sumber sekunder');
});
