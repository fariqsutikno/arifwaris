import { afterEach, expect, test } from 'vitest';
import { modeUji, mulaiModeUji } from '../modeUji';

afterEach(() => { sessionStorage.clear(); document.documentElement.removeAttribute('data-uji'); history.replaceState(null, '', '/'); });

test('tanpa ?uji=1 mode uji mati dan atribut tidak dipasang', () => {
  mulaiModeUji();
  expect(modeUji()).toBe(false);
  expect(document.documentElement.hasAttribute('data-uji')).toBe(false);
});

test('?uji=1 menyalakan mode uji untuk tab ini dan memasang atribut CSS', () => {
  history.replaceState(null, '', '/?uji=1');
  mulaiModeUji();
  expect(modeUji()).toBe(true);
  expect(document.documentElement.hasAttribute('data-uji')).toBe(true);
  history.replaceState(null, '', '/');
  mulaiModeUji();
  expect(modeUji()).toBe(true);
});
