// Isian saat ada janin, keterangan wafat di pohon, dan dialog tambah kerabat yang tombolnya tak pernah nonaktif.
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { labelBawaan, tambahAhliWaris } from '../checklist';
import { dampakAdaKeTidak, jawabAdaTidak } from '../isianBagian';
import { kasusBaru, rapikanKeadaan, type Kasus } from '../kasus';
import { jawabLanjutan, pilihKeadaan } from '../keadaanBaris';
import { namaSingkat, tambahJanin } from '../keadaanOrang';
import { anggotaBagian, bagianLengkap, buatBagian, daftarBagian, kekuranganBagian } from '../kelompok';
import { DialogKeadaan } from '../layar/keadaan/DialogKeadaan';
import { PilihanMenunggu } from '../layar/PeriksaCerita';
import { KisahHarta } from '../layar/periksa/KisahHarta';
import { DialogTambahHubungan } from '../layar/wizard/DialogTambahHubungan';
import { DialogTambahOrang } from '../layar/wizard/DialogTambahOrang';
import { RingkasanSamping } from '../layar/wizard/RingkasanSamping';
import { KanvasKeluarga } from '../layar/keluarga/KanvasKeluarga';
import { keteranganMeninggal, waktuMeninggal } from '../penandaMeninggal';
import { pertanyaanBagian, ringkasanBagian } from '../ringkasanBagian';
import { penambahanMengubah, posisiPerluDitanya } from '../ujiHipotetis';
import { tambah } from './fixtures/kanvas';

const ANAK = buatBagian('anak', 'PEWARIS');
const SAUDARA = buatBagian('saudara', 'PEWARIS');
const adaJanin = (kasus: Kasus) => Object.values(kasus.graf.orang).some(orang => orang.statusHidup === 'dalamKandungan');
const idJanin = (kasus: Kasus) => Object.values(kasus.graf.orang).find(orang => orang.statusHidup === 'dalamKandungan')!.id;

/** Istri hamil dari almarhum; bagian lain belum dijawab. */
function istriHamil(): Kasus {
  const istri = tambah({ ...kasusBaru('L'), hamilDijawab: [], kelompokDijawab: { PEWARIS: ['pasangan'] } }, 'PEWARIS', 'ISTRI');
  return { ...tambahJanin(istri.kasus, istri.id, 'PEWARIS'), hamilDijawab: [istri.id] };
}
/** Ibu hamil dari ayah almarhum: janinnya saudara kandung. */
function ibuHamil(ayah: 'hidup' | 'wafat'): Kasus {
  const satu = tambah(kasusBaru('L'), 'PEWARIS', 'AYAH', { statusHidup: ayah });
  const dua = tambah(satu.kasus, 'PEWARIS', 'IBU');
  return tambahJanin(dua.kasus, dua.id, satu.id);
}

function Kanvas({ awal, fokus, saatUbah }: { awal: Kasus; fokus: string; saatUbah: (kasus: Kasus) => void }) {
  const [kasus, setKasus] = useState(awal);
  saatUbah(kasus);
  return <KanvasKeluarga kasus={kasus} ubah={f => setKasus(k => rapikanKeadaan(f(k)))} tandaiKurang={false} saatSelesai={() => {}} fokusBagian={{ id: fokus, kali: 1 }} />;
}

describe('bagian Anak dan Saudara sesudah janin dicatat', () => {
  it('Anak tetap ditanyakan, dan pertanyaannya menyisihkan yang masih dikandung', () => {
    const kasus = istriHamil();
    expect(kekuranganBagian(kasus, ANAK)).toContainEqual({ jenis: 'jawaban' });
    expect(pertanyaanBagian(kasus, ANAK)).toMatch(/^Selain yang masih dikandung/);
  });

  it.each([['Anak', istriHamil(), ANAK], ['Saudara', ibuHamil('wafat'), SAUDARA]] as const)('%s dijawab Tidak: janin tetap ada, tanpa peringatan "ikut terhapus"', (_nama, kasus, bagian) => {
    expect(anggotaBagian(kasus, bagian)).toEqual([]);
    expect(dampakAdaKeTidak(kasus, bagian)).toEqual([]);
    const sesudah = jawabAdaTidak(kasus, bagian, false);
    expect(adaJanin(sesudah)).toBe(true);
    expect(bagianLengkap(sesudah, bagian)).toBe(true);
    expect(ringkasanBagian(sesudah, bagian)).toBe('Janin');
  });

  it('bayi yang ternyata sudah lahir tampil sebagai anak; Lanjut langsung menjawab bagian Anak', () => {
    const anak = tambah({ ...kasusBaru('L'), kelompokDijawab: { PEWARIS: ['pasangan'] } }, 'PEWARIS', 'ANAK_LK');
    let kini = anak.kasus;
    render(<Kanvas awal={anak.kasus} fokus={ANAK.id} saatUbah={kasus => { kini = kasus; }} />);
    fireEvent.click(screen.getByRole('button', { name: /^(Lanjut|Selesai)/ }));
    expect(bagianLengkap(kini, ANAK)).toBe(true);
  });
});

it('dzawil arham dijawab Tidak: janin anak perempuan tetap ada', () => {
  const putri = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_PR');
  const suami = { ...putri.kasus.graf.orang[putri.id]!, id: 'MANTU', jenisKelamin: 'L' as const, idAyah: undefined, idIbu: undefined };
  const kasus = tambahJanin({ ...putri.kasus, graf: { ...putri.kasus.graf, orang: { ...putri.kasus.graf.orang, MANTU: suami } } } as unknown as Kasus, putri.id, 'MANTU');
  expect(adaJanin(jawabAdaTidak(kasus, buatBagian('dzawilArham', 'PEWARIS'), false))).toBe(true);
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
    const dasar = { ...kasusBaru('L'), kelompokDijawab: { PEWARIS: ['orangTua'] } } as Kasus;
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
    kasus = tambah(kasus, 'PEWARIS', 'IBU').kasus;
    expect(penambahanMengubah(kasus, 'PEWARIS', ['SAUDARA_KANDUNG', 'SAUDARA_KANDUNG'])).toBe(true);
    expect(daftarBagian({ ...kasus, kelompokDijawab: { PEWARIS: ['pasangan', 'anak', 'orangTua'] } }).map(bagian => bagian.jenis)).toContain('saudara');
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
