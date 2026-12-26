import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { kasusBaru, type Kasus } from '../kasus';
import { LangkahHarta } from '../layar/wizard/LangkahHarta';
import { LangkahKewajiban } from '../layar/wizard/LangkahKewajiban';

let terakhir: Kasus;
function Uji({ Langkah, awal }: { Langkah: typeof LangkahHarta; awal: Kasus }) {
  const [kasus, setKasus] = useState(awal);
  terakhir = kasus;
  return <Langkah kasus={kasus} ubah={ubah => setKasus(ubah)} />;
}

it('titik ribuan muncul langsung saat mengetik, dengan prefix Rp', () => {
  render(<Uji Langkah={LangkahHarta} awal={kasusBaru('L')} />);
  const isian = screen.getByLabelText('Total tirkah') as HTMLInputElement;
  fireEvent.change(isian, { target: { value: '1500000' } });
  expect(isian.value).toBe('1.500.000');
  expect(terakhir.tirkah.kotor).toBe(1_500_000n);
  expect(screen.getAllByText('Rp').length).toBeGreaterThan(0);
});

it('teks yang akan mengubah angka (huruf, desimal, minus) ditolak dengan pesan, bukan dibaca diam-diam [LAB-003]', () => {
  render(<Uji Langkah={LangkahHarta} awal={kasusBaru('L')} />);
  const isian = screen.getByLabelText('Total tirkah') as HTMLInputElement;
  fireEvent.change(isian, { target: { value: '12' } });
  for (const teks of ['12a3', '1,5', '-5000']) {
    fireEvent.change(isian, { target: { value: teks } });
    expect(isian.value).toBe(teks);
    expect(terakhir.tirkah.kotor).toBe(12n);
    expect(screen.getByText(/Tulis |tidak bisa minus/)).toBeTruthy();
  }
  fireEvent.change(isian, { target: { value: 'Rp 1.500.000,00' } });
  fireEvent.blur(isian);
  expect(isian.value).toBe('1.500.000');
  expect(screen.queryByText(/Tulis |tidak bisa minus/)).toBeNull();
});

it('tambah cepat menambah ke total', () => {
  render(<Uji Langkah={LangkahHarta} awal={kasusBaru('L')} />);
  fireEvent.click(screen.getByRole('button', { name: '+10 jt' }));
  fireEvent.click(screen.getByRole('button', { name: '+1 jt' }));
  expect((screen.getByLabelText('Total tirkah') as HTMLInputElement).value).toBe('11.000.000');
  expect(terakhir.tirkah.kotor).toBe(11_000_000n);
});

it('rinci per jenis menjumlahkan otomatis ke total', () => {
  render(<Uji Langkah={LangkahHarta} awal={kasusBaru('L')} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Rinci per jenis' }));
  fireEvent.change(screen.getByLabelText('Tabungan dan kas'), { target: { value: '5000000' } });
  fireEvent.change(screen.getByLabelText('Emas dan perhiasan'), { target: { value: '2000000' } });
  expect(terakhir.tirkah.kotor).toBe(7_000_000n);
  expect(terakhir.rincianHarta).toEqual({ tabungan: 5_000_000n, emas: 2_000_000n });
  expect(screen.getByText('Rp 7.000.000')).toBeTruthy();
});

it('langkah harta tidak lagi menanyakan pembulatan (diatur di layar hasil bila perlu)', () => {
  render(<Uji Langkah={LangkahHarta} awal={kasusBaru('L')} />);
  expect(screen.queryByRole('heading', { name: 'Mau hasilnya dibulatkan?' })).toBeNull();
  expect(screen.queryByRole('radio', { name: /Rp 1.000/ })).toBeNull();
});

it('kewajiban: tiap isian punya ikon info, batas wasiat tertulis', () => {
  const awal = { ...kasusBaru('L'), tirkah: { kotor: 90_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  render(<Uji Langkah={LangkahKewajiban} awal={awal} />);
  expect(screen.getByRole('button', { name: 'Tentang Wasiat' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tentang Utang' })).toBeTruthy();
  expect(screen.getByText(/Maks\. Rp 30\.000\.000/)).toBeTruthy();
});

it('kewajiban: hitungan berjalan dari engine, wasiat lebih dari 1/3 dipangkas', () => {
  const awal = { ...kasusBaru('L'), tirkah: { kotor: 90_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  render(<Uji Langkah={LangkahKewajiban} awal={awal} />);
  fireEvent.change(screen.getByLabelText('Wasiat'), { target: { value: '60000000' } });
  expect(screen.getByRole('status').textContent).toMatch(/dipangkas ke sepertiga\. Kelebihan sampai Rp 30\.000\.000 hanya bisa berlaku bila semua ahli waris menyetujuinya sesudah pewaris wafat/);
  expect(screen.getByText('Rp 60.000.000', { selector: '.hitungan-total' })).toBeTruthy();
});

const JT = 1_000_000n;
const tirkahUji = (kotor: bigint, tajhiz: bigint, hutang: bigint, wasiat: bigint) => ({ ...kasusBaru('L'), tirkah: { kotor: kotor * JT, tajhiz: tajhiz * JT, hutang: hutang * JT, wasiat: wasiat * JT } });
const teksCatatan = () => screen.queryAllByRole('status').map(el => el.textContent).join(' | ');

it('kewajiban melebihi harta [LAB-052]: hutang hanya dari sisa setelah jenazah, selisih disebut', () => {
  render(<Uji Langkah={LangkahKewajiban} awal={tirkahUji(100n, 60n, 50n, 0n)} />);
  expect(teksCatatan()).toContain('Harta tidak cukup untuk utang. Terbayar Rp 40.000.000, masih kurang Rp 10.000.000.');
  expect(teksCatatan()).toContain('Harta habis untuk biaya jenazah dan utang, jadi tidak ada wasiat dan pembagian waris.');
  expect(screen.getByText('−Rp 40.000.000')).toBeTruthy();
});

it('hutang melebihi harta [LAB-009]: wasiat tak terbayar dan tanpa janji persetujuan ahli waris', () => {
  render(<Uji Langkah={LangkahKewajiban} awal={tirkahUji(100n, 0n, 150n, 50n)} />);
  expect(teksCatatan()).toContain('Harta tidak cukup untuk utang. Terbayar Rp 100.000.000, masih kurang Rp 50.000.000.');
  expect(teksCatatan()).not.toMatch(/menyetujuinya/);
  expect(screen.getByText('Rp 0', { selector: '.hitungan-total' })).toBeTruthy();
});

it('wasiat melebihi harta [LAB-053]: kelebihan hanya sampai sisa, bagian di atas sisa tak terpenuhi', () => {
  render(<Uji Langkah={LangkahKewajiban} awal={tirkahUji(100n, 0n, 0n, 200n)} />);
  expect(teksCatatan()).toContain('Kelebihan sampai Rp 66.666.667 hanya bisa berlaku');
  expect(teksCatatan()).toContain('Sesudah biaya jenazah dan utang, harta tersisa Rp 100.000.000. Wasiat di atas jumlah itu tidak bisa dipenuhi.');
});

it('LAB-064: pindah ke rinci membawa total yang sudah ada ke "Lainnya", bukan kolom kosong', () => {
  render(<Uji Langkah={LangkahHarta} awal={{ ...kasusBaru('L'), tirkah: { ...kasusBaru('L').tirkah, kotor: 100_000_000n } }} />);
  fireEvent.click(screen.getByRole('tab', { name: 'Rinci per jenis' }));
  expect(terakhir.rincianHarta).toEqual({ lainnya: 100_000_000n });
  fireEvent.change(screen.getByLabelText('Tabungan dan kas'), { target: { value: '30000000' } });
  expect(terakhir.tirkah.kotor).toBe(130_000_000n);
});

it('tautan "Lewati" menandai harta dilewati; mengisi harta membatalkannya [LAB-019]', () => {
  render(<Uji Langkah={LangkahHarta} awal={kasusBaru('L')} />);
  fireEvent.click(screen.getByRole('button', { name: 'Lewati, tampilkan pecahan saja' }));
  expect(terakhir.hartaDilewati).toBe(true);
  expect(screen.queryByRole('button', { name: 'Lewati, tampilkan pecahan saja' })).toBeNull();
  fireEvent.change(screen.getByLabelText('Total tirkah'), { target: { value: '1000' } });
  expect(terakhir.hartaDilewati).toBeUndefined();
});
