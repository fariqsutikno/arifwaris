// Layar Hasil untuk data kasus versi 5: wafat bersamaan (di rantai dan sebagai gharqa) dan penyebab wafat yang dipindah.
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { GrafKeluarga } from '@waris/engine';
import { p } from '@waris/engine/fixtures/bab16';
import { bacaBerkasKasus, jalankan } from '@waris/latihan';
import { kasusLama, kasusMG1, kasusMG5 } from '../../../../packages/latihan/src/__tests__/fixtures/kasusV5';
import { ringkas } from '../hasil/ringkasan';
import { kasusBaru, type Kasus } from '../kasus';
import { Hasil } from '../layar/Hasil';

afterEach(cleanup);

const tampilkan = (kasus: Kasus) => render(<Hasil kasus={kasus} idSesi="uji-wafat-bersamaan" tujuan="hitung" kirim={() => {}} />);

/** Fixture tanpa nama; diberi nama = idnya supaya baris di layar bisa dicocokkan dengan tabel KB 16. */
const bernama = (kasus: Kasus): Kasus => ({ ...kasus, graf: { ...kasus.graf,
  orang: Object.fromEntries(Object.entries(kasus.graf.orang).map(([id, orang]) => [id, { ...orang, nama: id }])) } });

/** Teks daftar "Siapa dapat berapa" milik satu orang. */
const barisPembagian = (nama: RegExp) => within(screen.getByRole('region', { name: 'Siapa dapat berapa?' }))
  .getAllByRole('listitem').find(butir => nama.test(butir.textContent ?? ''))?.textContent;

function bacaLama(teks: string): Kasus {
  const hasil = bacaBerkasKasus(teks);
  if (!hasil.berhasil) throw hasil.galat;
  return hasil.kasus;
}

const DIPERBARUI = /Hasil ini diperbarui/;

describe('Hasil: wafat bersamaan', () => {
  it('MG1: WB 1/16, SB 5/8, WC 1/16, DC 1/4 (KB 16)', () => {
    tampilkan(bernama(kasusMG1()));
    expect(barisPembagian(/^\W*\w?WB/)).toMatch(/1\/16/);
    expect(barisPembagian(/SB \(/)).toMatch(/Rp 3\.00010\/16/);
    expect(barisPembagian(/^\W*\w?WC/)).toMatch(/1\/16/);
    expect(barisPembagian(/DC/)).toMatch(/1\/4/);
  });

  it('MG5: dua harta; harta C menyebut WC 7/24 dan SB 17/24', () => {
    tampilkan(bernama(kasusMG5()));
    const [hartaB, hartaC] = screen.getAllByRole('table');
    expect(hartaB!.textContent).toMatch(/Harta B.*Saham8/);
    expect(hartaC!.textContent).toMatch(/Harta C.*Saham24/);
    expect(within(hartaC!).getByRole('row', { name: /WC/ }).textContent).toMatch(/7Rp 700$/);
    expect(within(hartaC!).getByRole('row', { name: /SB/ }).textContent).toMatch(/17Rp 1\.700$/);
  });

  it('MG2 terlupakan di tengah rantai: alasan tampil, bukan layar kosong', () => {
    tampilkan({ ...kasusMG1(), urutanWafat: [{ anggota: ['B', 'C'], keadaan: 'terlupakan' }] });
    expect(screen.getByRole('alert').textContent).toMatch(/terlupakan.*belum didukung di tengah rantai/);
  });

  it('gharqa: sisa yang keluar tampil sendiri, selisih pembulatan hanya selisih pembulatan [R09-9]', () => {
    // H dan saudaranya S wafat bersamaan; masing-masing hanya meninggalkan istri (1/4), sisanya keluar.
    const wafat = { statusHidup: 'wafat' as const };
    const graf: GrafKeluarga = {
      idPewaris: 'H',
      orang: Object.fromEntries([p('F', 'L', wafat), p('H', 'L', { ...wafat, idAyah: 'F' }), p('S', 'L', { ...wafat, idAyah: 'F' }), p('I', 'P'), p('J', 'P')]
        .map(orang => [orang.id, { ...orang, nama: orang.id }])),
      pernikahan: [{ idSuami: 'H', idIstri: 'I', status: 'utuh' }, { idSuami: 'S', idIstri: 'J', status: 'utuh' }],
    };
    const harta = (kotor: bigint) => ({ kotor, tajhiz: 0n, hutang: 0n, wasiat: 0n });
    const kasus: Kasus = { ...kasusBaru('L'), graf, tirkah: harta(4001n), gharqa: { anggota: ['H', 'S'], keadaan: 'serentak', tirkah: { S: harta(2400n) } } };

    const ringkasan = ringkas(kasus, jalankan(kasus));
    expect(ringkasan.daftarSisaKeluar.map(({ id, nominal, keterangan }) => ({ id, nominal, keterangan }))).toEqual([
      { id: 'sisaKeluar:H', nominal: 3000n, keterangan: ' · dari H' }, { id: 'sisaKeluar:S', nominal: 1800n, keterangan: ' · dari S' }]);
    expect(ringkasan.sisaPembulatan).toBe(1n);

    tampilkan(kasus);
    expect(barisPembagian(/dari H/)).toMatch(/Rp 3\.000/);
    expect(barisPembagian(/dari S/)).toMatch(/Rp 1\.800/);
    // Pecahan dari harta asalnya, bukan perbandingan rupiah terhadap total tirkah.
    expect(barisPembagian(/dari H/)).toMatch(/3\/4 dari harta H/);
    const [hartaH] = screen.getAllByRole('table');
    expect(within(hartaH!).getByRole('row', { name: /baitul mal/i }).textContent).toMatch(/3Rp 3\.000$/);
  });
});

describe('Hasil: keterangan angka yang diperbarui', () => {
  it('kasus lama bertanda pembunuh dengan lebih dari satu almarhum', () => {
    tampilkan(bacaLama(kasusLama()));
    expect(screen.getByText('Hasil ini diperbarui. Sebelumnya BADU dianggap terhalang dari semua almarhum.')).toBeTruthy();
  });

  it('nama lebih dari satu digabung', () => {
    const kasus = bacaLama(kasusLama());
    tampilkan({ ...kasus, penyebabWafat: { PW: ['BADU', 'DEDI'] } });
    expect(screen.getByText(/Sebelumnya BADU dan DEDI dianggap/)).toBeTruthy();
  });

  it('tanpa penyebabDipindah tidak ada keterangan', () => {
    const { penyebabDipindah: _, ...kasus } = bacaLama(kasusLama());
    tampilkan(kasus);
    expect(screen.queryByText(DIPERBARUI)).toBeNull();
  });
});
