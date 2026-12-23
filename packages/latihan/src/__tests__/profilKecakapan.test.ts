import { describe, expect, it } from 'vitest';
import { profilKecakapan, soalKecakapanDariBahan, type BarisBahanKecakapan, type SoalKecakapan } from '../kecakapan/profilKecakapan.js';

const TERAKHIR = '2026-12-15T10:00:00Z';
const sel = (benar: boolean, benarEcf = benar) => ({ benar, benarEcf });
const soal = (nilai: Partial<SoalKecakapan> = {}): SoalKecakapan => ({
  tingkat: 'dasar', predikat: 'mandiri', detikAktif: 30, selesaiPada: TERAKHIR,
  kolom: [{ idJudul: 'bagian', dibuka: false, sel: [sel(true), sel(true)] }], ...nilai,
});
const ulang = (jumlah: number, nilai: Partial<SoalKecakapan> = {}) => Array.from({ length: jumlah }, () => soal(nilai));

describe('profilKecakapan: kaidah', () => {
  it('kurang dari 3 soal = belum cukup bukti, dengan jumlah soal', () =>
    expect(profilKecakapan(ulang(2)).kaidah).toEqual({ status: 0, jumlahSoal: 2 }));
  it('tepat 3 soal, semua sel benar, tanpa soal menengah = Paham', () =>
    expect(profilKecakapan(ulang(3)).kaidah).toEqual({ status: 1, jumlahSoal: 3 }));
  it('akurasi 70% = Paham, di bawahnya belum cukup bukti', () => {
    const akurasi = (benar: number) => ulang(3, { kolom: [{ idJudul: 'bagian', dibuka: false, sel: Array.from({ length: 10 }, (_, i) => sel(i < benar)) }] });
    expect(profilKecakapan(akurasi(7)).kaidah.status).toBe(1);
    expect(profilKecakapan(akurasi(6)).kaidah.status).toBe(0);
  });
  it('Mahir: ≥85% dan ≥1 soal menengah/sulit; tanpa itu tetap Paham', () => {
    expect(profilKecakapan([...ulang(2), soal({ tingkat: 'menengah' })]).kaidah.status).toBe(2);
    expect(profilKecakapan(ulang(5)).kaidah.status).toBe(1);
  });
  it('Dikuasai: ≥90% dan ≥2 soal sulit; satu soal sulit = Mahir', () => {
    expect(profilKecakapan([...ulang(1), ...ulang(2, { tingkat: 'sulit' })]).kaidah.status).toBe(3);
    expect(profilKecakapan([...ulang(2), soal({ tingkat: 'sulit' })]).kaidah.status).toBe(2);
  });
  it('kolom yang dibuka tidak dihitung', () => {
    const dibuka = soal({ kolom: [{ idJudul: 'bagian', dibuka: true, sel: [sel(true)] }] });
    expect(profilKecakapan([dibuka, dibuka, dibuka]).kaidah).toEqual({ status: 0, jumlahSoal: 0 });
  });
  it('soal dengan petunjuk tetap dihitung untuk kaidah', () =>
    expect(profilKecakapan(ulang(3, { predikat: 'petunjuk' })).kaidah.status).toBe(1));
});

describe('profilKecakapan: hisab dan prosedur memakai benarEcf', () => {
  const hisab = (benar: boolean, ecf: boolean) => ulang(3, { kolom: [{ idJudul: 'asalMasalah', dibuka: false, sel: [sel(benar, ecf)] }] });
  it('salah kaidah (benar=false) tetapi hisab ikut benar (benarEcf=true) tidak menurunkan hisab', () =>
    expect(profilKecakapan(hisab(false, true)).hisab.status).toBe(1));
  it('benarEcf salah menurunkan hisab', () => expect(profilKecakapan(hisab(true, false)).hisab.status).toBe(0));
  it('kolom hisab tidak mempengaruhi kaidah', () => expect(profilKecakapan(hisab(true, true)).kaidah.jumlahSoal).toBe(0));
  it('prosedur dari kolom penyatuan', () =>
    expect(profilKecakapan(ulang(3, { kolom: [{ idJudul: 'pengali', dibuka: false, sel: [sel(true)] }] })).prosedur).toEqual({ status: 1, jumlahSoal: 3 }));
  it('kolom tak dikenal Q-matriks ditolak keras', () =>
    expect(() => profilKecakapan(ulang(3, { kolom: [{ idJudul: 'asing', dibuka: false, sel: [sel(true)] }] }))).toThrow(/Q-matriks/));
});

describe('profilKecakapan: rentang 30 hari sebelum penyelesaian terakhir', () => {
  it('soal lebih tua dari 30 hari sebelum penyelesaian terakhir tidak dihitung', () => {
    const lama = ulang(3, { selesaiPada: '2026-11-10T10:00:00Z' });
    expect(profilKecakapan([...lama, soal()]).kaidah.jumlahSoal).toBe(1);
  });
  it('tepat 30 hari masih dihitung', () =>
    expect(profilKecakapan([...ulang(2, { selesaiPada: '2026-11-15T10:00:00Z' }), soal()]).kaidah.jumlahSoal).toBe(3));
  it('berhenti berlatih tidak menurunkan status (rentang menempel pada penyelesaian terakhir)', () =>
    expect(profilKecakapan(ulang(3, { selesaiPada: '2026-06-01T00:00:00Z' })).kaidah.status).toBe(1));
  it('tanpa soal: semua belum cukup bukti', () =>
    expect(profilKecakapan([])).toEqual({ kaidah: { status: 0, jumlahSoal: 0 }, hisab: { status: 0, jumlahSoal: 0 }, prosedur: { status: 0, jumlahSoal: 0 }, kelancaran: { status: 0, jumlahSoal: 0 } }));
});

describe('profilKecakapan: kelancaran', () => {
  const lancar = (detik: number, tingkat: SoalKecakapan['tingkat'] = 'dasar') => ulang(3, { detikAktif: detik, tingkat });
  it('median ≤ patokan (Dasar 30 dtk) = Dikuasai', () => expect(profilKecakapan(lancar(30)).kelancaran).toEqual({ status: 3, jumlahSoal: 3 }));
  it('rasio ≤ 2 = Mahir, ≤ 3 = Paham, lebih = belum cukup bukti', () => {
    expect(profilKecakapan(lancar(60)).kelancaran.status).toBe(2);
    expect(profilKecakapan(lancar(90)).kelancaran.status).toBe(1);
    expect(profilKecakapan(lancar(91)).kelancaran.status).toBe(0);
  });
  it('patokan per tingkat: Sulit 60 dtk', () => expect(profilKecakapan(lancar(60, 'sulit')).kelancaran.status).toBe(3));
  it('rata-rata rasio lintas tingkat: Dasar rasio 1 dan Sulit rasio 3 = 2 = Mahir', () =>
    expect(profilKecakapan([...ulang(2, { detikAktif: 30 }), ...ulang(2, { tingkat: 'sulit', detikAktif: 180 })]).kelancaran.status).toBe(2));
  it('soal dengan petunjuk dan soal tanpa waktu tidak dihitung', () => {
    expect(profilKecakapan(ulang(3, { predikat: 'petunjuk' })).kelancaran.jumlahSoal).toBe(0);
    expect(profilKecakapan(ulang(3, { detikAktif: null })).kelancaran.jumlahSoal).toBe(0);
  });
  it('kurang dari 3 soal = belum cukup bukti', () => expect(profilKecakapan(lancar(30).slice(0, 2)).kelancaran).toEqual({ status: 0, jumlahSoal: 2 }));
});

describe('soalKecakapanDariBahan: baris bahan_kecakapan (SQL) → SoalKecakapan', () => {
  const kolom = (idKolom: string, idJudul: string) => ({ idKolom, idJudul, status: 'salah', sel: [{ idBaris: 'a', benar: false, benarEcf: true, kosong: false }] });
  const baris = (nilai: Partial<BarisBahanKecakapan> = {}): BarisBahanKecakapan => ({
    soal_id: 'Q1', tingkat: 'dasar', predikat: 'mandiri', detik_aktif: 20, selesai_pada: TERAKHIR,
    hasil_kolom: [kolom('k1', 'bagian'), kolom('k2', 'asalMasalah')], kolom_dibuka: [], jawaban_dilihat: false, ...nilai,
  });
  it('memetakan kolom dan sel', () => {
    const [satu] = soalKecakapanDariBahan([baris()]);
    expect(satu).toMatchObject({ tingkat: 'dasar', predikat: 'mandiri', detikAktif: 20, selesaiPada: TERAKHIR });
    expect(satu!.kolom).toEqual([
      { idJudul: 'bagian', dibuka: false, sel: [{ benar: false, benarEcf: true }] },
      { idJudul: 'asalMasalah', dibuka: false, sel: [{ benar: false, benarEcf: true }] }]);
  });
  it('kolom yang dibuka ditandai menurut id kolom, bukan judul', () =>
    expect(soalKecakapanDariBahan([baris({ kolom_dibuka: ['k2'] })])[0]!.kolom.map(k => k.dibuka)).toEqual([false, true]));
  it('jawaban dilihat menandai semua kolom', () =>
    expect(soalKecakapanDariBahan([baris({ jawaban_dilihat: true })])[0]!.kolom.every(k => k.dibuka)).toBe(true));
  it('soal tanpa hasil_kolom (tidak pernah dinilai) dilewati', () =>
    expect(soalKecakapanDariBahan([baris({ hasil_kolom: null })])).toEqual([]));
});
