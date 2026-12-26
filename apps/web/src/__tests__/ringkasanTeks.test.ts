import { describe, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { jalankan } from '@waris/latihan';
import { kasusBaru, type Kasus } from '../kasus';
import { terapkanKeadaan } from '../keadaanOrang';
import { ringkas } from '../hasil/ringkasan';
import { susunTeksRingkasan } from '../hasil/ringkasanTeks';

const dengan = (kunci: Parameters<typeof tambahAhliWaris>[2][], tirkah: Kasus['tirkah']): Kasus => {
  const kasus = kasusBaru('L');
  return { ...kasus, tirkah, graf: kunci.reduce((graf, k) => tambahAhliWaris(graf, 'PEWARIS', k), kasus.graf) };
};
const teks = (kasus: Kasus, sembunyiNominal = false) =>
  susunTeksRingkasan(ringkas(kasus, jalankan(kasus)), kasus, { sembunyiNominal, bentuk: 'sederhana' });

const biasa = () => dengan(['ISTRI', 'ANAK_LK', 'ANAK_PR'], { kotor: 240_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n });

describe('teks ringkasan untuk grup keluarga', () => {
  it('kasus biasa: judul, harta, satu baris tiap penerima, penutup', () => {
    expect(teks(biasa())).toMatchInlineSnapshot(`
      "Pembagian waris almarhum (mazhab Syafi'i)
      Tirkah bersih: Rp 240.000.000

      • Istri: 1/8 = Rp 30.000.000
      • Anak laki-laki: 7/12 = Rp 140.000.000
      • Anak perempuan: 7/24 = Rp 70.000.000

      Alasan tiap bagian: buka tautan hasil. Mohon dicek ulang ke ustadz."
    `);
  });
  it('nominal tersembunyi: tanpa rupiah sama sekali', () => {
    expect(teks(biasa(), true)).toMatchInlineSnapshot(`
      "Pembagian waris almarhum (mazhab Syafi'i)
      Nominal disembunyikan

      • Istri: 1/8
      • Anak laki-laki: 7/12
      • Anak perempuan: 7/24

      Alasan tiap bagian: buka tautan hasil. Mohon dicek ulang ke ustadz."
    `);
  });
  it('kasus ditahan: baris Ditahan sesudah daftar penerima', () => {
    let kasus = dengan(['ISTRI', 'ANAK_LK', 'ANAK_LK'], { kotor: 1_200_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n });
    const anak = Object.values(kasus.graf.orang).find(o => o.idAyah === 'PEWARIS')!.id;
    kasus = terapkanKeadaan(kasus, anak, { jenis: 'hilang' });
    expect(teks(kasus)).toMatchInlineSnapshot(`
      "Pembagian waris almarhum (mazhab Syafi'i)
      Tirkah bersih: Rp 1.200.000

      • Istri: 1/8 = Rp 150.000
      • Anak laki-laki ke-2: 7/16 = Rp 525.000
      Ditahan: Rp 525.000

      Alasan tiap bagian: buka tautan hasil. Mohon dicek ulang ke ustadz."
    `);
  });
  it('orang yang terhalang disebut dengan alasannya', () => {
    const kasus = dengan(['AYAH', 'IBU', 'SAUDARA_KANDUNG'], { kotor: 60_000_000n, tajhiz: 0n, hutang: 0n, wasiat: 0n });
    expect(teks(kasus)).toContain('• Saudara laki-laki kandung: tidak mendapat bagian. Terhalang oleh Ayah.');
  });
  it('harta dipotong utang: menyebut harta kotor dan potongan; sisa pembulatan ikut disebut', () => {
    const kasus = dengan(['ISTRI', 'ANAK_LK', 'ANAK_PR'], { kotor: 750_000_000n, tajhiz: 0n, hutang: 50_000_000n, wasiat: 0n });
    const isi = teks(kasus);
    expect(isi).toContain('Tirkah bersih: Rp 700.000.000 (dari harta Rp 750.000.000, dikurangi biaya jenazah, utang, dan wasiat Rp 50.000.000)');
    expect(isi).toMatch(/Sisa pembulatan: Rp \d/);
  });
});

describe('jejak versi di teks ringkasan', () => {
  it('menambah baris versi dan tanggal sebelum penutup bila jejak diberikan', () => {
    const kasus = biasa();
    const hasil = susunTeksRingkasan(ringkas(kasus, jalankan(kasus)), kasus, {
      sembunyiNominal: false, bentuk: 'sederhana', jejak: { aplikasi: 'LabWaris', versi: 'abc1234', tanggal: '14 Desember 2026' },
    });
    expect(hasil).toContain('Dihitung dengan LabWaris versi abc1234, 14 Desember 2026.\nAlasan tiap bagian');
  });
});
