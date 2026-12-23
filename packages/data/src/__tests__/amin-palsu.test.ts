import { expect, it } from 'vitest';
import { buatAminPalsu } from '../memori/amin.js';
import type { PermintaanAmin } from '../amin.js';

const tanya = (pertanyaan: string, lanjutan?: PermintaanAmin['lanjutan']): PermintaanAmin =>
  ({ pertanyaan, kartu: { halaman: 'umum', judul: 'Beranda', rute: 'beranda' }, ...(lanjutan ? { lanjutan } : {}) });

it('jawaban memotong koin, contoh dua koin, di luar cakupan gratis, koin habis berhenti', async () => {
  const amin = buatAminPalsu({ jedaMs: 0 });
  const awal = (await amin.bacaSaldoKoin()).saldo!;
  const satu = await amin.tanyaAmin(tanya('Kenapa saudara tidak dapat?'));
  expect(satu).toMatchObject({ ok: true, jenis: 'jawaban', biaya: 1 });
  const contoh = await amin.tanyaAmin(tanya('Beri contoh', 'beri_contoh'));
  expect(contoh).toMatchObject({ ok: true, biaya: 2, saldo: awal - 3 });
  expect(await amin.tanyaAmin(tanya('Tolong buatkan kode python'))).toMatchObject({ ok: true, jenis: 'luar_cakupan', biaya: 0, saldo: awal - 3 });
  for (let i = 0; i < awal; i++) await amin.tanyaAmin(tanya('lagi'));
  expect(await amin.tanyaAmin(tanya('lagi'))).toMatchObject({ ok: false, galat: 'KOIN_HABIS' });
});

it('percakapan tersimpan, dinilai, dan bisa dihapus', async () => {
  const amin = buatAminPalsu({ jedaMs: 0 });
  const balasan = await amin.tanyaAmin(tanya('Kenapa saudara tidak dapat?'));
  if (!balasan.ok || balasan.jenis !== 'jawaban') throw new Error('harus jawaban');
  await amin.nilaiPesanAmin(balasan.idPesan, 1);
  const pc = await amin.bacaPercakapanAmin(balasan.idPercakapan);
  expect(pc?.pesan.map(p => p.peran)).toEqual(['pengguna', 'amin']);
  expect(pc?.pesan[1]?.nilai).toBe(1);
  await amin.hapusPercakapanAmin();
  expect(await amin.bacaDaftarPercakapanAmin()).toEqual([]);
});
