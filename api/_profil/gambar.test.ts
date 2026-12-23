import { expect, it } from 'vitest';
import { ImageResponse } from '@vercel/og';
import { pohonKartu, UKURAN_KARTU } from './pohonKartu';

it('pohon kartu dirender @vercel/og menjadi PNG', async () => {
  const gambar = new ImageResponse(pohonKartu({ nama: 'Siti', peran: 'mahasiswa', tingkatPerBab: Array.from({ length: 15 }, (_, i) => i % 5), babMahir: 6, soalSelesai: 40 }) as never, UKURAN_KARTU);
  const bita = new Uint8Array(await gambar.arrayBuffer());
  expect(Array.from(bita.slice(1, 4))).toEqual([0x50, 0x4e, 0x47]);
}, 30000);
