import { describe, expect, it } from 'vitest';
import { REVISI_SOAL_BANK, type KejadianPercobaan } from '@waris/latihan';
import type { BarisPercobaanServer } from '@waris/data';
import { dariBarisServer, keKiriman } from '../akun/kiriman';

const kejadian = (soalId: string, revisiSoal: string): KejadianPercobaan => ({
  id: 'k1', idSesiSoal: 's1', soalId, revisiSoal, jenisSoal: 'biasa', mode: 'latihan', konteks: { jenis: 'mandiri' }, aksi: 'periksa',
  isian: null, jangkar: null, hasilKolom: null, benarSemua: false, dimulaiPada: '2026-12-14T00:00:00Z', diterimaPada: '2026-12-14T00:00:00Z', versi: {},
} as unknown as KejadianPercobaan);

describe('revisi soal bank di perbatasan server', () => {
  it('ke server: penanda lokal "bank" menjadi null; revisi soal kurasi apa adanya', () => {
    expect(keKiriman(kejadian('G1-B-000000000004J180', REVISI_SOAL_BANK)).revisiSoal).toBeNull();
    expect(keKiriman(kejadian('H-01', 'rev-1')).revisiSoal).toBe('rev-1');
  });
  it('dari server: revisi null menjadi penanda lokal "bank"', () => {
    const baris = { id: 'k1', idSesiSoal: 's1', soalId: 'G1-B-000000000004J180', revisiSoal: null, jenisSoal: 'biasa', mode: 'latihan', aksi: 'periksa',
      isian: null, jangkar: null, hasilKolom: null, benarSemua: true, dimulaiPadaKlien: null, diterimaPada: '2026-12-14T00:00:00Z', versi: {} } as BarisPercobaanServer;
    expect(dariBarisServer(baris).revisiSoal).toBe(REVISI_SOAL_BANK);
  });
});
