import { expect, it } from 'vitest';

const SUMBER = (import.meta as unknown as { glob: (pola: string[], opsi: object) => Record<string, string> })
  .glob(['../amin/**/*.{ts,tsx}', '../layar/PercakapanAmin.tsx'], { query: '?raw', import: 'default', eager: true });

it('komponen AMIN tidak memanggil fetch atau Supabase langsung (hanya lewat @waris/data)', () => {
  expect(Object.keys(SUMBER).length).toBeGreaterThan(5);
  const pelanggar = Object.entries(SUMBER).filter(([, isi]) => /\bfetch\(|@supabase|functions\.invoke|createClient/.test(isi)).map(([jalur]) => jalur);
  expect(pelanggar).toEqual([]);
});
