import { expect, test, vi } from 'vitest';
import { buatMemori, buatMemoriPengguna } from '@waris/data';

// SEC-025: Keluar di satu tab memberi tahu tab lain lewat BroadcastChannel; tab pengirim sendiri tidak dimuat ulang.
test('Keluar memancarkan pesan ke saluran bersama', async () => {
  const kirim = vi.fn();
  vi.stubGlobal('BroadcastChannel', class { onmessage: unknown; postMessage = kirim; });
  vi.resetModules();
  const { keluarDanBersihkan } = await import('../akun/sinkron');
  await keluarDanBersihkan(buatMemoriPengguna(buatMemori({ sesi: { userId: 'a', email: 'a@tes.local' } })));
  expect(kirim).toHaveBeenCalledWith('keluar');
  vi.unstubAllGlobals();
});
