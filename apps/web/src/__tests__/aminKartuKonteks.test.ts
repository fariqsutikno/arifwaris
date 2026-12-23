import { describe, expect, it } from 'vitest';
import { tambahAhliWaris } from '../checklist';
import { kasusBaru, type Kasus } from '../kasus';
import { susunKartuKonteks } from '../amin/kartuKonteks';
import { bacaRute } from '../rute';

/** Istri, ibu, anak laki-laki, saudara laki-laki kandung (kasus Hasil di mockup AMIN), semua diberi nama orang sungguhan. */
function kasusBernama(): Kasus {
  let kasus: Kasus = { ...kasusBaru('L'), tirkah: { kotor: 987_654_321n, tajhiz: 0n, hutang: 0n, wasiat: 0n } };
  for (const kunci of ['ISTRI', 'IBU', 'ANAK_LK', 'SAUDARA_KANDUNG'] as const) kasus = { ...kasus, graf: tambahAhliWaris(kasus.graf, 'PEWARIS', kunci) };
  const orang = Object.fromEntries(Object.entries(kasus.graf.orang).map(([id, isi], urutan) => [id, { ...isi, nama: `Nama${urutan}Rahasia Santoso` }]));
  return { ...kasus, graf: { ...kasus.graf, orang } };
}

describe('susunKartuKonteks', () => {
  const rute = bacaRute('#/hitung/abc');
  const kartu = susunKartuKonteks(rute, { judul: 'Hasil kasusmu', kasus: kasusBernama(), langkahTerbuka: 2 });

  it('Hasil: ringkasan susunan keluarga dengan bagian dari engine', () => {
    expect(kartu.halaman).toBe('hasil');
    if (kartu.halaman !== 'hasil') return;
    expect(kartu.kasus.madzhab).toBe('SYF');
    const bagian = Object.fromEntries(kartu.kasus.ahliWaris.map(a => [a.peran, a.bagian ?? a.status]));
    expect(bagian['Istri']).toBe('1/8');
    expect(bagian['Ibu']).toBe('1/6');
    expect(kartu.kasus.ahliWaris.filter(a => a.status === 'mahjub')).toHaveLength(1);
    expect(kartu.kasus.refs.length).toBeGreaterThan(0);
    expect(kartu.langkahTerbuka).toBe(2);
  });

  it('tanpa nama orang dan tanpa nominal harta', () => {
    const teks = JSON.stringify(kartu);
    expect(teks).not.toMatch(/Rahasia|Santoso|Nama\d/);
    expect(teks).not.toContain('987654321');
    expect(kartu).not.toHaveProperty('kasus.nominal');
  });

  it('halaman tanpa kasus: kartu menurut jenis halaman', () => {
    expect(susunKartuKonteks(bacaRute('#/belajar/1-1-apa-itu-faraidh'), { judul: 'Apa itu faraidh', bagianMateri: '2' }))
      .toEqual({ halaman: 'materi', judul: 'Apa itu faraidh', slug: '1-1-apa-itu-faraidh', bagian: '2' });
    expect(susunKartuKonteks(bacaRute('#/glosarium/hajb-hirman'), { judul: 'Glosarium' })).toEqual({ halaman: 'glosarium', judul: 'Glosarium', id: 'hajb-hirman' });
    expect(susunKartuKonteks(bacaRute('#/rujukan/R09-4'), { judul: 'Rujukan' })).toEqual({ halaman: 'rujukan', judul: 'Rujukan', id: 'R09-4' });
    expect(susunKartuKonteks(bacaRute('#/'), { judul: 'Beranda' })).toEqual({ halaman: 'umum', judul: 'Beranda', rute: 'beranda' });
  });

  it('kasus yang tidak bisa diringkas (belum lengkap) jatuh ke kartu umum', () => {
    expect(susunKartuKonteks(rute, { judul: 'Hasil kasusmu', kasus: kasusBaru('L') })).toEqual({ halaman: 'umum', judul: 'Hasil kasusmu', rute: 'kalkulator' });
  });
});

describe('kasusDariContoh ("Buka di Lab")', () => {
  it('kasus baru yang langsung boleh ke Hasil dan memakai madzhab contoh', async () => {
    const { kasusDariContoh } = await import('../amin/kasusContoh');
    const { bolehDiHasil } = await import('../layar/wizard/validasi');
    const kasus = kasusDariContoh({ madzhab: 'HNB', pewaris: 'L', baris: [], ahliWaris: [{ kunci: 'AYAH', jumlah: 1 }, { kunci: 'IBU', jumlah: 1 }, { kunci: 'SAUDARA_KANDUNG', jumlah: 2 }] });
    expect(bolehDiHasil(kasus)).toBe(true);
    expect(kasus.madzhab).toBe('hanbali');
    expect(Object.keys(kasus.graf.orang)).toHaveLength(5);
  });
});
