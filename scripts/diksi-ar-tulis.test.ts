import { describe, expect, test } from 'vitest';
import { daftarBelumArab, periksaTerjemahan, terapkanTerjemahan } from './diksi-ar-tulis';

const diksi = () => [
  { kunci: 'a.satu', id: 'Modul {nomor}', ar: null },
  { kunci: 'a.dua', id: 'Keluar', ar: 'خروج' },
];

describe('impor terjemahan Arab diksi', () => {
  test('hanya yang belum berbahasa Arab masuk daftar', () => {
    expect(daftarBelumArab(diksi()).map(b => b.kunci)).toEqual(['a.satu']);
  });
  test('kunci asing, teks non-Arab, dan penampung berbeda ditolak', () => {
    expect(periksaTerjemahan(diksi(), [
      { kunci: 'x.y', ar: 'خروج' },
      { kunci: 'a.satu', ar: 'Modul' },
      { kunci: 'a.satu', ar: 'وحدة' },
    ])).toHaveLength(3);
  });
  test('terjemahan sah mengisi kolom ar', () => {
    const data = diksi();
    terapkanTerjemahan(data, [{ kunci: 'a.satu', ar: 'الوحدة {nomor}' }]);
    expect(data[0]?.ar).toBe('الوحدة {nomor}');
  });
});
