// Saudara yang mengubah bagian orang lain harus ditanyakan, walau satu saudara lk tidak menerima apa pun (KB 06, 08).
import { describe, expect, it } from 'vitest';
import { cari, lengkapi } from '../isian/__tests__/keluargaUji';
import { angka, isian, jawabSisanya, tambahOrang, tampil, type Awal } from './fixtures/isian';
import type { KunciAhliWaris } from '@waris/engine';

/** Isi bagian saudara lewat isian, lalu kembalikan angka: [ayah/kakek/pasangan/ibu..., saudara...]. */
/** Saudara tak berbagian tetapi ditanya: kartunya menyebut siapa yang bagiannya dikurangi. */
const keteranganSaudara = (awal: Awal): string => cari(jawabSisanya(isian(awal), 'saudara:PEWARIS'), 'saudara:PEWARIS')!.keterangan!;
function denganSaudara(awal: Awal, ...kunci: KunciAhliWaris[]) {
  let kasus = isian(awal);
  expect(tampil(kasus, 'saudara')).toBe(true);
  const ids = kunci.map(satu => { const hasil = tambahOrang(kasus, 'saudara', satu); kasus = hasil.kasus; return hasil.id; });
  const saham = angka(lengkapi(kasus));
  const { idAyah, idIbu } = kasus.graf.orang.PEWARIS!;
  const idPasangan = kasus.graf.pernikahan.find(n => n.idSuami === 'PEWARIS' || n.idIstri === 'PEWARIS');
  const kakek = idAyah ? kasus.graf.orang[idAyah]!.idAyah : undefined;
  return {
    pasangan: idPasangan && saham[idPasangan.idSuami === 'PEWARIS' ? idPasangan.idIstri : idPasangan.idSuami],
    ayah: saham[idAyah!], ibu: saham[idIbu!], kakek: kakek && saham[kakek], saudara: ids.map(id => saham[id]),
  };
}
const jadd = (awal: Awal = {}): Awal => ({ ayah: 'wafat', kakek: true, ...awal });

describe('saudara ditanya bila mengubah bagian siapa pun [R06, R08]', () => {
  it('ayah + ibu: dua saudara membuat ibu 1/6, ayah 5/6 [R06-6]', () => {
    const tanpa = lengkapi(isian({}));
    expect([angka(tanpa)[tanpa.graf.orang.PEWARIS!.idIbu!], angka(tanpa)[tanpa.graf.orang.PEWARIS!.idAyah!]]).toEqual(['1/3', '2/3']);
    expect(denganSaudara({}, 'SAUDARA_KANDUNG', 'SAUDARA_KANDUNG')).toMatchObject({ ibu: '1/6', ayah: '5/6', saudara: [undefined, undefined] });
    expect(keteranganSaudara({})).toContain('ibu');
  });

  it.each<[string, Awal]>([
    ['ada anak laki-laki', { anak: ['ANAK_LK'] }],
    ['anak perempuan + ayah + ibu', { anak: ['ANAK_PR'] }],
    ['ayah hidup + ibu wafat', { ibu: 'wafat' }],
  ])('tidak ditanya bila tidak mengubah apa pun: %s', (_, awal) => {
    expect(tampil(isian(awal), 'saudara')).toBe(false);
  });

  it('suami + ibu + kakek: tampil walau satu saudara lk mendapat 0', () => {
    const awal = jadd({ kelamin: 'P', pasangan: true });
    expect(denganSaudara(awal)).toMatchObject({ pasangan: '1/2', ibu: '1/3', kakek: '1/6' });
    expect(keteranganSaudara(awal)).not.toContain('mengurangi');
  });

  it('akdariyyah: suami 9, ibu 6, kakek 8, saudari 4 dari 27 [R08-5]', () => {
    expect(denganSaudara(jadd({ kelamin: 'P', pasangan: true }), 'SAUDARI_KANDUNG'))
      .toMatchObject({ pasangan: '1/3', ibu: '2/9', kakek: '8/27', saudara: ['4/27'] });
  });

  it('saudara lk + saudari kandung: 9, 3, 3, 2, 1 dari 18 [R08-3]', () => {
    expect(denganSaudara(jadd({ kelamin: 'P', pasangan: true }), 'SAUDARA_KANDUNG', 'SAUDARI_KANDUNG'))
      .toMatchObject({ pasangan: '1/2', ibu: '1/6', kakek: '1/6', saudara: ['1/9', '1/18'] });
  });

  it('kakek + saudari saja [R08-2]', () => {
    expect(denganSaudara(jadd({ ibu: 'wafat' }), 'SAUDARI_KANDUNG')).toMatchObject({ kakek: '2/3', saudara: ['1/3'] });
  });

  it('kakek + istri + saudara lk [R08-3]', () => {
    expect(denganSaudara(jadd({ ibu: 'wafat', pasangan: true }), 'SAUDARA_KANDUNG'))
      .toMatchObject({ pasangan: '1/4', kakek: '3/8', saudara: ['3/8'] });
  });

  it('kakek + saudara seibu: terhijab, tetapi dua orang mengurangi ibu [R06-5, R06-6]', () => {
    expect(denganSaudara(jadd(), 'SAUDARA_SEIBU', 'SAUDARI_SEIBU'))
      .toMatchObject({ ibu: '1/6', kakek: '5/6', saudara: [undefined, undefined] });
  });

  it('kakek + saudara sebapak [R08-2]', () => {
    expect(denganSaudara(jadd(), 'SAUDARA_SEBAPAK')).toMatchObject({ ibu: '1/3', kakek: '1/3', saudara: ['1/3'] });
  });
});
