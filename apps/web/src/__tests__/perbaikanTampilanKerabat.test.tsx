// Cacat tampilan hasil tinjauan gabungan dan percobaan di browser pada cabang perbaikan kerabat terlewat.
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { sebutanHubungan } from '../format';
import { dariBerkas, keJson, rapikanKeadaan, type Kasus } from '../kasus';
import { kasusDariSusunan, SUSUNAN_CEPAT } from '../lab';
import { PertanyaanHamil } from '../layar/keadaan/PertanyaanHamil';
import { KisahHarta } from '../layar/periksa/KisahHarta';
import { PanggungPohon } from '../layar/wizard/PanggungPohon';
import { ringkasKasus } from '../riwayat';
import { isian, jawabSisanya, tambahAnak, tambahOrang } from './fixtures/isian';
import { keluargaBudi, tambah } from './fixtures/kanvas';
import { kasusBaru } from '../kasus';

const YATIM = { ayah: 'wafat', ibu: 'wafat' } as const;

/** Anak perempuan (bernama Siti) wafat lebih dulu, meninggalkan tiga cucu laki-laki; hanya yang pertama bernama. */
function tigaCucuDariAnakPr() {
  const putri = tambahOrang(isian(YATIM), 'anak', 'ANAK_PR', 'wafat');
  let kasus = { ...putri.kasus, graf: { ...putri.kasus.graf, orang: { ...putri.kasus.graf.orang, [putri.id]: { ...putri.kasus.graf.orang[putri.id]!, nama: 'Siti' } } } };
  const cucu = [0, 1, 2].map(() => {
    const satu = tambahAnak(kasus, putri.id, 'ANAK_LK');
    kasus = satu.kasus;
    return satu.id;
  });
  kasus = jawabSisanya(kasus);
  kasus = { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [cucu[0]!]: { ...kasus.graf.orang[cucu[0]!]!, nama: 'Umar' } } } };
  return { kasus, cucu };
}

it('sebutan hubungan orang bernama di antara saudara tak bernama tidak memuat "undefined"', () => {
  const { kasus, cucu } = tigaCucuDariAnakPr();
  expect(sebutanHubungan(kasus.graf, 'PEWARIS', cucu[0]!)).toBe('Anak laki-laki dari anak perempuan');
});

it('judul riwayat kasus dzawil arham hanya menyebut yang hidup; yang tak bernama disebut hubungannya', () => {
  const { judul } = ringkasKasus(tigaCucuDariAnakPr().kasus);
  expect(judul).not.toContain('Siti');
  expect(judul).toContain('Umar');
  expect(judul).toContain('2 Anak laki-laki dari anak perempuan');
});

it('berkas tanpa jawaban kelompok: dzawil arham yang belum pernah ditanya tidak dianggap terjawab', () => {
  const hasil = dariBerkas(JSON.stringify({ ...JSON.parse(keJson(keluargaBudi().kasus)), versi: 4, jawaban: undefined }));
  if (!hasil.berhasil) throw new Error(hasil.pesan);
  expect(hasil.kasus.jawaban!['saudara:PEWARIS']).toBe('ya');
  expect(hasil.kasus.jawaban!['dzawilArham:PEWARIS']).toBeUndefined();
});

it('kisah di Periksa menyebut semua kerabat hidup yang diisi, termasuk saudara', () => {
  render(<KisahHarta kasus={keluargaBudi().kasus} ubah={() => {}} kirim={() => {}} />);
  const teks = screen.getByTestId('narasi').textContent!;
  expect(teks).toContain('Andi');
  expect(teks).toContain('Rina');
});

function Hamil() {
  const [kasus, setKasus] = useState(() => {
    const istri = tambah(kasusBaru('L'), 'PEWARIS', 'ISTRI');
    return tambah(istri.kasus, 'PEWARIS', 'ANAK_LK').kasus;
  });
  return <PertanyaanHamil kasus={kasus} idMayit="PEWARIS" ubah={f => setKasus(k => rapikanKeadaan(f(k)))} />;
}

describe('dialog janin', () => {
  const tekanLanjut = () => {
    const lanjut = screen.getByRole('button', { name: /Lanjut/ }) as HTMLButtonElement;
    expect(lanjut.disabled).toBe(false);
    fireEvent.click(lanjut);
  };

  /** "Ada" → tambah → pilih ibunya. */
  const bukaDialog = () => {
    fireEvent.click(screen.getByRole('radio', { name: 'Ada' }));
    fireEvent.click(screen.getByRole('button', { name: /Tambah/ }));
    fireEvent.click(screen.getByRole('radio', { name: /Istri/ }));
    fireEvent.click(screen.getByRole('button', { name: /Lanjut/ }));
  };

  it('tombol Lanjut tidak pernah nonaktif; ditekan tanpa pilihan menunjukkan yang kurang', () => {
    render(<Hamil />);
    bukaDialog();
    expect(screen.queryByText('Pilih salah satu dulu untuk lanjut.')).toBeNull();
    tekanLanjut();
    expect(screen.getByText('Pilih salah satu dulu untuk lanjut.')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('radio').find(radio => radio.textContent === 'Almarhum')!);
    tekanLanjut();
    expect(screen.queryByText('Pilih salah satu dulu untuk lanjut.')).toBeNull();
    tekanLanjut();
    expect(screen.getByText('Pilih salah satu dulu untuk lanjut.')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Bayinya sudah lahir?' })).toBeTruthy();
  });

  it('hapus janin tidak sama namanya dengan hapus orang', () => {
    render(<Hamil />);
    bukaDialog();
    fireEvent.click(screen.getAllByRole('radio').find(radio => radio.textContent === 'Almarhum')!);
    tekanLanjut();
    fireEvent.click(screen.getByRole('radio', { name: /Belum lahir/ }));
    tekanLanjut();
    expect(screen.getByRole('button', { name: 'Hapus janin' })).toBeTruthy();
  });
});

it('contoh "Ibu dan saudara": Ayah yang belum ditanya tidak ditulis wafat di pohon', () => {
  const susunan = SUSUNAN_CEPAT.find(satu => satu.kunci === 'ibu-saudara')!;
  const { container } = render(<PanggungPohon kasus={kasusDariSusunan(susunan)} />);
  expect(container.textContent).toContain('Ibu');
  expect(container.textContent).not.toMatch(/wafat sebelum/i);
});
