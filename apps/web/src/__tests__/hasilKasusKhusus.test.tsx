import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { jalankan } from '@waris/latihan';
import { terapkanKeadaan } from '../keadaanOrang';
import { Hasil } from '../layar/Hasil';
import { daftarBabDari } from '../layar/Penjelasan';
import { hitungSisaHak } from '@waris/engine';

function dengan(ubah: (k: Kasus, anak: string) => Kasus): Kasus {
  let kasus: Kasus = { ...kasusBaru('L'), tirkah: { kotor: 1_200_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  for (const kunci of ['ISTRI', 'ANAK_LK', 'ANAK_LK'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
  return ubah(kasus, Object.values(kasus.graf.orang).find(o => o.idAyah === 'PEWARIS')!.id);
}

const janin = (k: Kasus): Kasus => ({ ...k, graf: { ...k.graf, orang: { ...k.graf.orang,
  J: { id: 'J', jenisKelamin: 'L', idAyah: 'PEWARIS', idIbu: Object.values(k.graf.orang).find(o => o.jenisKelamin === 'P')!.id, statusHidup: 'dalamKandungan', agama: 'islam' } } } });
const bersamaan = (keadaan: 'serentak' | 'terlupakan') => dengan((k, anak) => terapkanKeadaan(k, anak, { jenis: 'bersamaan', keadaan, tirkah: { kotor: 300_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } }));

describe('hasil kasus khusus (kerangka Hasil v6)', () => {
  it('taqdir (hilang): status sebagian ditahan, ubin uang ditahan, kelompok ditahan, tabel kemungkinan', () => {
    const kasus = dengan((k, anak) => terapkanKeadaan(k, anak, { jenis: 'hilang' }));
    render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getAllByText('Sebagian ditahan').length).toBeGreaterThan(0);
    expect(screen.getByRole('region', { name: /Uang ditahan/ })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /^Ditahan/ })).toBeTruthy();
    expect(screen.getByText(/menunggu kabar/)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Tabel kemungkinan' })).toBeTruthy();
    expect(screen.getAllByText(/masih hidup|sudah wafat/).length).toBeGreaterThan(0);
  });
  it('haml [SYF]: anak lk yang berbagi ashabah dengan janin belum menerima apa pun (KB 13a.4)', () => {
    const kasus = dengan(k => janin(k));
    render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getAllByText(/berbagi sisa dengan bayi/).length).toBeGreaterThan(0);
    expect(screen.getByText(/menunggu bayi lahir/)).toBeTruthy();
  });
  it('haml [SYF]: anak lk mitra wafat → istrinya "turun dari" dia, ditahan (R13-15)', () => {
    const kasus = dengan((k, anak) => {
      const denganJanin = janin(k);
      const istriAnak = { id: 'WX', jenisKelamin: 'P' as const, nama: 'Aisyah', statusHidup: 'hidup' as const, agama: 'islam' as const };
      return { ...denganJanin, urutanWafat: [anak], graf: { ...denganJanin.graf, orang: { ...denganJanin.graf.orang, WX: istriAnak, [anak]: { ...denganJanin.graf.orang[anak]!, statusHidup: 'wafat' } },
        pernikahan: [...denganJanin.graf.pernikahan, { idSuami: anak, idIstri: 'WX', status: 'utuh' }] } };
    });
    render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getAllByText(/turun dari .*, menunggu bayi lahir/).length).toBeGreaterThan(0);
    expect(screen.getByRole('region', { name: 'Kasus ini termasuk apa?' }).textContent).toContain('Bagian yang sudah pasti; sisanya ditahan');
  });
  it('gharqa serentak: tidak saling mewarisi, total dengan rincian per harta, tabel per harta', () => {
    render(<Hasil kasus={bersamaan('serentak')} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getByText(/Mereka tidak saling mewarisi/)).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Tabel per harta' })).toBeTruthy();
    expect(screen.getAllByRole('columnheader', { name: /^Harta / }).length).toBe(2);
    expect(screen.getAllByText(/ dari /).length).toBeGreaterThan(0);
  });
  it('haml dengan sisa pembulatan: baris selisih tampil supaya daftar menutup ke total (HSL-024)', () => {
    const dasar = dengan(k => ({ ...janin(k), pilihanJanin: 'hitungSekarang' as const, tirkah: { kotor: 1_200_007n, tajhiz: 0n, hutang: 0n, wasiat: 0n } }));
    render(<Hasil kasus={dasar} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getAllByText(/Sisa pembulatan/).length).toBeGreaterThan(0);
  });
  it('gharqa dua anak tanpa nama: kolom harta diberi nomor, tidak kembar (HSL-022)', () => {
    const kasus = dengan((k) => Object.values(k.graf.orang).filter(o => o.idAyah === 'PEWARIS').reduce((hasil, anak) =>
      terapkanKeadaan(hasil, anak.id, { jenis: 'bersamaan', keadaan: 'serentak', tirkah: { kotor: 300_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } }), k));
    render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    const judul = screen.getAllByRole('columnheader', { name: /^Harta / }).map(kolom => kolom.textContent);
    expect(new Set(judul).size).toBe(judul.length);
    expect(judul.some(nama => /Anak laki-laki ke-1/.test(nama ?? ''))).toBe(true);
  });
  it('gharqa terlupakan [SYF]: semua ditahan, dua kemungkinan urutan', () => {
    render(<Hasil kasus={bersamaan('terlupakan')} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Semua harta ditahan dulu' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /2 kemungkinan urutan/ })).toBeTruthy();
    expect(screen.getAllByText(/wafat lebih dulu/).length).toBeGreaterThan(1);
  });
  it('menunggu: ditunda, kelompok menunggu bayi lahir, tautan bagi sekarang mengubah pilihanJanin', () => {
    const kirim = vi.fn();
    const kasus = dengan(k => ({ ...janin(k), pilihanJanin: 'tunggu' }));
    expect(jalankan(kasus).jenis).toBe('menunggu');
    render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={kirim} />);
    expect(screen.getByRole('heading', { name: 'Pembagian menunggu bayi lahir' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /^Menunggu bayi lahir/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Bagi sekarang, sebagian ditahan/ }));
    const aksi = kirim.mock.calls.find(([a]) => a.jenis === 'UBAH_KASUS')![0];
    expect(aksi.ubah(kasus).pilihanJanin).toBe('hitungSekarang');
  });
  it('PERLU_INPUT batas kemungkinan: daftar orang, bukan pesan teknis', () => {
    // 9 orang hilang → 2⁹ = 512 > 256
    const kasus = dengan(k => {
      let hasil = k;
      for (let i = 0; i < 9; i++) hasil = { ...hasil, graf: tambahAhliWaris(hasil.graf, 'PEWARIS', 'ANAK_PR') };
      for (const o of Object.values(hasil.graf.orang).filter(o => o.idAyah === 'PEWARIS')) hasil = terapkanKeadaan(hasil, o.id, { jenis: 'hilang' });
      return hasil;
    });
    render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={() => {}} />);
    expect(screen.getByText(/Terlalu banyak yang belum pasti/)).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /Pastikan/ }).length).toBeGreaterThan(0);
  });

  const jalankanLangkah = (kasus: Kasus, idSesi: string) => {
    render(<Hasil kasus={kasus} idSesi={idSesi} tujuan="hitung" kirim={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Dari 1 sampai selesai/ }));
    const mode = () => screen.getByRole('dialog', { name: 'Langkah demi langkah' });
    for (let klik = 0; klik < 200 && !within(mode()).queryByRole('button', { name: 'Selesai' }); klik++) fireEvent.click(within(mode()).getByRole('button', { name: /Lanjut/ }));
    return mode();
  };
  it('langkah demi langkah: taqdir (hilang) punya meja kemungkinan dan kotak dengan bagian ditahan', () => {
    const mode = jalankanLangkah(dengan((k, anak) => terapkanKeadaan(k, anak, { jenis: 'hilang' })), 's-ldl-taqdir');
    expect(mode.querySelector('table')).toBeNull();
    expect(mode.querySelector('.kt.ditahan, .kt .ditahan')).toBeTruthy();
    fireEvent.click(within(mode).getByRole('button', { name: 'Selesai' }));
    expect(screen.queryByRole('dialog', { name: 'Langkah demi langkah' })).toBeNull();
  });
  it('langkah demi langkah: gharqa serentak berjalan sampai Selesai', () => {
    const mode = jalankanLangkah(bersamaan('serentak'), 's-ldl-gharqa');
    expect(mode.querySelector('.kotak-harta')).toBeTruthy();
    fireEvent.click(within(mode).getByRole('button', { name: 'Selesai' }));
  });
  describe('kartu sisa hak (7b) hanya untuk kasus biasa/munasakhat, tidak untuk taqdir dan gharqa', () => {
    const TAUTAN = 'Sudah ada yang menerima sebagian?';
    const denganIsian = (k: Kasus): Kasus => ({ ...k, sudahDiterima: { [Object.keys(k.graf.orang).find(id => id !== 'PEWARIS')!]: 1_000n } });
    const tanpaKartu = (kasus: Kasus) => {
      render(<Hasil kasus={kasus} idSesi="s" tujuan="hitung" kirim={() => {}} />);
      expect(screen.queryByText(TAUTAN)).toBeNull();
    };
    it('kontrol: kasus biasa memunculkan kartu', () => {
      render(<Hasil kasus={dengan(k => k)} idSesi="s" tujuan="hitung" kirim={() => {}} />);
      expect(screen.getByText(TAUTAN)).toBeTruthy();
    });
    it('jejak SISA_HAK masuk penjelasan hanya bila diberikan caller (kasus punya sudahDiterima)', () => {
      const kasus = dengan(k => k);
      const tampil = jalankan(kasus);
      if (tampil.jenis !== 'biasa' || tampil.hasil.status !== 'OK') throw new Error('bukan kasus biasa OK');
      const sisa = hitungSisaHak(tampil.hasil, 1_200_000n, { [Object.keys(tampil.hasil.tabel.baris[0]!.perOrang)[0]!]: 1_000n });
      if (sisa.status !== 'OK') throw new Error(sisa.status);
      const judul = (jejak: typeof sisa.jejak) => daftarBabDari(kasus, tampil, 'id', jejak).map(({ bab }) => bab.judul);
      expect(judul(sisa.jejak).some(teks => teks.endsWith('Sisa bagian setelah penerimaan di muka'))).toBe(true);
      expect(judul([]).some(teks => teks.endsWith('Sisa bagian setelah penerimaan di muka'))).toBe(false);
    });
    it('taqdir (hilang)', () => tanpaKartu(denganIsian(dengan((k, anak) => terapkanKeadaan(k, anak, { jenis: 'hilang' })))));
    it('gharqa serentak', () => tanpaKartu(denganIsian(bersamaan('serentak'))));
    it('gharqa terlupakan', () => tanpaKartu(denganIsian(bersamaan('terlupakan'))));
  });
});
