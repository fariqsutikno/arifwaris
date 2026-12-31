import { describe, expect, it } from 'vitest';
import { ambilPaketSoal, babLemah, babTerpilih, mulaiSoal, PILIHAN_BAWAAN, tingkatUntukBab, type KonteksBab, type PilihanDialog } from './ambilSoal';
import type { BabRingkas } from './penguasaanPerangkat';
import { daftarSoalHitung } from '../../konten/sumber';
import { buatBankSampel } from '../../bank/sampelDev';
import { MODUL_BERSOAL_HITUNG } from '@waris/content';
import { ketersediaanBab, tingkatBab, type RekapBab, type TingkatBab } from '@waris/latihan';

const rekapKosong = (modul: number, tambah: Partial<RekapBab> = {}): RekapBab => ({
  ...ketersediaanBab(modul, modul <= 2), soalSelesai: 0,
  mandiri: { dasar: 0, menengah: 0, sulit: 0 }, kuisDikerjakan: 0, kuisTerbaik: null, ...tambah,
});
const ringkasan = (tingkat: Record<number, TingkatBab> = {}, rekap: Record<number, Partial<RekapBab>> = {}): BabRingkas[] =>
  Array.from({ length: 15 }, (_, i) => ({ modul: i + 1, rekap: rekapKosong(i + 1, rekap[i + 1]), tingkat: tingkat[i + 1] ?? 0, baru: false, terakhir: null }));
const konteks = (sebagian: Partial<KonteksBab> = {}): KonteksBab => ({ ringkasan: ringkasan(), babSedang: 3, riwayat: { dilihat: new Set(), bermasalah: new Set() }, ...sebagian });
const pilihan = (sebagian: Partial<PilihanDialog> = {}): PilihanDialog => ({ ...PILIHAN_BAWAAN, ...sebagian });
const acakPertama = () => 0;

describe('babLemah', () => {
  it('dua bab tingkat 1–2 terendah, urut tingkat lalu nomor; hanya yang bersoal hitung bila diminta', () => {
    const r = ringkasan({ 1: 1, 3: 2, 4: 1, 5: 1, 6: 3 });
    expect(babLemah(r, false)).toEqual([1, 4]);
    expect(babLemah(r, true)).toEqual([4, 5]);
  });
  it('tidak ada yang tertinggal = kosong', () => expect(babLemah(ringkasan({ 3: 3, 4: 4 }), false)).toEqual([]));
});

describe('babTerpilih', () => {
  it('sedang: bab yang dipelajari', () => expect(babTerpilih(pilihan({ bab: 'sedang' }), konteks({ babSedang: 5 }))).toEqual([5]));
  it('sedang di bab kuis saja: soal hitung dari bab terdekat sesudahnya', () => {
    expect(babTerpilih(pilihan({ bab: 'sedang' }), konteks({ babSedang: 12 }))).toEqual([13]);
    expect(babTerpilih(pilihan({ bab: 'sedang', jenis: 'kuis' }), konteks({ babSedang: 2 }))).toEqual([2]);
  });
  it('bab terkunci mengalahkan pilihan lain', () => expect(babTerpilih(pilihan({ bab: 'semua' }), konteks({ kunci: 9 }))).toEqual([9]));
  it('semua + hitung: hanya sepuluh modul bersoal hitung', () =>
    expect(babTerpilih(pilihan({ bab: 'semua' }), konteks())).toEqual([...MODUL_BERSOAL_HITUNG]));
  it('semua + kuis: lima belas modul tidak semuanya (hanya yang punya kuis)', () =>
    expect(babTerpilih(pilihan({ bab: 'semua', jenis: 'kuis' }), konteks())).toEqual([1, 2]));
  it('pilih sendiri: bab tanpa jenis terpilih dibuang', () =>
    expect(babTerpilih(pilihan({ bab: 'pilih', babDipilih: [1, 3, 8] }), konteks())).toEqual([3]));
  it('lemah: dua bab terlemah', () =>
    expect(babTerpilih(pilihan({ bab: 'lemah' }), konteks({ ringkasan: ringkasan({ 4: 1, 5: 2, 6: 1 }) }))).toEqual([4, 6]));
});

describe('tingkatUntukBab', () => {
  it('eksplisit dipakai apa adanya', () => expect(tingkatUntukBab('sulit', rekapKosong(3))).toBe('sulit'));
  it('otomatis mengikuti syarat pertama yang belum terpenuhi', () => {
    expect(tingkatUntukBab('auto', rekapKosong(3))).toBe('dasar');
    expect(tingkatUntukBab('auto', rekapKosong(4, { soalSelesai: 4, mandiri: { dasar: 3, menengah: 0, sulit: 0 } }))).toBe('menengah');
  });
  it('bab tanpa soal hitung jatuh ke dasar (tidak dipakai, jaga-jaga)', () => expect(tingkatUntukBab('auto', rekapKosong(1))).toBe('dasar'));
  it('konsisten dengan tingkatBab', () => expect(tingkatBab(rekapKosong(3))).toBe(0));
});

describe('mulaiSoal (hitung)', () => {
  it('mengembalikan soal bab dan tingkat yang diminta', async () => {
    const bank = await buatBankSampel();
    const hasil = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [3], tingkat: 'dasar' }), konteks(), bank, 'benih', acakPertama);
    expect(hasil.soal).toBeDefined();
    expect(hasil.soal!.tingkat).toBe('dasar');
  });
  it('bank tidak terhubung = galat jelas, bukan lempar', async () => {
    const hasil = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [11] }), konteks(), null, 'benih', acakPertama);
    expect(hasil).toEqual({ galat: 'tidakTerhubung' });
  });
  it('bank tidak terhubung tetapi ada soal kurasi = soal kurasi', async () => {
    const hasil = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [3] }), konteks(), null, 'benih', acakPertama);
    expect(hasil.soal?.tingkat).toBe('dasar');
  });
  it('munasakhat: Otomatis dan pilihan lama Dasar tidak meminta tingkat yang tidak ada', async () => {
    const bank = await buatBankSampel();
    const diminta: unknown[] = [];
    const tercatat: typeof bank = { ...bank, cariSoal: masukan => { diminta.push(masukan.tingkat); return bank.cariSoal(masukan); } };
    for (const tingkat of ['auto', 'dasar'] as const) await mulaiSoal(pilihan({ tingkat }), konteks({ kunci: 11 }), tercatat, 'benih', acakPertama);
    expect(diminta.length).toBeGreaterThan(0);
    expect(new Set(diminta)).toEqual(new Set(['menengah']));
  });
  it('pernah salah tanpa riwayat jatuh ke Campur dengan catatan', async () => {
    const bank = await buatBankSampel();
    const hasil = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [3], tingkat: 'dasar', utamakan: 'salah' }), konteks(), bank, 'benih', acakPertama);
    expect(hasil.soal).toBeDefined();
    expect(hasil.catatan).toBe('tidakAdaYangSalah');
  });
  it('pernah salah memakai soal bermasalah di bab itu', async () => {
    const bank = await buatBankSampel();
    const awal = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [3], tingkat: 'dasar' }), konteks(), bank, 'b1', acakPertama);
    const kode = awal.soal!.kode;
    const hasil = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [3], tingkat: 'dasar', utamakan: 'salah' }),
      konteks({ riwayat: { dilihat: new Set([kode]), bermasalah: new Set([kode]) } }), bank, 'b2', acakPertama);
    expect(hasil.soal!.kode).toBe(kode);
    expect(hasil.catatan).toBeUndefined();
  });
  it('belum pernah dilihat melewati kode yang sudah dilihat; semuanya pernah → catatan', async () => {
    const bank = await buatBankSampel();
    const sah = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const hasil = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [3], tingkat: 'dasar' }), konteks(), bank, `x${i}`, acakPertama);
      if (hasil.soal) sah.add(hasil.soal.kode);
    }
    // Soal kurasi bab itu juga kandidat, jadi ikut dianggap sudah dilihat.
    daftarSoalHitung().forEach(soal => sah.add(soal.kode));
    const hasil = await mulaiSoal(pilihan({ bab: 'pilih', babDipilih: [3], tingkat: 'dasar', utamakan: 'baru' }),
      konteks({ riwayat: { dilihat: sah, bermasalah: new Set() } }), bank, 'y', acakPertama);
    expect(hasil.soal).toBeDefined();
    expect(hasil.catatan).toBe('semuaPernahDilihat');
  });
});

describe('ambilPaketSoal', () => {
  const pilihan: PilihanDialog = { ...PILIHAN_BAWAAN, caraHitung: 'ujian', bab: 'semua' };
  it('soalnya berbeda semua dan hanya yang bisa diujikan', async () => {
    const bank = await buatBankSampel();
    const semua = await ambilPaketSoal(pilihan, konteks(), bank, 'benih', 5, () => true);
    expect(new Set(semua.soal.map(soal => soal.kode)).size).toBe(5);
    const [ditolak] = semua.soal;
    const tersaring = await ambilPaketSoal(pilihan, konteks(), bank, 'benih', 5, kode => kode !== ditolak!.kode);
    expect(tersaring.soal.map(soal => soal.kode)).not.toContain(ditolak!.kode);
  });
  it('tidak ada satu pun yang bisa diujikan: galat, bukan paket kosong', async () => {
    expect(await ambilPaketSoal(pilihan, konteks(), null, 'benih', 3, () => false)).toEqual({ soal: [], galat: expect.any(String) });
  });
});
