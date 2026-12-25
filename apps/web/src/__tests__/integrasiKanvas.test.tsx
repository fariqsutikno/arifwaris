// Kasus A (spec kanvas 11.6) dibangun lewat isian harus sama dengan fixture engine; kasus A v3 lewat migrasi memberi input
// engine yang sama; tombol utama wizard tidak pernah nonaktif.

import { render } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { jalankan, keInputEngine } from '@waris/latihan';
import { isi, lengkapi } from '../isian/__tests__/keluargaUji';
import { ringkasKelengkapan } from '../isian/pertanyaan';
import { dariJson, kasusBaru, keJson, type Kasus } from '../kasus';
import { keadaanAwal, pengurangKeadaan, type Aksi, type KeadaanAplikasi } from '../keadaan';
import { Wizard } from '../layar/Wizard';
import { aturTahunWafat } from '../silsilah';
import { keluargaKarto } from './fixtures/kanvas';

beforeEach(() => { localStorage.clear(); localStorage.setItem('arif-waris:tur:wizard', '1'); });

const HARTA = 1_200_000_000n;
const tahun = (angka: number) => ({ tahun: angka, kiraKira: false });

/** Kasus A lewat jawaban isian: Mbah Karto, istri Sumi, anak Slamet/Budi/Rina, Budi beristri Dewi beranak Andi dan Sari. */
function kasusAViaIsian(): Kasus {
  let kasus: Kasus = { ...kasusBaru('L'), pintu: 'lama', tirkah: { kotor: HARTA, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  const tambah = (milik: IdOrang, kunci: Parameters<typeof isi>[2], nama: string, keadaan: 'hidup' | 'sebelum' | 'sesudah' = 'hidup', ubah = {}) => {
    const satu = isi(kasus, milik, kunci, keadaan, { nama, ubah });
    kasus = satu.kasus;
    return satu.id;
  };
  const sumi = tambah('PEWARIS', 'ISTRI', 'Mbah Sumi', 'sesudah');
  tambah('PEWARIS', 'ANAK_LK', 'Slamet', 'sebelum', { idIbu: sumi });
  const budi = tambah('PEWARIS', 'ANAK_LK', 'Budi', 'sesudah', { idIbu: sumi });
  tambah('PEWARIS', 'ANAK_PR', 'Rina', 'hidup', { idIbu: sumi });
  const dewi = tambah(budi, 'ISTRI', 'Dewi');
  tambah(budi, 'ANAK_LK', 'Andi', 'hidup', { idIbu: dewi });
  tambah(budi, 'ANAK_PR', 'Sari', 'hidup', { idIbu: dewi });
  kasus = aturTahunWafat(aturTahunWafat(aturTahunWafat(kasus, 'PEWARIS', tahun(1975)), sumi, tahun(1985)), budi, tahun(1998));
  return lengkapi(kasus);
}

const fpb = (a: bigint, b: bigint): bigint => (b === 0n ? a : fpb(b, a % b));
function sahamBernama(kasus: Kasus): Record<string, string> {
  const hasil = jalankan(kasus);
  if (hasil.jenis !== 'munasakhat' || hasil.hasil.status !== 'OK') throw new Error(JSON.stringify(hasil));
  const total = Object.values(hasil.hasil.saham).reduce((a, b) => a + b, 0n);
  return Object.fromEntries(Object.entries(hasil.hasil.saham).filter(([, s]) => s > 0n).map(([id, s]) => {
    const g = fpb(s, total);
    return [kasus.graf.orang[id]!.nama!, `${s / g}/${total / g}`];
  }));
}
const denganHarta = (kasus: Kasus): Kasus => ({ ...kasus, tirkah: { kotor: HARTA, tajhiz: 0n, hutang: 0n, wasiat: 0n } });

describe('kasus A: isian = fixture engine (spec kanvas 11.6)', () => {
  it('kasus A lewat isian = kasus A fixture', () => {
    const { kasus: fixture } = keluargaKarto();
    const dariKanvas = kasusAViaIsian();
    expect(ringkasKelengkapan(dariKanvas).pertama).toBeNull();
    const sahamFixture = sahamBernama(denganHarta(fixture));
    expect(sahamBernama(dariKanvas)).toEqual(sahamFixture);
    expect(sahamFixture).toEqual({ Rina: '1/3', Dewi: '1/12', Andi: '7/18', Sari: '7/36' });
  });

  it('kasus A lewat migrasi v3 menghasilkan input engine yang sama', () => {
    const { kasus } = keluargaKarto();
    const v3 = keJson(denganHarta(kasus)).replace('"versi":5', '"versi":3').replace(/,"jenisKasus":"nyata"/, '');
    const hasil = dariJson(v3);
    if (!hasil.berhasil) throw new Error(hasil.pesan);
    expect(keInputEngine(hasil.kasus)).toEqual(keInputEngine(denganHarta(kasus)));
    expect(hasil.kasus.urutanWafat).toEqual(kasus.urutanWafat);
    expect(sahamBernama(hasil.kasus)).toEqual({ Rina: '1/3', Dewi: '1/12', Andi: '7/18', Sari: '7/36' });
  });
});

describe('wizard', () => {
  it('tombol utama tidak pernah nonaktif di bar bawah', () => {
    const awal = pengurangKeadaan(keadaanAwal({ ...kasusBaru('L'), pintu: 'baru', tirkah: { kotor: 1n, tajhiz: 0n, hutang: 0n, wasiat: 0n } }, null), { jenis: 'KE_LANGKAH', langkah: 3 });
    function Halaman() {
      const [keadaan, setKeadaan] = useState<KeadaanAplikasi>(awal);
      return <Wizard keadaan={keadaan} kirim={(aksi: Aksi) => setKeadaan(k => pengurangKeadaan(k, aksi))} />;
    }
    render(<Halaman />);
    expect(document.querySelectorAll('.bar-bawah [disabled]')).toHaveLength(0);
  });
});
