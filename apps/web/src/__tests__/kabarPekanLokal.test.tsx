import { render, waitFor } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../akun/sinkron';
import { bacaNotifikasi } from '../notifikasi/gudang';
import { SumberNotifikasi } from '../notifikasi/SumberNotifikasi';

// BRD-040 (T132c): kabar lokal Senin = ringkasan pekan lalu (hari belajar + XP), tanpa arah peringkat.
const sesi = { userId: 'u1' } as unknown as Sesi;
const repo = (xpPekanLalu: number) => ({ peringkat: { pekanSaya: vi.fn(async () => ({ xpPekanLalu, hariPekanLalu: 3 })) } }) as unknown as RepoAkun;

beforeEach(() => localStorage.clear());

test('pekan baru dibuka: kabar ringkasan pekan lalu memuat hari dan XP', async () => {
  localStorage.setItem('arif-waris:peringkat-pekan', JSON.stringify({ pekan: '2000-01-03' }));
  render(<SumberNotifikasi sesi={sesi} repo={repo(120)} />);
  await waitFor(() => expect(bacaNotifikasi().some(ini => ini.id.startsWith('ringkasan-pekan-'))).toBe(true));
  const kabar = bacaNotifikasi().find(ini => ini.id.startsWith('ringkasan-pekan-'))!;
  expect(kabar.isi).toBe('Pekan lalu kamu belajar 3 hari dan mengumpulkan 120 XP.');
});

test('pekan pertama dipantau dan pekan tanpa XP tidak dikabarkan', async () => {
  render(<SumberNotifikasi sesi={sesi} repo={repo(0)} />);
  await waitFor(() => expect(localStorage.getItem('arif-waris:peringkat-pekan')).toContain('pekan'));
  expect(bacaNotifikasi().some(ini => ini.id.startsWith('ringkasan-pekan-'))).toBe(false);
});
