import { expect, it } from 'vitest';
import { teksKapan, teksSejak } from './teksWaktu';

const SEKARANG = new Date(2026, 11, 14, 15, 0, 0).getTime();
const mundur = (menit: number) => SEKARANG - menit * 60_000;

it('sejak: menit, jam, hari', () => {
  expect(teksSejak(mundur(0), SEKARANG)).toBe('Baru saja');
  expect(teksSejak(mundur(5), SEKARANG)).toBe('5 menit lalu');
  expect(teksSejak(mundur(125), SEKARANG)).toBe('2 jam lalu');
  expect(teksSejak(mundur(3 * 1440), SEKARANG)).toBe('3 hari lalu');
});
it('kapan: menurut tanggal kalender, bukan 24 jam penuh', () => {
  expect(teksKapan(new Date(2026, 11, 14, 1, 0).getTime(), SEKARANG)).toBe('hari ini');
  expect(teksKapan(new Date(2026, 11, 13, 23, 0).getTime(), SEKARANG)).toBe('kemarin');
  expect(teksKapan(new Date(2026, 11, 10, 9, 0).getTime(), SEKARANG)).toBe('4 hari lalu');
});
