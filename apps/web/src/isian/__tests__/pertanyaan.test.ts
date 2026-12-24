// Daftar pertanyaan isian: satu uji per temuan audit 2026-12-23, lalu waktu wafat dan siapa yang ditanya.
import { describe, expect, test } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { ubahOrang } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { daftarAlmarhum } from '../../keadaanDasar';
import { daftarKartu, dicentang, kurangOrang, nilaiPilihan, petunjukOrang } from '../pertanyaan';
import { saatWafat } from '../siapaDitanya';
import { alasanWaktu, gabungKejadian, kelompokBersama, pisahkanKejadian, waktuTerpilih } from '../waktuWafat';
import { bagian, cari, diKartu, isi, jawab, jawabSatu, lengkapi, semua, susun } from './keluargaUji';

const takBisaDitekan = (kasus: Kasus) => semua(kasus).filter(p => p.kurang !== null && !p.kunci.length && !p.pilihan?.length && !p.calon?.length);

// ─── Temuan audit ─────────────────────────────────────────────────────────────

test('A1, A9: tiap pertanyaan yang ditagih punya sesuatu yang bisa ditekan', () => {
  const paman = susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'], ['PEWARIS', 'KAKEK', 'sebelum']);
  const jauh = jawab(paman.kasus, ['pasangan:PEWARIS', 'tidak'], ['anak:PEWARIS', 'tidak']);
  const denganPaman = isi(jauh, 'PEWARIS', 'PAMAN_KANDUNG', 'sebelum').kasus;
  for (const kasus of [kasusBaru('L'), jauh, denganPaman]) {
    expect(semua(kasus).some(p => p.kurang !== null)).toBe(true);
    expect(takBisaDitekan(kasus)).toEqual([]);
  }
  expect(takBisaDitekan(lengkapi(denganPaman))).toEqual([]);
});

test('A2: ibu yang wafat sesudah almarhum tetap ditanya hamil saat almarhum wafat', () => {
  const { kasus, id: [, ibu] } = susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sesudah']);
  const hamil = cari(lengkapi(kasus), `hamil:PEWARIS:${ibu}`);
  expect(hamil?.milik).toBe('PEWARIS');
  expect(hamil?.pilihan?.map(([nilai]) => nilai)).toEqual(['ya', 'tidak']);
});

describe('A4, A5, C9: urutan wafat', () => {
  const tiga = () => susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }],
    ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Dedi' }]);
  const urutan = (kasus: Kasus) => semua(kasus).filter(p => p.id.startsWith('urutan:'));

  test('satu pertanyaan per pasangan berurutan, dengan empat pilihan', () => {
    const { kasus, id: [ali, badu, dedi] } = tiga();
    expect(urutan(kasus).map(p => p.id)).toEqual([`urutan:${[ali, badu].sort().join(':')}`, `urutan:${[badu, dedi].sort().join(':')}`]);
    expect(urutan(kasus)[0]!.pilihan).toEqual([[ali, 'Ali'], [badu, 'Badu'], ['serentak', 'Bersamaan'], ['tidakDiketahui', 'Tidak ada yang tahu']]);
  });
  test('wafat bersamaan atau tidak diketahui sudah terjawab', () => {
    const { kasus, id: [ali, badu] } = tiga();
    const p = urutan(gabungKejadian(kasus, ali!, badu!, 'serentak'))[0]!;
    expect([p.kurang, p.ringkas]).toEqual([null, 'Ali dan Badu wafat bersamaan']);
    const lupa = urutan(gabungKejadian(kasus, ali!, badu!, 'tidakDiketahui'))[0]!;
    expect([lupa.kurang, lupa.ringkas]).toEqual([null, 'Urutan Ali dan Badu tidak diketahui']);
  });
});

test('A6: semua kerabat wafat atau tidak ada, tidak ada yang tersisa', () => {
  const kasus = lengkapi(kasusBaru('L'));
  expect(semua(kasus).filter(p => p.kurang !== null)).toEqual([]);
  expect(semua(kasus).flatMap(p => p.orang).every(id => kasus.graf.orang[id]!.statusHidup === 'wafat')).toBe(true);
});

test('A7: almarhum tidak pernah jadi baris di kartu ayahnya', () => {
  const { kasus, id: [ayah] } = susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sesudah']);
  const lengkap = lengkapi(kasus);
  expect(cari(lengkap, `anak:${ayah}`)?.teks).toMatch(/punya anak lain\?$/);
  expect(semua(lengkap).flatMap(p => p.orang)).not.toContain('PEWARIS');
});

test('B2: ibu dikenali sebagai calon istri ayah, ditanya dulu sebelum istri lain', () => {
  const { kasus, id: [ayah, ibu] } = susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sesudah'], ['PEWARIS', 'IBU']);
  expect(diKartu(kasus, ayah!)).toContain(`nikah:${ayah}:${ibu}`);
  expect(diKartu(kasus, ayah!)).not.toContain(`pasangan:${ayah}`);
  const dijawab = jawab(kasus, [`nikah:${ayah}:${ibu}`, 'ya']);
  expect(diKartu(dijawab, ayah!)).toContain(`pasangan:${ayah}`);
});

test('B3: anak yang wafat belakangan ditanya ibunya dari istri yang tercatat', () => {
  const { kasus, id: [istri1, istri2, anak] } = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ANAK_LK', 'sesudah']);
  const ibu = cari(kasus, `ibu:${anak}`)!;
  expect(ibu.pilihan?.map(([nilai]) => nilai)).toEqual([istri1, istri2, 'lain']);
  expect(ibu.pilihan?.at(-1)?.[1]).toBe('Orang lain');
});

test('B4: ibu yang wafat belakangan ditanya orang tuanya', () => {
  const { kasus, id: [, ibu] } = susun(kasusBaru('L'), ['PEWARIS', 'AYAH'], ['PEWARIS', 'IBU', 'sesudah']);
  expect(diKartu(kasus, ibu!)).toContain(`orangTua:${ibu}`);
});

test('B4b: suami yang wafat belakangan ditanya anaknya', () => {
  const { kasus, id: [suami] } = susun(kasusBaru('P'), ['PEWARIS', 'SUAMI', 'sesudah']);
  expect(diKartu(kasus, suami!)).toContain(`anak:${suami}`);
});

test('C1: tanpa anak, tidak ada pertanyaan "anak siapa"', () => {
  const { kasus, id: [istri] } = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI', 'sesudah']);
  expect(diKartu(kasus, istri!)).toContain(`anak:${istri}`);
  expect(diKartu(kasus, istri!)).not.toContain(`anakSiapa:${istri}`);
});

test('C2: anak istri pertama tidak ditawarkan ke istri kedua', () => {
  const dua = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI', 'sesudah'], ['PEWARIS', 'ISTRI', 'sesudah'], ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'ANAK_PR']);
  const [istri1, istri2, anak1, anak2] = dua.id;
  const kasus = { ...dua.kasus, graf: ubahOrang(dua.kasus.graf, anak1!, { idIbu: istri1! }) };
  expect(cari(kasus, `anakSiapa:${istri2}`)?.calon).toEqual([anak2]);
  expect(cari(kasus, `anakSiapa:${istri1}`)?.calon).toEqual([anak1, anak2]);
});

test('C3: "belum tahu" satu anak tidak memunculkan kakek, nenek, atau saudara', () => {
  const dasar = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'ANAK_PR', 'belumTahu'], ['PEWARIS', 'AYAH'], ['PEWARIS', 'IBU']);
  const kasus = jawab(dasar.kasus, ['pasangan:PEWARIS', 'tidak'], [`hilang:${dasar.id[1]}`, 'tidak']);
  expect(semua(kasus).filter(p => p.id.startsWith('orangTua:')).map(p => p.kurang)).toEqual([null]);
  expect(diKartu(kasus, 'PEWARIS').filter(id => /^(kakekNenek|saudara|jauh):/.test(id))).toEqual([]);
});

test('C4: pertanyaan susulan menyebut sebabnya dan menempel tepat di bawahnya', () => {
  const { kasus, id: [umar] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sebelum', { nama: 'Umar' }]);
  const kartu = diKartu(kasus, 'PEWARIS');
  expect(kartu[kartu.indexOf('anak:PEWARIS') + 1]).toBe(`anak:${umar}`);
  expect(cari(kasus, `anak:${umar}`)?.tambahan).toEqual({ tingkat: 1, sebab: 'Karena Umar wafat lebih dulu' });
});

test('C5: kakak yang wafat tanpa waktu ditagih dengan namanya dan tetap tampil', () => {
  const dasar = jawab(kasusBaru('L'), ['pasangan:PEWARIS', 'tidak'], ['anak:PEWARIS', 'tidak'], ['saudara:PEWARIS', 'ya']);
  const { kasus, id: [hasan] } = susun(dasar, ['PEWARIS', 'SAUDARA_KANDUNG', 'wafat', { nama: 'Hasan' }]);
  const saudara = cari(kasus, 'saudara:PEWARIS')!;
  expect(saudara.kurang).toBe('Waktu wafat Hasan belum dipilih.');
  expect(saudara.rincian?.map(satu => satu.judul)).toEqual(['Hasan']);
  expect(saudara.orang).toEqual([hasan]);
});

test('C6: urutan yang sudah dijawab tetap di daftar beserta pilihan dan jawabannya', () => {
  const { kasus, id: [ali, badu] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }]);
  const idTanya = `urutan:${[ali, badu].sort().join(':')}`;
  expect(cari(kasus, idTanya)?.kurang).not.toBeNull();
  const dijawab = jawab(kasus, [idTanya, ali!]);
  const p = cari(dijawab, idTanya)!;
  expect([p.kurang, p.ringkas, p.pilihan?.length, nilaiPilihan(dijawab, p)]).toEqual([null, 'Ali lebih dulu', 4, ali]);
  // Jawaban yang bertentangan dengan urutan tercatat bukan jawaban.
  expect(cari(jawab(kasus, [idTanya, badu!]), idTanya)?.kurang).not.toBeNull();
});

test('C7: istri almarhum tidak ditanya hamil di kartu ayah almarhum', () => {
  const { kasus, id: [istri1, istri2, ayah] } = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ISTRI'], ['PEWARIS', 'AYAH', 'sesudah'],
    // Ayah butuh kerabat hidup supaya bagian akhir kartunya (kehamilan, penyebab wafat) berjalan.
    ['PEWARIS', 'SAUDARI_KANDUNG']);
  const lengkap = lengkapi(kasus);
  expect(diKartu(lengkap, 'PEWARIS')).toEqual(expect.arrayContaining([`hamil:PEWARIS:${istri1}`, `hamil:PEWARIS:${istri2}`]));
  expect(diKartu(lengkap, ayah!).some(id => id.startsWith('sebab:'))).toBe(true);
  expect(diKartu(lengkap, ayah!)).not.toContain(`hamil:${ayah}:${istri1}`);
  expect(diKartu(lengkap, ayah!)).not.toContain(`hamil:${ayah}:${istri2}`);
});

test('C8: dua istri, lima anak, dua wafat sesudahnya = tiga kartu', () => {
  const { kasus } = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ANAK_LK', 'sesudah'], ['PEWARIS', 'ANAK_LK', 'sesudah'],
    ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'ANAK_PR'], ['PEWARIS', 'ANAK_PR']);
  expect(daftarKartu(lengkapi(kasus))).toHaveLength(3);
});

test('jawaban tidak hilang: saudara tetap ada saat ayah diganti wafat sesudah almarhum', () => {
  const dasar = jawab(kasusBaru('L'), ['pasangan:PEWARIS', 'tidak'], ['anak:PEWARIS', 'tidak'], ['saudara:PEWARIS', 'ya']);
  const { kasus, id: [ayah, , saudara] } = susun(dasar, ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU'], ['PEWARIS', 'SAUDARA_KANDUNG']);
  expect(cari(kasus, 'saudara:PEWARIS')?.orang).toEqual([saudara]);
  const sesudah: Kasus = { ...kasus, graf: ubahOrang(kasus.graf, ayah!, { statusHidup: 'hidup' }), urutanWafat: [ayah!] };
  expect(cari(sesudah, 'saudara:PEWARIS')?.orang).toEqual([saudara]);
  // Jawaban "Tidak" juga tidak hilang hanya karena ada pertanyaan di atasnya yang belum dijawab.
  const tidakAda = jawab(susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU']).kasus, ['anak:PEWARIS', 'tidak']);
  expect(cari(tidakAda, 'saudara:PEWARIS')).toBeUndefined();
  expect(cari(jawab(tidakAda, ['saudara:PEWARIS', 'tidak']), 'saudara:PEWARIS')?.ringkas).toBe('Tidak ada');
});

test('nenek dan orang tua: alasan ditanyakannya ditulis', () => {
  const { kasus } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'], ['PEWARIS', 'NENEK_DARI_IBU', 'sebelum']);
  const p = cari(jawab(kasus, ['pasangan:PEWARIS', 'tidak']), 'kakekNenek:PEWARIS')!;
  expect(p.keterangan).toBe('Ditanya karena ayah dan ibu almarhum sudah wafat. Kakek dan nenek bisa mewarisi walaupun ada anak.');
  expect(cari(kasus, 'orangTua:PEWARIS')?.keterangan).toBe('Ayah dan ibu bisa mewarisi walaupun ada anak.');
});

// ─── Wafat bersamaan ──────────────────────────────────────────────────────────

describe('waktu wafat', () => {
  const duaAnak = () => susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }]);

  test('gabung lalu pisahkan: satu kejadian, lalu dua dengan urutan yang dipilih', () => {
    const { kasus, id: [ali, badu] } = duaAnak();
    const gabung = gabungKejadian(kasus, ali!, badu!, 'serentak');
    expect(gabung.urutanWafat).toEqual([{ anggota: [ali, badu], keadaan: 'serentak' }]);
    expect(pisahkanKejadian(gabung, badu!, ali!).urutanWafat).toEqual([badu, ali]);
    expect(pisahkanKejadian(kasus, badu!, ali!).urutanWafat).toEqual([badu, ali]);
    expect(pisahkanKejadian(kasus, ali!, badu!).urutanWafat).toEqual([ali, badu]);
  });
  test('bersamaan dengan almarhum pertama masuk kelompoknya, dan bisa dikeluarkan lagi', () => {
    const { kasus, id: [ali, badu] } = duaAnak();
    const gabung = gabungKejadian(kasus, 'PEWARIS', ali!, 'serentak');
    expect(gabung.gharqa?.anggota).toEqual(['PEWARIS', ali]);
    expect(gabung.graf.orang[ali!]!.statusHidup).toBe('wafat');
    expect(gabung.urutanWafat).toEqual([badu]);
    expect(waktuTerpilih(gabung, ali!, 'PEWARIS')).toBe('serentak');
    const pisah = pisahkanKejadian(gabung, 'PEWARIS', ali!);
    expect([pisah.gharqa, pisah.urutanWafat, pisah.graf.orang[ali!]!.statusHidup]).toEqual([undefined, [ali, badu], 'hidup']);
  });
  test('bersamaan dengan almarhum berikutnya dibaca di kartunya', () => {
    const { kasus, id: [istri] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah']);
    const anak = istri!;
    const cucu = isi(kasus, anak, 'ANAK_LK', 'wafat');
    const dicatat = jawab(cucu.kasus, [`tempat:${cucu.id}`, `anak:${anak}`]);
    expect(waktuTerpilih(dicatat, cucu.id, anak)).toBeNull();
    const gabung = gabungKejadian(dicatat, anak, cucu.id, 'serentak');
    expect(waktuTerpilih(gabung, cucu.id, anak)).toBe('serentak');
    expect(waktuTerpilih(gabung, anak, 'PEWARIS')).toBe('sesudah');
    expect(cari(gabung, `anak:${anak}`)?.rincian?.map(satu => satu.jenis)).toEqual(['bersamaan']);
  });
  test('satu-satunya larangan: kelompok almarhum pertama berkeadaan sama', () => {
    const { kasus, id: [ali, badu] } = duaAnak();
    const gabung = gabungKejadian(kasus, 'PEWARIS', ali!, 'serentak');
    expect(alasanWaktu(gabung, badu!, 'PEWARIS', 'tidakDiketahui')).toBe('Harus sama dengan Ali, yang diisi "Bersamaan".');
    expect(alasanWaktu(gabung, badu!, 'PEWARIS', 'serentak')).toBeNull();
    expect(alasanWaktu(gabung, badu!, 'PEWARIS', 'sesudah')).toBeNull();
    expect(alasanWaktu(gabung, ali!, 'PEWARIS', 'tidakDiketahui')).toBeNull();
    expect(alasanWaktu(kasus, ali!, 'PEWARIS', 'tidakDiketahui')).toBeNull();
    expect(petunjukOrang(gabungKejadian(kasus, 'PEWARIS', ali!, 'tidakDiketahui'), 'waktu', badu, 'PEWARIS')).toContain('"Tidak ada yang tahu"');
    expect(petunjukOrang(gabung, 'waktu', badu, 'PEWARIS')).toBe('Pilih salah satu.');
  });
});

describe('siapa yang ditanya', () => {
  test('saat almarhum wafat: sekelompoknya sudah wafat, penyebab wafat hanya miliknya [R13-10][R02-8]', () => {
    const { kasus, id: [ali, badu, cici] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah'], ['PEWARIS', 'ANAK_LK', 'sesudah'], ['PEWARIS', 'ANAK_PR']);
    const gabung = gabungKejadian({ ...kasus, penyebabWafat: { PEWARIS: [cici!], [ali!]: [cici!] } }, ali!, badu!, 'serentak');
    const saat = saatWafat(gabung, ali!);
    expect(saat.graf.idPewaris).toBe(ali);
    expect([ali, badu, cici].map(id => saat.graf.orang[id!]!.statusHidup)).toEqual(['wafat', 'wafat', 'hidup']);
    expect([saat.penyebabWafat, saat.urutanWafat]).toEqual([{ [ali!]: [cici] }, []]);
  });
  test('centang agama dan penyebab wafat dibaca dari kasus', () => {
    const { kasus, id: [anak] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'hidup', { ubah: { agama: 'nonIslam' } }]);
    const lengkap = lengkapi(kasus);
    const agama = cari(lengkap, 'agama:PEWARIS')!;
    expect(dicentang(lengkap, agama)).toEqual([anak]);
    const tidakSemua = jawab(lengkap, ['agama:PEWARIS', 'tidak']);
    expect(cari(tidakSemua, 'agama:PEWARIS')?.ringkas).toBe('Bukan Islam: Anak laki-laki');
    const terbunuh = jawab({ ...lengkap, penyebabWafat: { PEWARIS: [anak!] } }, ['sebab:PEWARIS', 'ada']);
    expect(dicentang(terbunuh, cari(terbunuh, 'sebab:PEWARIS')!)).toEqual([anak]);
    expect(cari(terbunuh, 'sebab:PEWARIS')?.kurang).toBeNull();
  });
});

// ─── Tinjauan tugas 7: yang ditanya, lalu angka engine sesudah dijawab ────────

const sendirian = (kasus: Kasus) => jawab(kasus, ['pasangan:PEWARIS', 'tidak'], ['anak:PEWARIS', 'tidak']);

describe('tinjauan tugas 7', () => {
  test('1: saudara yang hanya mengurangi ibu tetap ditanya, dengan alasannya [R06-1]', () => {
    const { kasus, id: [ayah, ibu] } = susun(sendirian(kasusBaru('L')), ['PEWARIS', 'AYAH'], ['PEWARIS', 'IBU']);
    const p = cari(kasus, 'saudara:PEWARIS')!;
    expect(p.kunci).toContain('SAUDARA_KANDUNG');
    expect(p.keterangan).toBe('Kakak atau adik, termasuk yang sudah wafat. Saudara bisa mengurangi bagian ibu, walau tidak mewarisi.');
    const dua = susun(kasus, ['PEWARIS', 'SAUDARA_KANDUNG'], ['PEWARIS', 'SAUDARA_KANDUNG']).kasus;
    expect(bagian(dua)).toEqual({ [ayah!]: '5/6', [ibu!]: '1/6' });
    expect(cari(dua, 'saudara:PEWARIS')?.tidakDapat).toEqual({});
  });

  test('2: bila satu jenis saudara perlu, laki-laki dan perempuan ditawarkan [R08-3]', () => {
    const dasar = susun(jawab(kasusBaru('P'), ['anak:PEWARIS', 'tidak']), ['PEWARIS', 'SUAMI'], ['PEWARIS', 'IBU'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'KAKEK']);
    const [suami, ibu, , kakek] = dasar.id;
    expect(cari(dasar.kasus, 'saudara:PEWARIS')?.kunci).toEqual(expect.arrayContaining(['SAUDARA_KANDUNG', 'SAUDARI_KANDUNG', 'SAUDARA_SEBAPAK', 'SAUDARI_SEBAPAK']));
    const { kasus, id: [lk, pr] } = susun(dasar.kasus, ['PEWARIS', 'SAUDARA_KANDUNG'], ['PEWARIS', 'SAUDARI_KANDUNG']);
    expect(bagian(kasus)).toEqual({ [suami!]: '1/2', [ibu!]: '1/6', [kakek!]: '1/6', [lk!]: '1/9', [pr!]: '1/18' });
  });

  test('3: anak dari yang wafat lebih dulu tetap ditanya walau orangnya tercatat di kartu lain', () => {
    const { kasus, id: [putra, ayah, kakek] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'KAKEK', 'sesudah']);
    expect(diKartu(kasus, kakek!)).toContain(`anak:${ayah}`);
    const dicatat = isi(kasus, ayah!, 'ANAK_LK');
    expect(bagian(dicatat.kasus)).toEqual({ [putra!]: '5/6', [dicatat.id]: '1/6' });
  });

  test.each([
    ['penyebab wafat', (kasus: Kasus, id: IdOrang): Kasus => ({ ...jawab(kasus, ['sebab:PEWARIS', 'ada']), penyebabWafat: { PEWARIS: [id] } }),
      'Karena Ali menyebabkan almarhum wafat'],
    ['bukan Islam', (kasus: Kasus, id: IdOrang): Kasus => ({ ...jawab(kasus, ['agama:PEWARIS', 'tidak']), graf: ubahOrang(kasus.graf, id, { agama: 'nonIslam' }) }),
      'Karena Ali tidak beragama Islam'],
  ])('4: anak dari yang terhalang (%s) ditanya [R06-1]', (_, halangi, sebab) => {
    const { kasus, id: [ali, ayah] } = susun(jawab(kasusBaru('L'), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_LK', 'hidup', { nama: 'Ali' }], ['PEWARIS', 'AYAH']);
    expect(cari(kasus, `anak:${ali}`)).toBeUndefined();
    const terhalang = halangi(kasus, ali!);
    expect(cari(terhalang, `anak:${ali}`)?.tambahan?.sebab).toBe(sebab);
    const cucu = isi(terhalang, ali!, 'ANAK_LK');
    expect(bagian(cucu.kasus)).toEqual({ [cucu.id]: '5/6', [ayah!]: '1/6' });
  });

  test('5: anak orang yang wafat bersamaan ditanya di kartunya sendiri bila tidak perlu di kartu sebelumnya', () => {
    const { kasus, id: [a] } = susun(jawab(kasusBaru('L'), ['pasangan:PEWARIS', 'tidak']), ['PEWARIS', 'ANAK_LK', 'sesudah']);
    const { kasus: cucu, id: [c1, c2] } = susun(kasus, [a!, 'ANAK_LK'], [a!, 'ANAK_LK']);
    const bersama = gabungKejadian(cucu, a!, c1!, 'serentak');
    expect(diKartu(bersama, c1!)).toContain(`anak:${c1}`);
    expect(bagian(isi(bersama, c1!, 'ANAK_LK').kasus)).toEqual({ [c2!]: '1/1' });
  });

  test('6: nenek dari ayah ditanya walau nenek buyut sudah tercatat', () => {
    const { kasus, id: [x, z] } = susun(jawab(kasusBaru('L'), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sebelum'], ['PEWARIS', 'ANAK_PR'], ['PEWARIS', 'IBU', 'sebelum']);
    const y = isi(kasus, x!, 'ANAK_LK', 'sesudah');
    const p = semua(lengkapiSampai(y.kasus, `kakekNenek:${y.id}`)).find(satu => satu.id === `kakekNenek:${y.id}`);
    expect(p?.kunci).toContain('NENEK_DARI_AYAH');
    const nenek = isi(y.kasus, y.id, 'NENEK_DARI_AYAH');
    expect(bagian(nenek.kasus)).toEqual({ [z!]: '1/2', [nenek.id]: '1/2' });
  });

  test('3: keponakan lewat saudara yang tercatat di kartu lain tetap ditanya', () => {
    const { kasus, id: [anakPr, saudaranya] } = susun(jawab(kasusBaru('L'), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_PR', 'sebelum'], ['PEWARIS', 'ANAK_PR', 'sesudah']);
    expect(diKartu(lengkapi(kasus), saudaranya!)).toContain(`anak:${anakPr}`);
  });

  test('6: nenek dari ayah ditanya dan bisa dicatat walau nenek buyut masih hidup', () => {
    const { kasus, id: [x, z, buyut] } = susun(jawab(kasusBaru('L'), ['pasangan:PEWARIS', 'tidak']),
      ['PEWARIS', 'ANAK_LK', 'sebelum'], ['PEWARIS', 'ANAK_PR'], ['PEWARIS', 'IBU']);
    const y = isi(kasus, x!, 'ANAK_LK', 'sesudah');
    const p = cari(lengkapiSampai(y.kasus, `kakekNenek:${y.id}`), `kakekNenek:${y.id}`);
    expect(p?.kunci).toContain('NENEK_DARI_AYAH');
    const nenek = isi(y.kasus, y.id, 'NENEK_DARI_AYAH');
    expect(bagian(nenek.kasus)).toEqual({ [buyut!]: '1/6', [z!]: '1/2', [nenek.id]: '1/3' });
  });

  test('kerabat yang terhalang disebut sebabnya, juga yang tetap ditampilkan', () => {
    const dasar = susun(sendirian(kasusBaru('L')), ['PEWARIS', 'AYAH'], ['PEWARIS', 'IBU', 'sebelum']).kasus;
    const { kasus } = susun(jawab(dasar, ['saudara:PEWARIS', 'ya']), ['PEWARIS', 'SAUDARA_KANDUNG']);
    expect(cari(kasus, 'saudara:PEWARIS')?.tidakDapat?.SAUDARA_KANDUNG).toBe('Tidak mendapat bagian karena ada kerabat yang sudah kamu isi. Boleh dilewati.');
  });

  test('kelompok bersamaan tidak ditimpa diam-diam, dan almarhum pertama tidak dikeluarkan', () => {
    const { kasus, id: [a, b, c] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah'], ['PEWARIS', 'ANAK_LK', 'sesudah'], ['PEWARIS', 'ANAK_LK', 'sesudah']);
    const dua = gabungKejadian(kasus, a!, b!, 'serentak');
    expect(gabungKejadian(dua, a!, c!, 'tidakDiketahui')).toBe(dua);
    expect(gabungKejadian(dua, a!, b!, 'tidakDiketahui').urutanWafat[0]).toEqual({ anggota: [a, b], keadaan: 'tidakDiketahui' });
    const pertama = gabungKejadian(kasus, 'PEWARIS', a!, 'serentak');
    expect(pisahkanKejadian(pertama, a!, 'PEWARIS')).toBe(pertama);
    expect(pisahkanKejadian(pertama, b!, a!)).toBe(pertama);
  });

  test('agama ditanya sekali per orang; tanpa keluarga tidak ditanya apa pun; yang hilang ikut ditanya [R13-6]', () => {
    const kosong = lengkapi(sendirian(kasusBaru('L')));
    expect(semua(kosong).filter(p => /^(agama|sebab):/.test(p.id) && !p.calon?.length)).toEqual([]);
    const tanpaKeluarga = jawab(susun(sendirian(kasusBaru('L')), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']).kasus, ['saudara:PEWARIS', 'tidak']);
    expect(semua(lengkapi(tanpaKeluarga)).some(p => p.id === 'agama:PEWARIS' || p.id === 'sebab:PEWARIS')).toBe(false);
    const { kasus, id: [ibu, , anak] } = susun(kasusBaru('L'), ['PEWARIS', 'IBU', 'sesudah'], ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'ANAK_PR']);
    const calon = semua(lengkapi(kasus)).filter(p => p.id.startsWith('agama:')).flatMap(p => p.calon!);
    expect(calon).toContain(ibu);
    expect(calon.length).toBe(new Set(calon).size);
    const hilang: Kasus = { ...kasus, graf: ubahOrang(kasus.graf, anak!, { statusHidup: 'mafqud' }) };
    const diminta = semua(lengkapi(hilang));
    for (const awalan of ['agama:PEWARIS', 'sebab:PEWARIS']) expect(diminta.find(p => p.id === awalan)?.calon).toContain(anak);
  });
});

/** Menjawab pertanyaan yang kurang sampai `id` muncul. */
function lengkapiSampai(awal: Kasus, id: string): Kasus {
  let kasus = awal;
  for (let langkah = 0; langkah < 200 && !cari(kasus, id); langkah++) {
    const p = semua(kasus).find(satu => satu.kurang !== null);
    if (!p) return kasus;
    kasus = jawabSatu(kasus, p);
  }
  return kasus;
}

// ─── Tinjauan ulang tugas 7 ───────────────────────────────────────────────────

test('C4: anak saudara yang wafat lebih dulu menempel tepat di bawah pertanyaan saudara, sebelum kerabat jauh', () => {
  const { kasus, id: [, , , , umar] } = susun(sendirian(kasusBaru('L')), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'],
    ['PEWARIS', 'KAKEK', 'sebelum'], ['PEWARIS', 'NENEK_DARI_IBU', 'sebelum'], ['PEWARIS', 'SAUDARA_KANDUNG', 'sebelum', { nama: 'Umar' }]);
  const kartu = diKartu(lengkapi(kasus), 'PEWARIS');
  expect(kartu.slice(kartu.indexOf('saudara:PEWARIS')).slice(0, 3)).toEqual(['saudara:PEWARIS', `anak:${umar}`, 'jauh:PEWARIS']);
  const keponakan = isi(kasus, umar!, 'ANAK_LK');
  const p = cari(keponakan.kasus, `anak:${umar}`)!;
  expect([p.orang, p.kurang, p.tambahan?.sebab]).toEqual([[keponakan.id], null, 'Karena Umar wafat lebih dulu']);
});

test('2: saudari sebapak ikut ditawarkan bila hanya saudara sebapak yang mendapat bagian [R08-3]', () => {
  const { kasus: dasar, id: [, ibu, a, b] } = susun(sendirian(kasusBaru('L')), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sesudah'],
    ['PEWARIS', 'SAUDARI_KANDUNG'], ['PEWARIS', 'SAUDARI_KANDUNG']);
  // Kedua saudari kandung dicatat sebagai anak di kartu ibu, jadi tetap dihitung saat pertanyaan saudara dinilai.
  const kasus = lengkapi(jawab(dasar, [`tempat:${a}`, `anak:${ibu}`], [`tempat:${b}`, `anak:${ibu}`]));
  expect(cari(kasus, 'saudara:PEWARIS')?.kunci).toEqual(expect.arrayContaining(['SAUDARA_SEBAPAK', 'SAUDARI_SEBAPAK']));
});

test('gabung yang ditolak selalu punya alasan', () => {
  const { kasus, id: [a, b, c] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Ali' }], ['PEWARIS', 'ANAK_LK', 'sesudah', { nama: 'Badu' }],
    ['PEWARIS', 'ANAK_LK', 'sesudah']);
  const orang = ['PEWARIS', a!, b!, c!];
  const uraian = (satu: Kasus) => JSON.stringify(satu, (_, v) => (typeof v === 'bigint' ? `${v}` : v));
  const bisu = [kasus, gabungKejadian(kasus, a!, b!, 'serentak'), gabungKejadian(kasus, 'PEWARIS', a!, 'serentak')].flatMap(awal =>
    orang.flatMap(milik => orang.filter(id => id !== milik && id !== 'PEWARIS').flatMap(id => (['serentak', 'tidakDiketahui'] as const)
      .filter(waktu => uraian(gabungKejadian(awal, milik, id, waktu)) === uraian(awal)
        && kelompokBersama(awal, milik, id)?.keadaan !== waktu && !alasanWaktu(awal, id, milik, waktu))
      .map(waktu => `${milik} ${id} ${waktu} ${JSON.stringify(awal.urutanWafat)}`))));
  expect(bisu).toEqual([]);
  expect(alasanWaktu(gabungKejadian(kasus, a!, b!, 'serentak'), c!, a!, 'tidakDiketahui')).toBe('Harus sama dengan Badu, yang diisi "Bersamaan".');
});

test('anak sepupu yang wafat lebih dulu ditanya tepat sesudah kerabat jauh [R06-1]', () => {
  const dasar = susun(sendirian(kasusBaru('L')), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'], ['PEWARIS', 'KAKEK', 'sebelum']).kasus;
  const { kasus, id: [sepupu] } = susun(jawab(dasar, ['saudara:PEWARIS', 'tidak']), ['PEWARIS', 'SEPUPU_KANDUNG', 'sebelum', { nama: 'Umar' }]);
  const kartu = diKartu(lengkapi(kasus), 'PEWARIS');
  expect(kartu[kartu.indexOf('jauh:PEWARIS') + 1]).toBe(`anak:${sepupu}`);
  const anak = isi(kasus, sepupu!, 'ANAK_LK');
  expect(bagian(anak.kasus)).toEqual({ [anak.id]: '1/1' });
});

test('anggota kelompok almarhum pertama dibaca "wafat lebih dulu" di kartu almarhum rantai', () => {
  const awal = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'hidup']);
  const [anak] = awal.id as [IdOrang];
  const cucu = isi(awal.kasus, anak, 'ANAK_LK', 'hidup');
  const bersama = gabungKejadian(gabungKejadian(cucu.kasus, 'PEWARIS', anak, 'serentak'), 'PEWARIS', cucu.id, 'serentak');
  const diganti = pisahkanKejadian(bersama, 'PEWARIS', anak);
  expect(daftarAlmarhum(diganti)).toEqual(['PEWARIS', anak]);
  expect(waktuTerpilih(diganti, cucu.id, anak)).toBe('sebelum');
  const baris = semua(diganti).filter(p => p.milik === anak).flatMap(p => p.orang.map((id, i) => [id, p.rincian?.[i]?.jenis]));
  expect(baris).toContainEqual([cucu.id, 'wafatSebelum']);
});
