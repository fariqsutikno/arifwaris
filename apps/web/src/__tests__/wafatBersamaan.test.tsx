// Layar lama tidak pernah membuat kelompok, tetapi berkas versi 5 bisa memuatnya: pembaca urutan wafat harus tahan [R12-6].
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { KejadianWafat } from '@waris/engine';
import { kasusMG1, kasusMG5 } from '../../../../packages/latihan/src/__tests__/fixtures/kasusV5';
import { geserUrutan, jawabUrutanTertunda, orangUrutanBelumPasti } from '../antreanUrutan';
import { ringkas } from '../hasil/ringkasan';
import type { Kasus } from '../kasus';
import { daftarAlmarhum, keadaanOrang, terapkanKeadaan } from '../keadaanOrang';
import { keadaanSaat } from '../kisah';
import { UrutanWafatLatihan } from '../layar/latihan/UrutanWafatLatihan';
import { urutkanMenurutTahun } from '../silsilah';
import { mulaiSisip } from '../urutan';
import { jalankan } from '@waris/latihan';

const BC: KejadianWafat = { anggota: ['B', 'C'], keadaan: 'serentak' };
const denganDC = (): Kasus => ({ ...kasusMG1(), urutanWafat: [BC, 'DC'] });

describe('kelompok di urutan wafat', () => {
  it('anggotanya terbaca sebagai almarhum dan saling tidak mewarisi di kisah', () => {
    const kasus = kasusMG1();
    expect(daftarAlmarhum(kasus)).toEqual(['A', 'B', 'C']);
    expect(keadaanOrang(kasus, 'C')).toBe('wafatSesudah');
    expect([keadaanSaat(kasus, 'B', 'C'), keadaanSaat(kasus, 'C', 'B'), keadaanSaat(kasus, 'C', 'A')]).toEqual(['mati', 'mati', 'hidup']);
  });

  it('digeser dan disisipi utuh; anggota yang ternyata hidup keluar dan sisanya menjadi orang biasa', () => {
    const kasus = denganDC();
    expect(geserUrutan(kasus, 'C', 1).urutanWafat).toEqual(['DC', BC]);
    expect(jawabUrutanTertunda(kasus, 'DC', 'C', 'sebelum').urutanWafat).toEqual(['DC', BC]);
    expect(mulaiSisip(kasus, 'C')).toMatchObject({ awal: 1, calon: ['DC'] });
    expect(terapkanKeadaan(kasus, 'C', { jenis: 'hidup' }).urutanWafat).toEqual(['B', 'DC']);
  });

  it('penyebab wafat ikut saat posisi wafat seseorang diubah, hilang saat ia ternyata hidup', () => {
    const kasus: Kasus = { ...denganDC(), penyebabWafat: { DC: ['SB'] } };
    const dipindah = terapkanKeadaan(kasus, 'DC', { jenis: 'wafatSesudah', posisi: 0, hartaSudahDibagi: false });
    expect(dipindah).toMatchObject({ urutanWafat: ['DC', BC], penyebabWafat: { DC: ['SB'] } });
    expect(terapkanKeadaan(kasus, 'DC', { jenis: 'hidup' })).not.toHaveProperty('penyebabWafat');
  });

  it('diurutkan menurut tahun anggotanya, dan anggotanya tidak ditanya urutannya', () => {
    const wafat = (tahun: number) => ({ wafat: { tahun, kiraKira: false } });
    expect(urutkanMenurutTahun({ ...denganDC(), waktu: { C: wafat(2020), DC: wafat(2019) } }).urutanWafat).toEqual(['DC', BC]);
    expect(orangUrutanBelumPasti(denganDC())).toEqual(['DC']);
  });

  it('daftar urutan menulis satu baris per kejadian', () => {
    render(<UrutanWafatLatihan kasus={denganDC()} ubah={() => undefined} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('MG5: ringkasan tetap tersusun walau hasilBiasa tidak ada', () => {
    const kasus = kasusMG5();
    const tampil = jalankan(kasus);
    expect(tampil).toMatchObject({ jenis: 'gharqa', hasil: { status: 'OK' } });
    const ringkasan = ringkas(kasus, tampil);
    expect(ringkasan.gharqa?.harta.map(harta => harta.saham)).toEqual([{ WB: 1n, SB: 7n }, { WC: 7n, SB: 17n }]);
  });
});
