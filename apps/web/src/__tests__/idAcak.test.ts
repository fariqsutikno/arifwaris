import { afterEach, expect, it, vi } from 'vitest';
import { idAcak } from '../idAcak';

const ASLI = globalThis.crypto;
const BENTUK_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
afterEach(() => vi.unstubAllGlobals());

it('tanpa crypto.randomUUID tetap menghasilkan UUID v4 yang berbeda tiap panggilan', () => {
  vi.stubGlobal('crypto', { getRandomValues: (a: Uint8Array) => ASLI.getRandomValues(a) });
  const a = idAcak(), b = idAcak();
  expect(a).toMatch(BENTUK_UUID);
  expect(a).not.toBe(b);
});

it('tanpa crypto sama sekali memakai Math.random', () => {
  vi.stubGlobal('crypto', undefined);
  expect(idAcak()).toMatch(BENTUK_UUID);
});
