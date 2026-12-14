// SEC-012: izin push dicatat sebelum langganan disimpan, dan pencabutan juga dicatat.
import { afterEach, expect, test, vi } from 'vitest';
import { cabutLangganan, sinkronkanLangganan } from '../notifikasi/perangkat';

const pasangPush = () => {
  const urutan: string[] = [];
  const langganan = {
    endpoint: 'https://push.tes/x', toJSON: () => ({ endpoint: 'https://push.tes/x', keys: { p256dh: 'a', auth: 'b' } }),
    unsubscribe: vi.fn(async () => true),
  };
  vi.stubEnv('VITE_VAPID_PUBLIK', 'AAAA');
  vi.stubGlobal('Notification', { permission: 'granted' });
  vi.stubGlobal('PushManager', class {});
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: {
    getRegistration: async () => ({ pushManager: { getSubscription: async () => langganan, subscribe: async () => langganan } }),
  } });
  const pengguna = {
    aturPersetujuan: vi.fn(async (jenis: string, setuju: boolean) => { urutan.push(`catat:${jenis}:${setuju}`); }),
    simpanLangganan: vi.fn(async () => { urutan.push('simpan'); }),
    hapusLangganan: vi.fn(async () => { urutan.push('hapus'); }),
  };
  return { urutan, pengguna: { pengguna } as never };
};

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); localStorage.clear(); });

test('izin push: persetujuan dicatat sebelum langganan disimpan', async () => {
  const { urutan, pengguna } = pasangPush();
  expect(await sinkronkanLangganan(pengguna, 'id')).toBe(true);
  expect(urutan).toEqual(['catat:push:true', 'simpan']);
});

test('gagal mencatat persetujuan: langganan tidak disimpan', async () => {
  const { urutan, pengguna } = pasangPush();
  (pengguna as never as { pengguna: { aturPersetujuan: ReturnType<typeof vi.fn> } }).pengguna.aturPersetujuan.mockRejectedValueOnce(new Error('putus'));
  expect(await sinkronkanLangganan(pengguna, 'id')).toBe(false);
  expect(urutan).not.toContain('simpan');
});

test('pencabutan dicatat sebelum langganan dihapus', async () => {
  const { urutan, pengguna } = pasangPush();
  await cabutLangganan(pengguna);
  expect(urutan).toEqual(['catat:push:false', 'hapus']);
});
