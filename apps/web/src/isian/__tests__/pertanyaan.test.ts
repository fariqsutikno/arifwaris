// Daftar pertanyaan isian: satu uji per temuan audit 2026-12-23, lalu waktu wafat dan siapa yang ditanya.
import { describe, expect, test } from 'vitest';
import type { IdOrang, KunciAhliWaris, Orang } from '@waris/engine';
import { tambahAhliWaris, ubahOrang } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { daftarAlmarhum } from '../../keadaanDasar';
import { daftarKartu, dicentang, kurangOrang, nilaiPilihan, petunjukOrang, type Pertanyaan } from '../pertanyaan';
import { orangDenganKunci } from '../kerabat';
import { saatWafat } from '../siapaDitanya';
import { alasanWaktu, gabungKejadian, pisahkanKejadian, waktuTerpilih } from '../waktuWafat';
import { beriNama } from './alat';

// ─── Menyusun keluarga ────────────────────────────────────────────────────────

/** `wafat` = sudah dipilih wafat tetapi kapannya belum. */
type Keadaan = 'hidup' | 'wafat' | 'sebelum' | 'sesudah' | 'belumTahu';
interface Opsi { nama?: string; ubah?: Partial<Orang> }

function isi(kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris, keadaan: Keadaan = 'hidup', { nama, ubah }: Opsi = {}): { kasus: Kasus; id: IdOrang } {
  const graf = tambahAhliWaris(kasus.graf, milik, kunci, { tebakOrangTua: false });
  const id = Object.keys(graf.orang).find(satu => !kasus.graf.orang[satu] && !graf.orang[satu]!.penghubung)!;
  const status = keadaan === 'sebelum' || keadaan === 'wafat' ? { statusHidup: 'wafat' as const }
    : keadaan === 'belumTahu' ? { statusHidup: 'tidakDiketahui' as const } : {};
  const dasar: Kasus = { ...kasus, graf: ubahOrang(graf, id, { ...status, ...ubah }),
    ...(keadaan === 'sesudah' ? { urutanWafat: [...kasus.urutanWafat, id] } : {}),
    ...(keadaan === 'wafat' ? { belumDiisi: [...(kasus.belumDiisi ?? []), id] } : {}) };
  return { kasus: nama ? beriNama(dasar, id, nama) : dasar, id };
}

/** Beberapa orang sekaligus di bawah satu `milik`; menyerahkan id-nya menurut urutan. */
function susun(awal: Kasus, ...daftar: Array<[milik: IdOrang, kunci: KunciAhliWaris, keadaan?: Keadaan, opsi?: Opsi]>): { kasus: Kasus; id: IdOrang[] } {
  return daftar.reduce<{ kasus: Kasus; id: IdOrang[] }>((hasil, [milik, kunci, keadaan, opsi]) => {
    const satu = isi(hasil.kasus, milik, kunci, keadaan, opsi);
    return { kasus: satu.kasus, id: [...hasil.id, satu.id] };
  }, { kasus: awal, id: [] });
}

const jawab = (kasus: Kasus, ...pasangan: Array<[string, string]>): Kasus => ({ ...kasus, jawaban: { ...kasus.jawaban, ...Object.fromEntries(pasangan) } });
const semua = (kasus: Kasus): Pertanyaan[] => daftarKartu(kasus).flatMap(kartu => kartu.daftar);
const cari = (kasus: Kasus, id: string) => semua(kasus).find(p => p.id === id);
const diKartu = (kasus: Kasus, milik: IdOrang) => daftarKartu(kasus).find(kartu => kartu.milik === milik)!.daftar.map(p => p.id);

/** Menjawab semua yang kurang dengan jawaban paling pendek: tidak ada, wafat lebih dulu, Islam semua, tidak ada penyebab. */
function lengkapi(awal: Kasus): Kasus {
  const MAKS_LANGKAH = 200;
  let kasus = awal;
  for (let langkah = 0; langkah < MAKS_LANGKAH; langkah++) {
    const p = semua(kasus).find(satu => satu.kurang !== null);
    if (!p) return kasus;
    kasus = jawabSatu(kasus, p);
  }
  throw new Error(`buntu di ${JSON.stringify(semua(kasus).find(satu => satu.kurang !== null))}`);
}
function jawabSatu(kasus: Kasus, p: Pertanyaan): Kasus {
  const kabar = p.orang.find(id => kurangOrang(kasus, id) === 'kabar');
  if (kabar) return jawab(kasus, [`hilang:${kabar}`, 'tidak']);
  if (p.bentuk === 'tetap') {
    return p.kunci.filter(kunci => !orangDenganKunci(kasus, p.milik, kunci).length).reduce((hasil, kunci) => isi(hasil, p.milik, kunci, 'sebelum').kasus, kasus);
  }
  if (p.bentuk === 'anakSiapa') return jawab(kasus, ...p.calon!.map((id): [string, string] => [`anakSiapa:${p.milik}:${id}`, 'tidak']));
  if (p.id.startsWith('urutan:')) {
    const urutan = daftarAlmarhum(kasus);
    return jawab(kasus, [p.id, p.id.split(':').slice(1).sort((a, b) => urutan.indexOf(a) - urutan.indexOf(b))[0]!]);
  }
  return jawab(kasus, [p.id, p.id.startsWith('agama:') ? 'ya' : 'tidak']);
}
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
    expect(waktuTerpilih(gabung, ali!)).toBe('serentak');
    const pisah = pisahkanKejadian(gabung, 'PEWARIS', ali!);
    expect([pisah.gharqa, pisah.urutanWafat, pisah.graf.orang[ali!]!.statusHidup]).toEqual([undefined, [ali, badu], 'hidup']);
  });
  test('bersamaan dengan almarhum berikutnya dibaca di kartunya', () => {
    const { kasus, id: [istri] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah']);
    const anak = istri!;
    const cucu = isi(kasus, anak, 'ANAK_LK', 'wafat');
    const dicatat = jawab(cucu.kasus, [`tempat:${cucu.id}`, `anak:${anak}`]);
    expect(waktuTerpilih(dicatat, cucu.id)).toBeNull();
    const gabung = gabungKejadian(dicatat, anak, cucu.id, 'serentak');
    expect(waktuTerpilih(gabung, cucu.id)).toBe('serentak');
    expect(waktuTerpilih(gabung, anak)).toBe('sesudah');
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
