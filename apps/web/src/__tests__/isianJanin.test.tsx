// Isian saat ada janin, keterangan wafat di pohon, dan dialog tambah kerabat yang tombolnya tak pernah nonaktif.
import type { IdOrang } from '@waris/engine';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { labelBawaan, tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { jawabLanjutan, pilihKeadaan } from '../keadaanBaris';
import { namaSingkat, tambahJanin } from '../keadaanOrang';
import { DialogKeadaan } from '../layar/keadaan/DialogKeadaan';
import { PilihanMenunggu } from '../layar/PeriksaCerita';
import { KisahHarta } from '../layar/periksa/KisahHarta';
import { DialogTambahHubungan } from '../layar/wizard/DialogTambahHubungan';
import { DialogTambahOrang } from '../layar/wizard/DialogTambahOrang';
import { RingkasanSamping } from '../layar/wizard/RingkasanSamping';
import { keteranganMeninggal, waktuMeninggal } from '../penandaMeninggal';
import { posisiPerluDitanya } from '../ujiHipotetis';
import { cari } from '../isian/__tests__/keluargaUji';
import { jawabAda } from '../isian/perubahan';
import { dikurangiOleh } from '../isian/siapaDitanya';
import { tambah } from './fixtures/kanvas';

const adaJanin = (kasus: Kasus) => Object.values(kasus.graf.orang).some(orang => orang.statusHidup === 'dalamKandungan');
const idJanin = (kasus: Kasus) => Object.values(kasus.graf.orang).find(orang => orang.statusHidup === 'dalamKandungan')!.id;

/** Istri hamil dari almarhum; pertanyaan lain belum dijawab. */
function istriHamil(): Kasus {
  const istri = tambah(kasusBaru('L'), 'PEWARIS', 'ISTRI');
  return tambahJanin(istri.kasus, istri.id, 'PEWARIS');
}
/** Ibu hamil dari ayah almarhum: janinnya saudara kandung. */
function ibuHamil(ayah: 'hidup' | 'wafat'): Kasus {
  const satu = tambah(kasusBaru('L'), 'PEWARIS', 'AYAH', { statusHidup: ayah });
  const dua = tambah(satu.kasus, 'PEWARIS', 'IBU');
  return tambahJanin(dua.kasus, dua.id, satu.id);
}

import { jawabSisanya } from './fixtures/isian';

describe('pertanyaan Anak dan Saudara sesudah janin dicatat', () => {
  it('Anak tetap ditanyakan', () => {
    expect(cari(istriHamil(), 'anak:PEWARIS')!.kurang).not.toBeNull();
  });

  it.each([['Anak', istriHamil(), 'anak:PEWARIS'], ['Saudara', ibuHamil('wafat'), 'saudara:PEWARIS']] as const)('%s dijawab Tidak: janin tetap ada', (_nama, kasus, id) => {
    // Saudara baru muncul sesudah pertanyaan sebelumnya dijawab.
    const awal = id === 'saudara:PEWARIS' ? jawabSisanya(kasus, id) : kasus;
    const p = cari(awal, id)!;
    expect(p.orang).toEqual([]);
    const sesudah = jawabAda(awal, p, false);
    expect(adaJanin(sesudah)).toBe(true);
    expect(cari(sesudah, id)!.kurang).toBeNull();
  });
});

describe('sebutan janin', () => {
  it('janin tidak disebut "Anak laki-laki" dan tidak ikut dinomori bersama anak yang sudah lahir', () => {
    const { kasus, id } = tambah(istriHamil(), 'PEWARIS', 'ANAK_LK');
    expect(namaSingkat(kasus, idJanin(kasus))).toBe('Janin');
    expect(labelBawaan(kasus.graf, 'PEWARIS', id)).toBe('Anak laki-laki');
  });

  it('Periksa menulis janin belum lahir, bukan "belum dipastikan masih hidup"', () => {
    render(<KisahHarta kasus={istriHamil()} ubah={() => {}} kirim={() => {}} />);
    const narasi = screen.getAllByTestId('narasi')[0]!.textContent!;
    expect(narasi).toMatch(/[Jj]anin.*belum lahir/);
    expect(narasi).not.toMatch(/belum dipastikan/);
  });

  it('Ringkasan kasus: janin tidak digabung dengan anak laki-laki', () => {
    render(<RingkasanSamping kasus={tambah(istriHamil(), 'PEWARIS', 'ANAK_LK').kasus} />);
    expect(screen.getAllByRole('listitem').map(baris => baris.textContent)).toEqual(expect.arrayContaining(['Janin', 'Anak laki-laki']));
  });
});

it('Ringkasan kasus menyertakan dzawil arham', () => {
  const putri = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_PR', { statusHidup: 'wafat' });
  render(<RingkasanSamping kasus={tambah(putri.kasus, putri.id, 'ANAK_LK').kasus} />);
  expect(screen.getByText('Anak laki-laki dari anak perempuan')).toBeTruthy();
});

describe('keterangan wafat di pohon', () => {
  it('belum dijawab sebelum atau sesudah: cukup "wafat"', () => {
    const { kasus, id } = tambah(kasusBaru('L'), 'PEWARIS', 'AYAH');
    const wafat = pilihKeadaan(kasus, id, 'wafat', 'PEWARIS');
    expect(keteranganMeninggal(waktuMeninggal(wafat, id)!)).toBe('wafat');
    const dijawab = jawabLanjutan(wafat, id, 'PEWARIS', { jenis: 'wafat', waktu: 'sebelum' });
    expect(keteranganMeninggal(waktuMeninggal(dijawab, id)!)).toBe('wafat sebelum almarhum');
  });

  it('kakek yang hanya menyambungkan paman dan belum ditanya tidak ditandai wafat', () => {
    const dasar = kasusBaru('L');
    const kasus = { ...dasar, graf: tambahAhliWaris(dasar.graf, 'PEWARIS', 'PAMAN_KANDUNG') };
    const kakek = kasus.graf.orang[kasus.graf.orang.PEWARIS!.idAyah!]!.idAyah as IdOrang;
    expect(waktuMeninggal(kasus, kakek)).toBeNull();
  });
});

describe('siapa yang ditanya bila ada janin', () => {
  it('ayah dan ibu hidup: kakek, nenek, dan paman tidak ditanya', () => {
    let kasus = istriHamil();
    kasus = tambah(kasus, 'PEWARIS', 'AYAH').kasus;
    kasus = tambah(kasus, 'PEWARIS', 'IBU').kasus;
    for (const kunci of ['KAKEK', 'NENEK_DARI_AYAH', 'NENEK_DARI_IBU', 'PAMAN_KANDUNG'] as const) expect(posisiPerluDitanya(kasus, 'PEWARIS', kunci)).toBe(false);
  });

  it('saudara tetap ditanya: mengurangi ibu bila janin lahir tidak hidup [R06-6]', () => {
    let kasus = istriHamil();
    kasus = tambah(kasus, 'PEWARIS', 'AYAH').kasus;
    const ibu = tambah(kasus, 'PEWARIS', 'IBU');
    kasus = ibu.kasus;
    expect(dikurangiOleh(kasus, 'PEWARIS', 'PEWARIS', 'SAUDARA_KANDUNG')).toContain(ibu.id);
  });

  it('ayah wafat dan janinnya bisa perempuan: paman tetap ditanya', () => {
    const kasus = tambah(istriHamil(), 'PEWARIS', 'AYAH', { statusHidup: 'wafat' }).kasus;
    expect(posisiPerluDitanya(kasus, 'PEWARIS', 'PAMAN_KANDUNG')).toBe(true);
  });
});

describe('tombol tidak pernah nonaktif; yang kurang disebut sesudah ditekan', () => {
  const tekan = (nama: RegExp) => {
    const tombol = screen.getByRole('button', { name: nama }) as HTMLButtonElement;
    expect(tombol.disabled).toBe(false);
    fireEvent.click(tombol);
  };
  const { kasus, id } = tambah(kasusBaru('L'), 'PEWARIS', 'AYAH');

  it('tambah anak', () => {
    const saatSelesai = vi.fn();
    render(<DialogTambahOrang kasus={kasus} idOrang="PEWARIS" aksi="anak" saatSelesai={saatSelesai} saatBatal={() => {}} />);
    expect(screen.queryByText(/Lengkapi isian di atas dulu/)).toBeNull();
    tekan(/Simpan/);
    expect(screen.getByText(/Lengkapi isian di atas dulu/)).toBeTruthy();
    expect(saatSelesai).not.toHaveBeenCalled();
  });

  it('tambah bibi: pertanyaan menyebut saudara siapa', () => {
    render(<DialogTambahHubungan kasus={kasus} idPusat="PEWARIS" hubungan="bibiDariAyah" saatSelesai={() => {}} saatBatal={() => {}} />);
    expect(screen.getByRole('radiogroup', { name: 'Hubungannya dengan ayah almarhum' })).toBeTruthy();
    tekan(/Simpan/);
    expect(screen.getByText(/Lengkapi isian di atas dulu/)).toBeTruthy();
  });

  it('dialog keadaan', () => {
    render(<DialogKeadaan kasus={kasus} idOrang={id} saatSelesai={() => {}} saatBatal={() => {}} />);
    tekan(/Lanjut/);
    expect(screen.getByText('Pilih salah satu dulu untuk lanjut.')).toBeTruthy();
  });

  it('pilihan menunggu kelahiran', () => {
    const kirim = vi.fn();
    render(<PilihanMenunggu kirim={kirim} />);
    tekan(/Lanjut/);
    expect(screen.getByText('Pilih salah satu dulu untuk lanjut.')).toBeTruthy();
    expect(kirim).not.toHaveBeenCalled();
  });
});
