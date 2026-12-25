// Sesudah ayah atau ibu seorang almarhum dijawab, anak lain dari pasangan itu ditanyakan juga, bukan ditebak seibu atau sebapak. [KB 00 konvensi 4]
import { describe, expect, it } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { hapusBaris } from '../../isianBagian';
import { kasusBaru, type Kasus } from '../../kasus';
import { hapusOrang, jawabAnakSiapa, jawabPilihan, aturTetap, rapikanOrang } from '../perubahan';
import { bagian, cari, lengkapi, semua, susun } from './keluargaUji';

const PW = 'PEWARIS';
/** Pasangan wafat menurut `wafat`; anak lk ke-1 wafat sesudah pewaris; anak lk ke-2 dan anak pr hidup. */
function keluarga(jenisPewaris: 'L' | 'P', wafat: 'sebelum' | 'sesudah') {
  const pasangan = jenisPewaris === 'P' ? 'SUAMI' : 'ISTRI';
  const { kasus, id } = susun(kasusBaru(jenisPewaris), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, pasangan, wafat],
    [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK'], [PW, 'ANAK_PR']);
  const [, , idPasangan, anak1, anak2, anakPr] = id as [IdOrang, IdOrang, IdOrang, IdOrang, IdOrang, IdOrang];
  return { kasus, idPasangan, anak1, anak2, anakPr };
}
/** Dijawab satu per satu seperti di layar, sampai tersisa pertanyaan anak bersama. */
function jawabOrangTua(kasus: Kasus, siapa: 'ayah' | 'ibu', anak: IdOrang, idPasangan: IdOrang): Kasus {
  return jawabPilihan(kasus, cari(kasus, `${siapa}:${anak}`)!, idPasangan);
}
const tanyaBersama = (kasus: Kasus, idOrangTua: IdOrang) => semua(kasus).find(p => p.bentuk === 'anakSiapa' && p.milik === idOrangTua);
const jawabSemua = (kasus: Kasus, idOrangTua: IdOrang, ya: boolean) => {
  const p = tanyaBersama(kasus, idOrangTua)!;
  return p.calon!.reduce((hasil, id) => jawabAnakSiapa(hasil, p, id, ya), kasus);
};

describe.each<[string, 'L' | 'P', 'ayah' | 'ibu']>([['ayah', 'P', 'ayah'], ['ibu', 'L', 'ibu']])('saudara almarhum kedua (%s)', (_, jenis, siapa) => {
  it('ditanyakan dan wajib dijawab; "ya" memberi 2/3 dan 1/3 dari harta anak ke-1', () => {
    const awal = keluarga(jenis, 'sebelum');
    const lengkap = lengkapi(awal.kasus);
    const kasus = jawabOrangTua(lengkap, siapa, awal.anak1, awal.idPasangan);
    const tanya = tanyaBersama(kasus, awal.idPasangan)!;
    expect(tanya.calon).toEqual([awal.anak2, awal.anakPr]);
    expect(tanya.kurang).not.toBeNull();
    const sesudah = lengkapi(jawabSemua(kasus, awal.idPasangan, true));
    const slot = siapa === 'ayah' ? 'idAyah' : 'idIbu';
    expect([awal.anak2, awal.anakPr].map(id => sesudah.graf.orang[id]![slot])).toEqual([awal.idPasangan, awal.idPasangan]);
    // Harta anak ke-1 (2/5) dibagi 2:1 kepada saudara seayah-ibu: 2/5 + 2/5×2/3 = 2/3.
    expect(bagian(sesudah)).toEqual({ [awal.anak2]: '2/3', [awal.anakPr]: '1/3' });
    expect(rapikanOrang(kasus, sesudah).lenyap).toEqual([]);
  });

  // Ayahnya "bukan" = seibu (1/2, 1/2 dari 2/5); ibunya "bukan" = tetap sebapak, ashabah 2:1.
  it('"bukan" dipertahankan dan tidak ditanyakan lagi', () => {
    const awal = keluarga(jenis, 'sebelum');
    const kasus = jawabSemua(jawabOrangTua(lengkapi(awal.kasus), siapa, awal.anak1, awal.idPasangan), awal.idPasangan, false);
    expect(tanyaBersama(kasus, awal.idPasangan)!.kurang).toBeNull();
    expect(bagian(lengkapi(kasus))).toEqual(siapa === 'ayah' ? { [awal.anak2]: '3/5', [awal.anakPr]: '2/5' } : { [awal.anak2]: '2/3', [awal.anakPr]: '1/3' });
  });
});

it('pasangan dihapus lalu ayah diisi lagi: saudaranya ditanyakan lagi', () => {
  const awal = keluarga('P', 'sesudah');
  const dipilih = jawabOrangTua(awal.kasus, 'ayah', awal.anak1, awal.idPasangan);
  const lengkap = lengkapi(jawabSemua(dipilih, awal.idPasangan, true));
  const tanpa = rapikanOrang(lengkap, hapusOrang(lengkap, cari(lengkap, `pasangan:${PW}`)!, awal.idPasangan)).kasus;
  const diisi = aturTetap(tanpa, cari(tanpa, `orangTua:${awal.anak1}`)!, 'AYAH', 'hidup');
  const ayah = diisi.graf.orang[awal.anak1]!.idAyah!;
  expect(tanyaBersama(diisi, ayah)!.calon).toEqual([awal.anak2, awal.anakPr]);
  expect(tanyaBersama(diisi, ayah)!.kurang).not.toBeNull();
});

it('tanpa saudara yang ayahnya belum tercatat, tidak ada pertanyaan tambahan', () => {
  const awal = susun(kasusBaru('P'), [PW, 'SUAMI', 'sebelum'], [PW, 'ANAK_LK', 'sesudah']);
  const kasus = jawabOrangTua(lengkapi(awal.kasus), 'ayah', awal.id[1]!, awal.id[0]!);
  expect(semua(kasus).filter(p => p.bentuk === 'anakSiapa')).toEqual([]);
});

// Menghapus pasangan tidak boleh memutus cabang paman demi almarhum yang lain.
it('istri hidup + sepupu, cucu paman wafat sesudahnya: hapus istri, sepupu tetap mewarisi', () => {
  // Pamannya tak pernah dicatat sendiri: ia penghubung yang dibuat demi sepupu.
  const awal = susun(kasusBaru('L'), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, 'ISTRI'], [PW, 'SEPUPU_KANDUNG']);
  const [, , istri, sepupu] = awal.id as [IdOrang, IdOrang, IdOrang, IdOrang];
  const cucu = susun(awal.kasus, [sepupu, 'ANAK_LK', 'sesudah']);
  // Tanpa `lengkapi`: ia mengisi paman sebagai kakek si cucu, sehingga bukan penghubung lagi.
  const idPaman = cucu.kasus.graf.orang[sepupu]!.idAyah!;
  expect(cucu.kasus.graf.orang[idPaman]!.penghubung).toBe(true);
  const sesudah = hapusBaris(cucu.kasus, istri);
  expect(sesudah.graf.orang[sepupu]!.idAyah).toBe(idPaman);
  expect(bagian(lengkapi(sesudah))).toEqual({ [sepupu]: '1/1' });
});
