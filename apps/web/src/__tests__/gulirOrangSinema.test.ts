import { describe, expect, it } from 'vitest';
import { geseranKeOrang } from '../hasil/TampilanSinema';

const kotak = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom }) as DOMRect;
const BIDANG = kotak(0, 100, 300, 400);

describe('geseranKeOrang', () => {
  it('tidak menggeser bila orang sudah terlihat seluruhnya', () => {
    expect(geseranKeOrang(kotak(10, 150, 110, 200), BIDANG)).toEqual({ x: 0, y: 0 });
  });
  it('menggeser ke bawah/kanan secukupnya bila orang terpotong di bawah/kanan', () => {
    expect(geseranKeOrang(kotak(250, 380, 350, 430), BIDANG)).toEqual({ x: 50, y: 30 });
  });
  it('menggeser ke atas/kiri bila orang di luar sisi awal', () => {
    expect(geseranKeOrang(kotak(-40, 60, 60, 110), BIDANG)).toEqual({ x: -40, y: -40 });
  });
});
