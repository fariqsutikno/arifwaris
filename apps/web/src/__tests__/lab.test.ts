import { expect, test } from 'vitest';
import { BATAS_TAMPIL_CARI, SUSUNAN_CEPAT, cariEntri, kasusDariSusunan } from '../lab';
import { semua } from '../isian/__tests__/keluargaUji';
import { bolehDiHasil, langkahTerjauh } from '../layar/wizard/validasi';
import { hitungIsian } from '../checklist';
import { cari } from '../isian/__tests__/keluargaUji';

test('cariEntri tidak peka huruf besar dan mencari judul serta keterangan', () => {
  const daftar = [{ judul: 'Keluarga Budi', keterangan: 'Rp 1' }, { judul: 'Istri, Ayah', keterangan: 'Data belum lengkap' }];
  expect(cariEntri(daftar, 'budi')).toHaveLength(1);
  expect(cariEntri(daftar, 'BELUM')).toHaveLength(1);
  expect(cariEntri(daftar, '  ')).toHaveLength(2);
  expect(BATAS_TAMPIL_CARI).toBe(8);
});

test('tiap susunan cepat menghasilkan kasus sah dengan ahli waris sesuai', () => {
  for (const susunan of SUSUNAN_CEPAT) {
    const kasus = kasusDariSusunan(susunan);
    const isian = hitungIsian(kasus.graf, kasus.graf.idPewaris);
    expect(Object.keys(isian).sort()).toEqual([...new Set(susunan.ahliWaris)].sort());
    expect(kasus.tirkah.kotor).toBe(0n);
    expect(langkahTerjauh(kasus)).toBeGreaterThan(1); // tidak mendarat di langkah Almarhum yang sudah ditentukan template
  }
});

test('susunan cepat tidak menandai dijawab bagian tetap yang slotnya kosong (Ayah tidak disebut)', () => {
  const ibuSaudara = kasusDariSusunan(SUSUNAN_CEPAT.find(satu => satu.kunci === 'ibu-saudara')!);
  expect(cari(ibuSaudara, 'orangTua:PEWARIS')!.kurang).not.toBeNull();   // Ayah masih ditanya
  const orangTuaAnak = kasusDariSusunan(SUSUNAN_CEPAT.find(satu => satu.kunci === 'orang-tua-anak')!);
  expect(cari(orangTuaAnak, 'orangTua:PEWARIS')!.kurang).toBeNull();
});

test('susunan cepat sudah menjawab pintu, jadi wizard mulai dari langkah Harta', async () => {
  const { langkahTerjauh } = await import('../layar/wizard/validasi');
  expect(langkahTerjauh(kasusDariSusunan(SUSUNAN_CEPAT[0]!))).toBe(2);
});

test('susunan cepat tidak menanyakan lagi kerabat yang tidak disebut; yang tersisa orang tua dan kehamilan mantan istri', () => {
  for (const susunan of SUSUNAN_CEPAT) {
    const kasus = kasusDariSusunan(susunan);
    const kurang = semua(kasus).filter(p => p.kurang !== null && p.bentuk !== 'tetap' && !/^(agama|sebab):/.test(p.id));
    // [R13-1] Mantan istri tidak pernah disebut susunan mana pun, jadi tetap ditanya bila orang tua sudah lengkap; tidak menahan Hasil.
    expect(kurang.map(p => `${susunan.kunci} ${p.id} ${p.calon}`)).toEqual(susunan.kunci === 'orang-tua-anak' ? [`orang-tua-anak hamilLain:PEWARIS ${kasus.graf.idPewaris}`] : []);
    expect(bolehDiHasil(kasus)).toBe(true);
  }
});
