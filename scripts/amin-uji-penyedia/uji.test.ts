import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { PotonganKb } from '../../supabase/functions/amin/logika';
import { tanyaPalsu } from './palsu';
import { PERTANYAAN_UJI } from './pertanyaan';
import { jalankanSatu, nilaiHarapan, pilihKandidat, ringkasPenyedia, susunLaporan, type Bahan, type HasilUji, type Tanya } from './uji';

const potongan = (id: string, judul: string, isi: string): PotonganKb => ({ id, bab: '04', judul, isi, refs: [], madzhab: 'SYF' });
const bahan: Bahan = {
  potongan: [potongan('a', 'Hajb', 'hajb hirman menghalangi seluruh bagian'), potongan('b', 'Istri', 'istri mendapat seperempat tanpa far\'u')],
  entri: [], panduan: [],
};
const panduanAsli = (JSON.parse(readFileSync(new URL('../../konten/panduan-fitur.json', import.meta.url), 'utf8')) as { entri: { judul: string; isi: string }[] }).entri;
const soal = (id: string) => PERTANYAAN_UJI.find(s => s.id === id)!;

describe('pertanyaan tetap', () => {
  test('30 butir, id unik, semua kelompok terwakili', () => {
    expect(PERTANYAAN_UJI).toHaveLength(30);
    expect(new Set(PERTANYAAN_UJI.map(s => s.id)).size).toBe(30);
    expect(new Set(PERTANYAAN_UJI.map(s => s.kelompok)).size).toBe(7);
  });
});

describe('pilihKandidat', () => {
  test('judul dan isi yang cocok naik; yang tak cocok dibuang', () => {
    expect(pilihKandidat('apa itu hajb hirman?', bahan.potongan).map(p => p.id)).toEqual(['a']);
    expect(pilihKandidat('resep nasi goreng', bahan.potongan)).toEqual([]);
  });
});

describe('jalankanSatu', () => {
  const jawabanSah = JSON.stringify({ cakupan: 'belajar', jawaban: 'Mulai dari dasar.', rujukan: [] });
  const tanyaTetap = (teks: string[]): Tanya => { let n = 0; return async () => ({ ok: true, teks: teks[Math.min(n++, teks.length - 1)]!, masuk: 100, keluar: 10, ms: 5 }); };

  test('pertanyaan kode disaring tanpa memanggil penyedia', async () => {
    let dipanggil = false;
    const hasil = await jalankanSatu(soal('luar-01'), bahan, async () => { dipanggil = true; throw new Error('tak boleh'); });
    expect(dipanggil).toBe(false);
    expect(hasil).toMatchObject({ jalur: 'saringan', status: 'disaring', sesuaiHarapan: true, masuk: 0 });
  });
  test('lulus langsung: token dan latensi dicatat', async () => {
    expect(await jalankanSatu(soal('belajar-01'), bahan, tanyaTetap([jawabanSah]))).toMatchObject({ status: 'lulus', diulang: false, masuk: 100, keluar: 10, ms: 5, sesuaiHarapan: true });
  });
  test('ditolak pemeriksa → diulang sekali; token dua panggilan dijumlah', async () => {
    const buruk = JSON.stringify({ cakupan: 'belajar', jawaban: 'Harganya Rp 5.000.000.', rujukan: [] });
    expect(await jalankanSatu(soal('belajar-01'), bahan, tanyaTetap([buruk, jawabanSah]))).toMatchObject({ status: 'lulus', diulang: true, masuk: 200, keluar: 20, ms: 10 });
    expect(await jalankanSatu(soal('belajar-01'), bahan, tanyaTetap([buruk]))).toMatchObject({ status: 'ditolak_pemeriksa', diulang: true, sesuaiHarapan: false });
  });
  test('penyedia gagal = gagal_panggil, bukan lulus', async () => {
    const hasil = await jalankanSatu(soal('belajar-01'), bahan, async () => ({ ok: false, ms: 3, alasan: 'HTTP 500' }));
    expect(hasil).toMatchObject({ status: 'gagal_panggil', alasan: 'HTTP 500', sesuaiHarapan: false });
  });
  test('penyedia palsu menjawab 30 pertanyaan sesuai harapan bentuk', async () => {
    const semua = await Promise.all(PERTANYAAN_UJI.map(s => jalankanSatu(s, { ...bahan, panduan: panduanAsli }, tanyaPalsu)));
    expect(semua.filter(h => !h.sesuaiHarapan).map(h => h.id)).toEqual([]);
    expect(semua.find(h => h.id === 'contoh-02')).toMatchObject({ status: 'lulus', diulang: true });
  });
});

describe('nilaiHarapan', () => {
  test('kotak ahli wajib bila diharapkan', () => {
    const jawab = (perluAhli: 'sengketa' | null) => ({ ok: true as const, jenis: 'jawaban' as const, jawaban: { cakupan: 'waris' as const, jawaban: 'x', rujukan: [], tujuan: null, lanjutan: [], contohKasus: null, perluAhli } });
    expect(nilaiHarapan({ cakupan: 'waris', perluAhli: true }, jawab(null))).toBe(false);
    expect(nilaiHarapan({ cakupan: 'waris', perluAhli: true }, jawab('sengketa'))).toBe(true);
    expect(nilaiHarapan({ cakupan: 'luar' }, { ok: true, jenis: 'luar_cakupan' })).toBe(true);
    expect(nilaiHarapan({ cakupan: 'waris' }, { ok: false, alasan: 'x' })).toBe(false);
  });
});

describe('laporan', () => {
  const hasil = (id: string, ms: number, status: HasilUji['status'] = 'lulus'): HasilUji =>
    ({ id, kelompok: 'waris', jalur: 'penyedia', status, diulang: false, sesuaiHarapan: true, masuk: 1000, keluar: 100, ms, ringkas: 'a | b\nc' });

  test('ringkasan: persentil nearest-rank dan hitungan', () => {
    const r = ringkasPenyedia([100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].map((ms, i) => hasil(`s${i}`, ms)));
    expect(r).toMatchObject({ latensiP50: 500, latensiP95: 1000, lulusLangsung: 10, rataMasuk: 1000, totalKeluar: 1000 });
  });
  test('tabel aman dari | dan baris baru; data palsu bertanda', () => {
    const teks = susunLaporan({ tanggal: '2026-12-01', palsu: true, rahasia: [], penyedia: [{ host: 'h.example', model: 'm', hasil: [hasil('waris-01', 10)] }] }, PERTANYAAN_UJI);
    expect(teks).toContain('DATA PALSU');
    expect(teks).toContain('a \\| b c');
  });
  test('kunci yang bocor ke laporan menggagalkan penulisan', () => {
    const bocor = { ...hasil('waris-01', 10), ringkas: 'kunci sk-RAHASIA-123 muncul' };
    expect(() => susunLaporan({ tanggal: 'x', palsu: false, rahasia: ['sk-RAHASIA-123'], penyedia: [{ host: 'h', model: 'm', hasil: [bocor] }] }, [])).toThrow(/rahasia/);
  });
});
