import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { DasarKeadaan, kodeDasarKeadaan } from '../hasil/DasarKeadaan';
import type { RingkasanHasil } from '../hasil/ringkasan';

const ringkasanDengan = (bagian: unknown) => bagian as RingkasanHasil;

test('haml dan khuntsa digabung; gharqa punya rujukan sendiri; kasus biasa tanpa dasar tambahan', () => {
  expect(kodeDasarKeadaan(ringkasanDengan({ taqdir: { sumber: [{ jenis: 'haml' }, { jenis: 'khuntsa' }] } }))).toEqual(['R13-1', 'R13-2', 'R13-4', 'R13-9']);
  expect(kodeDasarKeadaan(ringkasanDengan({ gharqa: {} }))).toEqual(['R13-10']);
  expect(kodeDasarKeadaan(ringkasanDengan({}))).toEqual([]);
});

test('bagian "Dasar hukumnya" tampil untuk gharqa dan tidak dirender untuk kasus biasa', () => {
  const { container, rerender } = render(<DasarKeadaan ringkasan={ringkasanDengan({ gharqa: {} })} />);
  expect(screen.getByText('Dasar hukumnya')).toBeTruthy();
  rerender(<DasarKeadaan ringkasan={ringkasanDengan({})} />);
  expect(container.textContent).toBe('');
});
