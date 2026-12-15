import { describe, expect, it } from 'vitest';
import { alasanTidakMewarisi } from '../hasil/Pohon';

describe('alasan simpul "tidak mewarisi" (HSL-146)', () => {
  it('mantan istri talak ba\'in menyebut ikatan nikah terputus', () => {
    expect(alasanTidakMewarisi({ jenis: 'bukanAhliWaris', alasan: "talak ba'in memutus sebab nikah", rujukanAturan: 'R02-3' })).toMatch(/ditalak ba'in/);
  });
  it('dzawil arham menyebut syarat baru mewarisi', () => {
    expect(alasanTidakMewarisi({ jenis: 'bukanAhliWaris', alasan: 'dzawil arham', rujukanAturan: 'R14-4' })).toMatch(/dzawil arham\) baru mewarisi/);
  });
  it('alasan lain tetap kalimat umum', () => {
    expect(alasanTidakMewarisi({ jenis: 'bukanAhliWaris', alasan: 'tidak hidup saat pewaris wafat' })).toBe('Tidak mewarisi');
    expect(alasanTidakMewarisi(undefined)).toBe('Tidak mewarisi');
  });
});
