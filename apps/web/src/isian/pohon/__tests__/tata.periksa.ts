// Aturan yang harus dipenuhi tiap susunan pohon, dipakai uji keluarga acak dan keluarga ekstrem.
import { expect } from 'vitest';
import type { Tata } from '../tata';

export function periksa({ kotak, ruas }: Tata, jejak: string) {
  const daftar = [...kotak];
  expect(new Set(daftar.map(([, k]) => `${k.lebar}x${k.tinggi}`)).size, `${jejak}: ukuran kotak tidak seragam`).toBe(1);
  for (const [a, p] of daftar) for (const [b, q] of daftar) if (a < b) {
    expect(Math.abs(p.x - q.x) >= Math.min(p.lebar, q.lebar) - 0.1 || Math.abs(p.y - q.y) >= Math.min(p.tinggi, q.tinggi) - 0.1, `${jejak}: ${a} menimpa ${b}`).toBe(true);
  }
  for (const { titik: [x1, y1, x2, y2], milik } of ruas) for (const [id, k] of daftar) {
    const tembus = Math.max(x1, x2) > k.x + 1 && Math.min(x1, x2) < k.x + k.lebar - 1 && Math.max(y1, y2) > k.y + 1 && Math.min(y1, y2) < k.y + k.tinggi - 1;
    expect(tembus, `${jejak}: garis ${milik} menembus ${id}`).toBe(false);
  }
}
