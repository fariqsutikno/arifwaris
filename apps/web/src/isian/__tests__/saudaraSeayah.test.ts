// Sesudah ayah atau ibu seorang almarhum dijawab, anak lain dari pasangan itu ditanyakan juga, bukan ditebak seibu atau sebapak. [KB 00 konvensi 4]
import { describe, expect, it } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { hapusOrangDariKasus } from '../hapus';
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
  const sesudah = hapusOrangDariKasus(cucu.kasus, istri);
  expect(sesudah.graf.orang[sepupu]!.idAyah).toBe(idPaman);
  expect(bagian(lengkapi(sesudah))).toEqual({ [sepupu]: '1/1' });
});

const jawabBerurut = (kasus: Kasus, idOrangTua: IdOrang, ...ya: boolean[]) => {
  const p = tanyaBersama(kasus, idOrangTua)!;
  return p.calon!.reduce((hasil, id, i) => jawabAnakSiapa(hasil, p, id, ya[i]!), kasus);
};

describe('jawaban campuran', () => {
  // [bab 06] saudara kandung menghijab sebapak; seibu 1/6 di samping sebapak.
  it.each<[string, 'L' | 'P', 'ayah' | 'ibu', boolean[], string, string]>([
    ['ibu: sama, lain', 'L', 'ibu', [true, false], '4/5', '1/5'], ['ibu: lain, sama', 'L', 'ibu', [false, true], '3/5', '2/5'],
    ['ayah: sama, lain', 'P', 'ayah', [true, false], '11/15', '4/15'], ['ayah: lain, sama', 'P', 'ayah', [false, true], '1/2', '1/2'],
  ])('%s', (_, jenis, siapa, ya, anak2, anakPr) => {
    const awal = keluarga(jenis, 'sebelum');
    const kasus = jawabBerurut(jawabOrangTua(lengkapi(awal.kasus), siapa, awal.anak1, awal.idPasangan), awal.idPasangan, ...ya);
    expect(bagian(lengkapi(kasus))).toEqual({ [awal.anak2]: anak2, [awal.anakPr]: anakPr });
  });
});

describe.each<['L' | 'P', 'ayah' | 'ibu']>([['L', 'ibu'], ['P', 'ayah']])('%s: %s diganti', (jenis, siapa) => {
  const pasangan = jenis === 'L' ? 'ISTRI' : 'SUAMI';
  const slot = siapa === 'ibu' ? 'idIbu' : 'idAyah';
  function susunan() {
    const { kasus, id } = susun(kasusBaru(jenis), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, pasangan, 'sebelum'],
      [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK'], [PW, 'ANAK_PR']);
    const [, , pertama, anak1, anak2, anakPr] = id as IdOrang[] as [IdOrang, IdOrang, IdOrang, IdOrang, IdOrang, IdOrang];
    // Suami kedua ditambahkan langsung ke graf: daftar isian tidak menerima dua suami sekaligus.
    const kedua = 'KEDUA';
    kasus.graf.orang[kedua] = { id: kedua, jenisKelamin: jenis === 'L' ? 'P' : 'L', statusHidup: 'wafat', agama: 'islam' };
    kasus.graf.pernikahan.push(jenis === 'L' ? { idSuami: PW, idIstri: kedua, status: 'utuh' } : { idSuami: kedua, idIstri: PW, status: 'utuh' });
    const dijawab = jawabBerurut(jawabOrangTua(lengkapi(kasus), siapa, anak1, pertama), pertama, true, false);
    return { dijawab, pertama, kedua, anak1, anak2, anakPr };
  }

  it('saudaranya dilepas dan ditanyakan ulang', () => {
    const awal = susunan();
    const diganti = jawabOrangTua(awal.dijawab, siapa, awal.anak1, awal.kedua);
    expect(diganti.graf.orang[awal.anak2]![slot]).toBeUndefined();
    expect(Object.keys(diganti.jawaban!).filter(k => k.startsWith(`anakSiapa:${awal.pertama}:`))).toEqual([]);
    expect(tanyaBersama(diganti, awal.kedua)!.calon).toEqual([awal.anak2, awal.anakPr]);
    expect(tanyaBersama(diganti, awal.kedua)!.kurang).not.toBeNull();
  });

  it('"orang lain" juga melepasnya', () => {
    const awal = susunan();
    const diganti = jawabOrangTua(awal.dijawab, siapa, awal.anak1, 'lain');
    expect(diganti.graf.orang[awal.anak2]![slot]).toBeUndefined();
  });

  it('tautan yang bukan dari jawaban itu tidak disentuh', () => {
    const awal = susunan();
    const orang = { ...awal.dijawab.graf.orang, [awal.anakPr]: { ...awal.dijawab.graf.orang[awal.anakPr]!, [slot]: awal.pertama } };
    const { [`anakSiapa:${awal.pertama}:${awal.anakPr}`]: _, ...jawaban } = awal.dijawab.jawaban!;
    const diganti = jawabOrangTua({ ...awal.dijawab, jawaban, graf: { ...awal.dijawab.graf, orang } }, siapa, awal.anak1, awal.kedua);
    expect(diganti.graf.orang[awal.anakPr]![slot]).toBe(awal.pertama);
    expect(tanyaBersama(diganti, awal.kedua)!.calon).toEqual([awal.anak2]);
  });
});

/** Pewaris perempuan, suami wafat lebih dulu; dua anak lk wafat sesudahnya, satu anak pr hidup. */
function duaAlmarhum() {
  const { kasus, id } = susun(kasusBaru('P'), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, 'SUAMI', 'sebelum'],
    [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_PR']);
  const [, , suami, anak1, anak2] = id as IdOrang[] as [IdOrang, IdOrang, IdOrang, IdOrang, IdOrang, IdOrang];
  // Tanpa `lengkapi`: ia menjawab ayah anak ke-2 "orang lain", sehingga anak ke-2 bukan calon lagi.
  return { kasus: jawabOrangTua(kasus, 'ayah', anak1, suami), suami, anak1, anak2 };
}

it('dua almarhum bersaudara: pertanyaannya sekali saja, di kartu pertama', () => {
  const awal = duaAlmarhum();
  const kasus = jawabSemua(awal.kasus, awal.suami, true);
  const id = semua(kasus).filter(p => p.milik === awal.suami && p.bentuk === 'anakSiapa').map(p => p.id);
  expect(id).toEqual([`anakSiapa:${awal.suami}:${PW}`]);
});

it('ayah dipilih di kartunya sendiri memperbarui jawaban "lain" di kartu saudaranya', () => {
  const awal = duaAlmarhum();
  const lain = jawabSemua(awal.kasus, awal.suami, false);
  expect(lain.jawaban![`anakSiapa:${awal.suami}:${awal.anak2}`]).toBe('tidak');
  const kasus = jawabOrangTua(lain, 'ayah', awal.anak2, awal.suami);
  expect(kasus.jawaban![`anakSiapa:${awal.suami}:${awal.anak2}`]).toBe('ya');
});

it.each([[false, undefined], [true, 'O3']])('almarhum kedua yang tertaut lewat jawaban ikut dilepas (memilih sendiri: %s)', (sendiri, ayah) => {
  const awal = duaAlmarhum();
  let kasus = jawabSemua(awal.kasus, awal.suami, true);
  if (sendiri) kasus = { ...kasus, jawaban: { ...kasus.jawaban, [`ayah:${awal.anak2}`]: awal.suami } };
  const diganti = jawabOrangTua(kasus, 'ayah', awal.anak1, 'lain');
  expect(diganti.graf.orang[awal.anak2]!.idAyah).toBe(ayah);
});

describe('kalimatnya menyebut almarhum, bukan orang tuanya', () => {
  it.each<['L' | 'P', 'ayah' | 'ibu', string]>([['P', 'ayah', 'ayahnya'], ['L', 'ibu', 'ibunya']])('%s %s', (jenis, siapa, kata) => {
    const awal = keluarga(jenis, 'sebelum');
    const tanya = tanyaBersama(jawabOrangTua(lengkapi(awal.kasus), siapa, awal.anak1, awal.idPasangan), awal.idPasangan)!;
    expect(tanya.teks).toMatch(new RegExp(`^Siapa saja yang ${kata} sama dengan Anak laki-laki`));
    expect(tanya.kurang).toContain(`${kata[0]!.toUpperCase()}${kata.slice(1)} sama`);
    expect(tanya.pilihanAnak!.ya).toBe(`${kata[0]!.toUpperCase()}${kata.slice(1)} sama`);
  });
});

it('mengoreksi ayah almarhum kedua tidak menyentuh jawaban "anak siapa" di kartu pertama', () => {
  const awal = susun(kasusBaru('P'), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, 'SUAMI', 'sebelum'],
    [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK'], [PW, 'ANAK_PR']);
  const [, , suami, anak1, anak2, anak3, anakPr] = awal.id as [IdOrang, IdOrang, IdOrang, IdOrang, IdOrang, IdOrang, IdOrang];
  const diKartuSatu = jawabBerurut(jawabOrangTua(awal.kasus, 'ayah', anak1, suami), suami, false, true, false);
  const salah = jawabOrangTua(diKartuSatu, 'ayah', anak2, suami);
  const koreksi = jawabOrangTua(salah, 'ayah', anak2, 'lain');
  expect(koreksi.graf.orang[anak3]!.idAyah).toBe(suami);
  expect([anak2, anak3, anakPr].map(id => koreksi.jawaban![`anakSiapa:${suami}:${id}`])).toEqual(['tidak', 'ya', 'tidak']);
});

it('"ayahnya sama" di kartu saudaranya memperbarui pilihan "orang lain" di kartu orang itu', () => {
  const awal = duaAlmarhum();
  const lain = jawabOrangTua(awal.kasus, 'ayah', awal.anak2, 'lain');
  const p = tanyaBersama(lain, awal.suami)!;
  const sama = jawabAnakSiapa(lain, p, awal.anak2, true);
  expect(sama.jawaban![`ayah:${awal.anak2}`]).toBe(awal.suami);
  const lagi = jawabAnakSiapa(sama, p, awal.anak2, false);
  expect(lagi.jawaban![`ayah:${awal.anak2}`]).toBe('lain');
  expect(lagi.graf.orang[awal.anak2]!.idAyah).toBeUndefined();
});
