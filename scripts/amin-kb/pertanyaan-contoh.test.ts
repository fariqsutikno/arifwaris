import { describe, expect, it } from 'vitest';
import { bacaPertanyaanContoh, butuhContoh, CATATAN_BERKAS, contohDipakai, hashPotongan, lengkapiContoh, tanyaPalsu, type BerkasContoh, type Tanya } from './pertanyaan-contoh';
import type { PotonganKb } from './potong';

const potongan = (id: string, isi = 'Isi potongan yang cukup panjang untuk ditanyai. '.repeat(3), judul = '4.4 Istri (Zawjah)'): PotonganKb =>
  ({ id, bab: '04', judul, isi, refs: [], madzhab: 'SYF' });
const kosong: BerkasContoh = { catatan: CATATAN_BERKAS, entri: {} };

describe('bacaPertanyaanContoh', () => {
  it('menerima JSON sah, merapikan spasi, membuang duplikat dan terlalu pendek, memotong di 10', () => {
    const banyak = Array.from({ length: 14 }, (_, i) => `pertanyaan nomor ${i} tentang istri`);
    expect(bacaPertanyaanContoh(JSON.stringify({ pertanyaan: ['  istri dapat  berapa? ', 'Istri dapat berapa?', 'ok', 'kapan suami dapat setengah?', 'siapa yang mewarisi?'] })))
      .toEqual(['istri dapat berapa?', 'kapan suami dapat setengah?', 'siapa yang mewarisi?']);
    expect(bacaPertanyaanContoh(JSON.stringify({ pertanyaan: banyak }))).toHaveLength(10);
  });
  it('menolak bukan JSON, bentuk salah, atau kurang dari 3 pertanyaan sah', () => {
    expect(bacaPertanyaanContoh('bukan json')).toBeNull();
    expect(bacaPertanyaanContoh('{"pertanyaan":"satu"}')).toBeNull();
    expect(bacaPertanyaanContoh('{"pertanyaan":["istri dapat berapa?","ok"]}')).toBeNull();
  });
});

describe('berkas contoh', () => {
  const p = potongan('04/4-4-istri');
  const entri = (ubah: Partial<BerkasContoh['entri'][string]> = {}): BerkasContoh => ({ catatan: '', entri: { [p.id]: { sumber: 'draf-claude', hash: hashPotongan(p), ditinjau: false, pertanyaan: ['a', 'b', 'c'], ...ubah } } });

  it('entri dipakai hanya bila hash cocok dan bukan palsu', () => {
    expect(contohDipakai(p, entri())).toEqual(['a', 'b', 'c']);
    expect(contohDipakai({ ...p, isi: p.isi + ' berubah' }, entri())).toEqual([]);
    expect(contohDipakai(p, entri({ sumber: 'palsu' }))).toEqual([]);
  });
  it('butuhContoh: tanpa entri/usang/palsu (mode asli); draf Claude tak ditimpa; kepala bab pendek dilewati', () => {
    const pendek = potongan('04/4-x', 'pendek');
    expect(butuhContoh([p, pendek], kosong, { palsu: false, ulang: false }).map(x => x.id)).toEqual(['04/4-4-istri']);
    expect(butuhContoh([p], entri(), { palsu: false, ulang: false })).toEqual([]);
    expect(butuhContoh([p], entri({ sumber: 'palsu' }), { palsu: false, ulang: false })).toHaveLength(1);
    expect(butuhContoh([p], entri({ sumber: 'palsu' }), { palsu: true, ulang: false })).toEqual([]);
    expect(butuhContoh([p], entri({ sumber: 'penyedia:m1' }), { palsu: false, ulang: true })).toHaveLength(1);
    expect(butuhContoh([p], entri({ sumber: 'draf-claude' }), { palsu: false, ulang: true })).toEqual([]);
  });
  it('lengkapiContoh memakai penyedia yang disuntik, menghormati maks, dan mencatat yang gagal', async () => {
    const tiga = [potongan('a/1', undefined, 'Satu'), potongan('a/2', undefined, 'Dua'), potongan('a/3', undefined, 'Tiga')];
    const gagalDiDua: Tanya = async pesan => (pesan.at(-1)!.content.includes('Judul: Dua') ? { ok: false } : tanyaPalsu(pesan));
    const hasil = await lengkapiContoh(tiga, kosong, gagalDiDua, { palsu: false, maks: 2, ulang: false });
    expect(Object.keys(hasil.berkas.entri)).toEqual(['a/1']);
    expect(hasil.berkas.entri['a/1']).toMatchObject({ sumber: 'penyedia:palsu', ditinjau: false, hash: hashPotongan(tiga[0]!) });
    expect(hasil.gagal).toEqual(['a/2']);
    const palsu = await lengkapiContoh(tiga, kosong, tanyaPalsu, { palsu: true, maks: 5, ulang: false });
    expect(palsu.berkas.entri['a/3']!.sumber).toBe('palsu');
  });
});
