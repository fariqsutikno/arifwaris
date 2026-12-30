// Mode Ujian soal hitung: Kirim sekali, tanpa umpan sebelum Kirim; penilai server harus menerima kiriman yang sama dan bernilai sama.
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { hitungGharqa, KONFIGURASI_BAWAAN, type GrafKeluarga, type InputGharqa, type Orang } from '@waris/engine';
import { jalankan, kasusDariSoal, susunSoalGharqa, susunTabelSoal, type IsianTabel, type PercobaanTabel, type SoalGharqa, type TabelSoal } from '@waris/latihan';
import { cariSoal } from '../bank/soalBank';
import { simpanIsianSoal } from '../isianSoal';
import { simpanTanggaSoal } from '../bantuanSoal';
import { muatSoalBank, nilaiKiriman, type Kiriman } from '../../../../packages/latihan/src/penilai';
import { UjianSoal, type NilaiUjian } from './UjianSoal';

const KODE_BIASA = 'G1-B-000000000004J180';
const KODE_MUNASAKHAT = 'G1-M-0000000000004G0AG8A32000';
const saatKirim = vi.fn<(percobaan: PercobaanTabel | null, nilai: NilaiUjian) => void>();
beforeEach(() => { localStorage.clear(); saatKirim.mockClear(); });
afterEach(cleanup);

function tabelDari(kode: string): TabelSoal {
  const kasus = kasusDariSoal(cariSoal(kode)!.kasus);
  const tampil = jalankan(kasus);
  if (tampil.jenis !== 'biasa' && tampil.jenis !== 'munasakhat') throw new Error(tampil.jenis);
  const susunan = susunTabelSoal(tampil.hasil, id => id);
  if ('status' in susunan) throw new Error(susunan.status);
  return susunan;
}
/** Isian yang benar seluruhnya, dari kunci tabel; `kali` memperbesar kepala dan sahamnya (sebanding, tetap benar). */
function isianBenar(tabel: TabelSoal, kali = 1n): IsianTabel {
  const isi = (kolom: TabelSoal['kolom'][number], kunci: string) => (kolom.jenis === 'pilih' ? kunci : String(BigInt(kunci) * kali));
  const kolomIsi = tabel.kolom.filter(kolom => !kolom.terkunci);
  return {
    kepala: Object.fromEntries(kolomIsi.filter(kolom => kolom.kepala !== undefined).map(kolom => [kolom.id, String(kolom.kepala! * kali)])),
    sel: Object.fromEntries(tabel.baris.map(baris => [baris.id, Object.fromEntries(kolomIsi.filter(kolom => baris.kunci[kolom.id] !== undefined).map(kolom => [kolom.id, isi(kolom, baris.kunci[kolom.id]!)]))])),
    ...(tabel.pengali ? { pengali: Object.fromEntries(Object.entries(tabel.pengali.kunci).map(([id, nilai]) => [id, String(nilai)])) } : {}),
  };
}
const layar = (kode: string, tabel: TabelSoal, lain: { waktuHabis?: boolean; terbuka?: boolean } = {}) => (
  <UjianSoal bagian={[{ mayit: '', tabel, jangkar: null, kodeIsian: kode }]} keputusanSoal={null} kodeSoal={kode} revisiSoal="r" namaDari={id => id}
    waktuHabis={lain.waktuHabis ?? false} terbuka={lain.terbuka ?? false} saatKirim={saatKirim} />
);
const kirim = () => fireEvent.click(screen.getByRole('button', { name: 'Kirim jawaban' }));
function nilaiServer(kode: string, percobaan: PercobaanTabel) {
  const kiriman: Kiriman = { id: '', idSesiSoal: '', soalId: kode, revisiSoal: null, mode: 'ujian', aksi: 'kirim', isian: percobaan.isian, jangkar: percobaan.jangkar, gharqa: null, bantuan: null, dimulaiPada: null, detikAktif: null };
  const hasil = nilaiKiriman(kiriman, muatSoalBank(kode)!, 'uji');
  if (!hasil.ok) throw new Error(hasil.kode);
  return hasil.penilaian;
}

test.each([KODE_BIASA, KODE_MUNASAKHAT])('%s: benar semua terkirim sekali dan server menilai sama', kode => {
  const tabel = tabelDari(kode);
  simpanIsianSoal(kode, isianBenar(tabel), 0, 'r');
  render(layar(kode, tabel));
  expect(screen.queryByRole('button', { name: 'Periksa' })).toBeNull();
  kirim();
  expect(saatKirim).toHaveBeenCalledOnce();
  const [percobaan, nilai] = saatKirim.mock.calls[0]!;
  expect(nilai.benarSemua).toBe(true);
  expect(percobaan).toMatchObject({ mode: 'ujian', aksi: 'kirim', benarSemua: true });
  expect(nilaiServer(kode, percobaan!).benarSemua).toBe(true);
  expect(screen.getByRole('status').textContent).toContain('Semua kolom benar');
});

test('kotak kosong: ditanya dulu; Lanjut mengisi tidak mengirim, Tetap kirim menghitungnya salah', () => {
  const tabel = tabelDari(KODE_BIASA);
  const { rerender } = render(layar(KODE_BIASA, tabel));
  kirim();
  fireEvent.click(screen.getByRole('button', { name: 'Lanjut mengisi' }));
  expect(saatKirim).not.toHaveBeenCalled();
  kirim();
  fireEvent.click(screen.getByRole('button', { name: 'Tetap kirim' }));
  const [percobaan, nilai] = saatKirim.mock.calls[0]!;
  expect(nilai).toMatchObject({ benar: 0, benarSemua: false });
  expect(nilaiServer(KODE_BIASA, percobaan!).hasilKolom).toHaveLength(nilai.total);
  rerender(layar(KODE_BIASA, tabel, { terbuka: true }));
  expect(document.querySelectorAll('td.keliru').length).toBeGreaterThan(0);
  expect(screen.queryByRole('button', { name: 'Kirim jawaban' })).toBeNull();
  expect(screen.getByRole('status').textContent).toContain(`0 dari ${nilai.total} kolom benar`);
});

test('waktu habis: terkirim otomatis sekali, apa adanya', () => {
  const tabel = tabelDari(KODE_BIASA);
  const { rerender } = render(layar(KODE_BIASA, tabel));
  rerender(layar(KODE_BIASA, tabel, { waktuHabis: true }));
  rerender(layar(KODE_BIASA, tabel, { waktuHabis: false, terbuka: true }));
  expect(saatKirim).toHaveBeenCalledOnce();
  expect(screen.getByRole('status').textContent).toContain('Waktu habis');
});

test('isian sebanding yang bukan bentuk terkecil tetap benar dan tidak dicoret sesudah Kirim', () => {
  const tabel = tabelDari(KODE_BIASA);
  simpanIsianSoal(KODE_BIASA, isianBenar(tabel, 2n), 0, 'r');
  const { rerender } = render(layar(KODE_BIASA, tabel));
  kirim();
  expect(saatKirim.mock.calls[0]![1].benarSemua).toBe(true);
  rerender(layar(KODE_BIASA, tabel, { terbuka: true }));
  expect(document.querySelector('.tabel-kitab s')).toBeNull();
  expect(document.querySelector('.keliru')).toBeNull();
});

test('kolom yang pernah dibuka saat latihan tidak ikut terbuka di ujian', () => {
  const tabel = tabelDari(KODE_BIASA);
  simpanTanggaSoal(KODE_BIASA, { revisi: 'r', usaha: 5, salah: 5, dibuka: tabel.kolom.map(kolom => kolom.id), tingkatPetunjuk: {} });
  render(layar(KODE_BIASA, tabel));
  expect(document.querySelector('.tabel-kitab .kunci')).toBeNull();
  expect(screen.queryByText('Butuh petunjuk?')).toBeNull();
});

const orang = (id: string, jenisKelamin: 'L' | 'P', lain: Partial<Orang> = {}): Orang => ({ id, jenisKelamin, statusHidup: 'hidup', agama: 'islam', ...lain });
const graf: GrafKeluarga = { idPewaris: 'ZAID', pernikahan: [], orang: {
  F: orang('F', 'L', { statusHidup: 'wafat' }), M: orang('M', 'P'), PAMAN: orang('PAMAN', 'L'),
  ZAID: orang('ZAID', 'L', { statusHidup: 'wafat', idAyah: 'F', idIbu: 'M' }), ZD: orang('ZD', 'P', { idAyah: 'ZAID' }), ZL: orang('ZL', 'L', { idAyah: 'ZAID' }),
  AMR: orang('AMR', 'L', { statusHidup: 'wafat', idAyah: 'F', idIbu: 'M' }), AD: orang('AD', 'P', { idAyah: 'AMR' }), AL: orang('AL', 'L', { idAyah: 'AMR' }) } };
function gharqaDari(keadaan: InputGharqa['keadaan']): SoalGharqa {
  const susunan = susunSoalGharqa(hitungGharqa({ dasar: { graf, tirkah: { kotor: 0n, tajhiz: 0n, hutang: 0n, wasiat: 0n }, pembulatan: { satuan: 1n }, konfigurasi: KONFIGURASI_BAWAAN, ruleset: 'syafii', versiKb: 'uji' }, anggota: ['ZAID', 'AMR'], keadaan }), id => id);
  if ('status' in susunan) throw new Error(susunan.status);
  return susunan;
}
const layarGharqa = (soal: SoalGharqa, waktuHabis = false) => (
  <UjianSoal bagian={soal.harta.map(harta => ({ mayit: harta.mayit, tabel: harta.tabel, jangkar: null, kodeIsian: `G:${harta.mayit}` }))} keputusanSoal={soal.keputusan}
    kodeSoal="G" revisiSoal="r" namaDari={id => id} waktuHabis={waktuHabis} terbuka={false} saatKirim={saatKirim} />
);
const kunci = (nama: string) => { fireEvent.click(screen.getByRole('button', { name: nama })); fireEvent.click(screen.getByRole('button', { name: 'Kunci keputusan' })); };

test('gharqa: memilih belum memberi umpan; keputusan salah yang dikunci mengakhiri ujian dengan nilai 0', () => {
  render(layarGharqa(gharqaDari('tidakDiketahui')));
  fireEvent.click(screen.getByRole('button', { name: 'Kunci keputusan' }));
  expect(screen.getByRole('status').textContent).toContain('Pilih salah satu');
  fireEvent.click(screen.getByRole('button', { name: 'Tidak saling mewarisi' }));
  expect(screen.queryByText('Harta ZAID')).toBeNull();
  kunci('Yang terakhir mewarisi');
  const [percobaan, nilai] = saatKirim.mock.calls[0]!;
  expect(percobaan!.gharqa).toEqual({ keputusan: 'terakhirMewarisi', harta: [] });
  expect(nilai).toMatchObject({ benar: 0, benarSemua: false });
});

test('gharqa: keputusan benar membuka semua tabel, satu Kirim menilai semuanya', () => {
  const soal = gharqaDari('tidakDiketahui');
  soal.harta.forEach(harta => simpanIsianSoal(`G:${harta.mayit}`, isianBenar(harta.tabel), 0, 'r'));
  render(layarGharqa(soal));
  kunci('Tidak saling mewarisi');
  expect(screen.getAllByRole('table')).toHaveLength(2);
  kirim();
  const [percobaan, nilai] = saatKirim.mock.calls[0]!;
  expect(nilai.benarSemua).toBe(true);
  expect(percobaan!.gharqa!.harta.map(harta => harta.mayit)).toEqual(soal.harta.map(harta => harta.mayit));
});

test('gharqa: waktu habis tanpa keputusan tidak mengirim jawaban karangan', () => {
  const soal = gharqaDari('tidakDiketahui');
  const { rerender } = render(layarGharqa(soal));
  rerender(layarGharqa(soal, true));
  expect(saatKirim.mock.calls[0]![0]).toBeNull();
});
