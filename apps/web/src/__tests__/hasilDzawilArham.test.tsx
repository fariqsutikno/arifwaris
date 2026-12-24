// Orang tak bernama disebut di Hasil sama seperti di isian, bukan "Kerabat N".
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { jalankan } from '@waris/latihan';
import { namaOrang } from '../format';
import { selesaikanJalur } from '../hubunganPohon';
import { tambahBaris, tambahDzawilArham } from '../isianBagian';
import type { Kasus } from '../kasus';
import { pilihKeadaan } from '../keadaanBaris';
import { buatBagian } from '../kelompok';
import { Hasil } from '../layar/Hasil';
import { daftarBabDari } from '../layar/Penjelasan';
import { ringkasKasus } from '../riwayat';
import { isian, jawabSisanya, orangBaru, tambahOrang } from './fixtures/isian';

function denganBibi(awal: Kasus): Kasus {
  const hasil = selesaikanJalur(awal.graf, 'PEWARIS', 'bibiDariAyah', {});
  if (!('graf' in hasil)) throw new Error('bibi gagal dibuat');
  const kasus = pilihKeadaan(tambahDzawilArham(awal, hasil.graf), hasil.idBaru, 'hidup', 'PEWARIS');
  return { ...kasus, tirkah: { ...kasus.tirkah, kotor: 1_000_000n }, saya: null, pintu: 'baru' };
}
const YATIM = { ayah: 'wafat', ibu: 'wafat' } as const;
function cucuDanBibi(): Kasus {
  const putri = tambahOrang(isian(YATIM), 'anak', 'ANAK_PR', 'wafat');
  const sesudah = tambahBaris(putri.kasus, buatBagian('anak', putri.id), 'ANAK_LK');
  return denganBibi(jawabSisanya(pilihKeadaan(sesudah, orangBaru(putri.kasus, sesudah), 'hidup', putri.id)));
}
const istriDanBibi = () => denganBibi(jawabSisanya(isian({ ...YATIM, pasangan: true })));

const CUCU = 'Anak laki-laki dari anak perempuan';
/** Semua teks narasi (penjelasan lengkap) dalam satu untai. */
const narasi = (kasus: Kasus) => daftarBabDari(kasus, jalankan(kasus))
  .flatMap(({ bab }) => bab.daftarBaris.flatMap(baris => baris.daftarPotongan.map(potongan => potongan.teks))).join('');

describe.each([
  ['cucu dari anak perempuan + bibi', cucuDanBibi, [CUCU, 'Saudari ayah'], ['Ayah', 'Ibu', 'Anak perempuan']],
  ['istri + bibi', istriDanBibi, ['Istri', 'Saudari ayah'], ['Ayah', 'Ibu']],
])('Hasil: %s', (_, buat, penerima, diPohon) => {
  it('menyebut tiap orang seperti di isian', () => {
    const { container } = render(<Hasil kasus={buat()} idSesi="uji" tujuan={null} kirim={() => {}} />);
    const teks = container.textContent!;
    expect(teks).not.toMatch(/Kerabat \d|Belum ada ahli waris/);
    for (const sebutan of [...penerima, ...diPohon]) expect(teks).toContain(sebutan);
  });

  it('judul kasus menyebut penerimanya', () => {
    const { judul } = ringkasKasus(buat());
    for (const sebutan of penerima) expect(judul).toContain(sebutan);
  });

  it('penjelasan dan penjelasan per orang memakai sebutan itu', () => {
    const kasus = buat();
    expect(narasi(kasus)).toContain('saudari ayah');
    expect(narasi(kasus)).not.toMatch(/kerabat (pertama|kedua)/i);
    render(<Hasil kasus={kasus} idSesi="uji" tujuan={null} kirim={() => {}} />);
    fireEvent.click(screen.getAllByRole('button', { name: /Saudari ayah/ })[0]!);
    expect(screen.getByRole('dialog').textContent).toMatch(/saudari ayah/);
    expect(screen.getByRole('dialog').textContent).not.toMatch(/kerabat (pertama|kedua)/i);
  });
});

it('dua orang dengan hubungan yang sama tetap bisa dibedakan', () => {
  let kasus = isian(YATIM);
  for (let ke = 0; ke < 2; ke++) kasus = tambahOrang(kasus, 'anak', 'ANAK_PR', 'wafat').kasus;
  const sebutan = Object.keys(kasus.graf.orang).filter(id => kasus.graf.orang[id]!.idAyah === 'PEWARIS')
    .map(id => namaOrang(kasus.graf, {}, id));
  expect(sebutan).toEqual(['Anak perempuan 1', 'Anak perempuan 2']);
});
