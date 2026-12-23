import { describe, expect, it } from 'vitest';
import { RATA_RATA_DARI, ringkasWaktu, type HasilBerwaktu } from '../penguasaan/rekorWaktu.js';

const hari = (n: number) => new Date(Date.UTC(2026, 11, n)).toISOString();
const soal = (bagian: Partial<HasilBerwaktu> & { detikAktif: number | null; selesaiPada: string }): HasilBerwaktu =>
  ({ modul: [2], tingkat: 'dasar', predikat: 'mandiri', ...bagian });

describe('ringkasWaktu (spec 2.5)', () => {
  it('null bila belum ada soal mandiri bertanda waktu', () => {
    expect(ringkasWaktu([], 2, 'dasar')).toBeNull();
    expect(ringkasWaktu([soal({ detikAktif: null, selesaiPada: hari(1) })], 2, 'dasar')).toBeNull();
  });

  it('hanya soal mandiri di bab dan tingkat yang sama', () => {
    const hasil = [
      soal({ detikAktif: 100, selesaiPada: hari(1) }),
      soal({ detikAktif: 50, selesaiPada: hari(2), predikat: 'petunjuk' }),
      soal({ detikAktif: 40, selesaiPada: hari(3), predikat: 'dibuka' }),
      soal({ detikAktif: 30, selesaiPada: hari(4), tingkat: 'sulit' }),
      soal({ detikAktif: 20, selesaiPada: hari(5), modul: [3] }),
      soal({ detikAktif: 10, selesaiPada: hari(6), predikat: null }),
    ];
    expect(ringkasWaktu(hasil, 2, 'dasar')).toEqual({ rekor: 100, rata: 100, dari: 1 });
  });

  it('rekor = terkecil dari semua; rata-rata = 5 soal terbaru, dibulatkan', () => {
    const detik = [10, 300, 200, 100, 100, 101, 100]; // hari 1..7; 5 terbaru: 200, 100, 100, 101, 100 → 120,2
    const hasil = detik.map((d, i) => soal({ detikAktif: d, selesaiPada: hari(i + 1) }));
    expect(RATA_RATA_DARI).toBe(5);
    expect(ringkasWaktu(hasil, 2, 'dasar')).toEqual({ rekor: 10, rata: 120, dari: 5 });
  });

  it('urutan masukan tidak memengaruhi hasil', () => {
    const hasil = [10, 300, 200].map((d, i) => soal({ detikAktif: d, selesaiPada: hari(i + 1) }));
    expect(ringkasWaktu([...hasil].reverse(), 2, 'dasar')).toEqual(ringkasWaktu(hasil, 2, 'dasar'));
  });

  it('soal berlabel beberapa bab masuk rekor tiap babnya', () => {
    const hasil = [soal({ detikAktif: 90, selesaiPada: hari(1), modul: [2, 3] })];
    expect(ringkasWaktu(hasil, 2, 'dasar')?.rekor).toBe(90);
    expect(ringkasWaktu(hasil, 3, 'dasar')?.rekor).toBe(90);
  });
});
