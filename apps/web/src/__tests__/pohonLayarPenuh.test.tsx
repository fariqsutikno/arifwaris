import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PohonLayarPenuh, posisiPas } from '../hasil/PohonLayarPenuh';

it('pas: pohon kecil muat utuh di tengah (HSL-089)', () => {
  const { z, x } = posisiPas(1000, 800, 500, 400);
  expect(z).toBeCloseTo(0.94);
  expect(x).toBeCloseTo((1000 - 500 * z) / 2);
});

it('pas: pohon raksasa tetap terbaca (skala minimum) dan mulai dari kiri atas (HSL-089)', () => {
  expect(posisiPas(1000, 800, 8000, 6500)).toEqual({ z: 0.7, x: 16, y: 16 });
});

// jsdom tak punya tata letak: beri ukuran tetap agar skala "pas" terhitung.
beforeEach(() => {
  // jsdom belum punya PointerEvent: tiru dengan MouseEvent + pointerId.
  vi.stubGlobal('PointerEvent', class extends MouseEvent { pointerId: number; constructor(jenis: string, awal: PointerEventInit = {}) { super(jenis, { bubbles: true, ...awal }); this.pointerId = awal.pointerId ?? 0; } });
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(300);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 1000, height: 800, left: 0, top: 0, right: 1000, bottom: 800, x: 0, y: 0, toJSON: () => ({}) });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const transform = () => document.querySelector<HTMLElement>('.pohon-penuh-isi')!.style.transform;

it('fokus awal di panggung dan panah menggeser tanpa mouse (HSL-086)', () => {
  render(<PohonLayarPenuh pohon={<p>isi</p>} saatTutup={() => {}} />);
  const panggung = screen.getByRole('application');
  expect(document.activeElement).toBe(panggung);
  const sebelum = transform();
  fireEvent.keyDown(panggung, { key: 'ArrowLeft' });
  expect(transform()).not.toBe(sebelum);
});

it('cubit dua jari memperbesar tanpa menggeser (HSL-087)', () => {
  render(<PohonLayarPenuh pohon={<p>isi</p>} saatTutup={() => {}} />);
  const panggung = screen.getByRole('application');
  const skala = () => Number(/scale\(([\d.]+)\)/.exec(transform())![1]);
  const awal = skala();
  fireEvent.pointerDown(panggung, { pointerId: 1, clientX: 100, clientY: 100 });
  fireEvent.pointerDown(panggung, { pointerId: 2, clientX: 200, clientY: 100 });
  fireEvent.pointerMove(panggung, { pointerId: 2, clientX: 300, clientY: 100 });
  expect(skala()).toBeGreaterThan(awal);
  fireEvent.pointerUp(panggung, { pointerId: 2 });
  fireEvent.pointerUp(panggung, { pointerId: 1 });
});
