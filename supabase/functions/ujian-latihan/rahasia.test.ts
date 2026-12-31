import { describe, expect, it } from 'vitest';
import { bacaPermintaan } from './logika.ts';
import { nilaiRahasia, susunBalasan } from './rahasia.ts';

const ID = '11111111-1111-4111-8111-111111111111';
const teks = (isi: string) => [{ jenis: 'teks', teks: isi }];
const ISI = {
  kode: 'U-1-1', bab: 1, tingkat: 'dasar', pertanyaan: teks('Tanya karangan?'), pilihan: ['satu', 'dua', 'tiga', 'empat'].map(teks), indeksBenar: 2,
  pembahasan: teks('RAHASIA_PEMBAHASAN'), alasanPilihan: ['a', 'b', 'c', 'd'].map(a => teks(`RAHASIA_ALASAN_${a}`)),
};
const servis = { from: () => ({ select: () => ({ in: async () => ({ data: [{ kode: 'U-1-1', isi: ISI }], error: null }) }) }) };
const soal = [{ kode: 'U-1-1', idSesiSoal: '', revisiSoal: null }];
// Bentuk `keadaan_sesi_ujian`; `hasil` sengaja diisi untuk membuktikan dibuang.
const balasan = (selesaiPada: string | null) => ({
  sekarang: 'x', ditangguhkanSampai: null,
  sesi: { id: ID, rahasia: true, soal, jawaban: {}, selesaiPada, hasil: { 'U-1-1': { benarSemua: true } }, soalTampil: null, ringkasanHasil: null },
});
const BOCOR = /RAHASIA|indeksBenar|pembahasan|alasan(Pilihan)?"|benarSemua/;
type Tampil = { sesi: { soalTampil: Array<{ pilihan: Array<{ kode: string; isi: unknown }> }> } };

describe('sesi rahasia', () => {
  it('balasan mulai/keadaan (terbuka) dan kirim (selesai) tidak memuat kunci atau pembahasan', async () => {
    const terbuka = await susunBalasan(servis, balasan(null)) as Tampil;
    expect(JSON.stringify(terbuka)).not.toMatch(BOCOR);
    expect(terbuka.sesi.soalTampil[0]!.pilihan).toHaveLength(4);
    const selesai = await susunBalasan(servis, balasan('2026-12-31')) as Tampil;
    expect(JSON.stringify(selesai)).not.toMatch(BOCOR);
    expect(selesai.sesi.soalTampil).toBeNull();
  });
  it('urutan pilihan stabil per sesi dan berbeda antarsesi', async () => {
    const urutan = async (id: string) => {
      const b = balasan(null);
      const hasil = await susunBalasan(servis, { ...b, sesi: { ...b.sesi, id } }) as Tampil;
      return hasil.sesi.soalTampil[0]!.pilihan.map(p => p.kode).join();
    };
    expect(await urutan(ID)).toBe(await urutan(ID));
    expect(new Set(await Promise.all(['a', 'b', 'c', 'd', 'e'].map(urutan))).size).toBeGreaterThan(1);
  });
  it('menilai dari kode pilihan', async () => {
    const tampil = await susunBalasan(servis, balasan(null)) as Tampil;
    const kodeDari = (isi: string) => tampil.sesi.soalTampil[0]!.pilihan.find(p => JSON.stringify(p.isi).includes(isi))!.kode;
    const benar = async (jawaban: Record<string, unknown>) => (await nilaiRahasia(servis, soal, jawaban))['U-1-1']!.benar;
    expect(await benar({ 'U-1-1': kodeDari('tiga') })).toBe(1);
    expect(await benar({ 'U-1-1': kodeDari('satu') })).toBe(0);
    expect(await benar({})).toBe(0);
  });
});

describe('mulai ujian kuis', () => {
  const mulai = { aksi: 'mulai', id: ID, sifat: 'ujian', jenis: 'kuis', kodePaket: 'bab-1', modul: [1, 2], jumlah: 10 };
  it('menerima modul dan jumlah, tanpa soal', () => {
    expect(bacaPermintaan(mulai, 100)).toMatchObject({ soal: [], modul: [1, 2], jumlah: 10 });
  });
  it('menolak soal dari klien, jumlah atau modul tidak sah, dan modul pada tryout', () => {
    for (const ubah of [{ soal: [{ kode: 'K-1.1-1', idSesiSoal: '', revisiSoal: null }] }, { soal: [] }, { jumlah: 7 }, { modul: [] },
      { modul: [1, 1] }, { modul: [16] }, { sifat: 'tryout' }]) expect(bacaPermintaan({ ...mulai, ...ubah }, 100)).toBeNull();
  });
});
