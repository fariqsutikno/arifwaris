// Satu pertanyaan kehamilan per kartu: siapa yang ditawarkan, bagaimana disebut, dan kasus yang dijawab sebelum digabung.
import { describe, expect, test } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { ubahNama, ubahOrang } from '../../checklist';
import { kasusBaru, TANDA_DARI_LUAR, type Kasus } from '../../kasus';
import { idKehamilan } from '../kerabat';
import { daftarKartu, dicentang, nilaiPilihan, type Pertanyaan } from '../pertanyaan';
import { catatTawaranLama, jawabPilihan, rapikanOrang } from '../perubahan';
import { bagian, cari, centangHamil, isi, lengkapi, susun } from './keluargaUji';

const PW = 'PEWARIS';
const ahmad = (): Kasus => { const kasus = kasusBaru('L'); return { ...kasus, graf: ubahNama(kasus.graf, PW, 'Ahmad') }; };
const hamilDi = (kasus: Kasus, milik: IdOrang = PW): Pertanyaan => cari(kasus, idKehamilan(milik))!;
const daftar = (p: Pertanyaan, kasus: Kasus) => p.calon!.map(id => p.label![id] ?? kasus.graf.orang[id]!.nama ?? id);
const rapikan = (sebelum: Kasus, ubah: (kasus: Kasus) => Kasus) => rapikanOrang(sebelum, ubah(sebelum)).kasus;

/** Kasus yang tersimpan sebelum laki-laki yang ditawarkan ikut dicatat. */
const tanpaCatatanTawaran = (jawaban: Record<string, string>) => Object.fromEntries(Object.entries(jawaban).filter(([kunci]) => !/^(janinDari|calonAyahDicatat):/.test(kunci)));

/** Kasus yang tersimpan sebelum kartu almarhum pertama menawarkan mantan istrinya; istrinya ditawarkan di kartu berikutnya. */
const sebelumMantanIstriDitawarkan = (kasus: Kasus): Kasus =>
  ({ ...kasus, jawaban: Object.fromEntries(Object.entries(kasus.jawaban!).filter(([kunci]) => kunci !== `janinDari:${PW}:${PW}` && kunci !== `calonAyahDicatat:${PW}`)) });

const lengkapSekeluarga = () => {
  const { kasus, id } = susun(ahmad(), [PW, 'ISTRI', 'hidup', { nama: 'Siti' }], [PW, 'ANAK_PR'], [PW, 'ANAK_LK', 'sebelum'], [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'hidup', { nama: 'Aminah' }], [PW, 'SAUDARA_KANDUNG']);
  return { kasus: lengkapi(kasus), siti: id[0]!, anakLk: id[2]!, ayah: id[3]!, ibu: id[4]!, saudara: id[5]! };
};

test('satu pertanyaan per kartu: yang tercatat dulu, lalu mantan istri almarhum, lalu istri kerabat laki-laki', () => {
  const { kasus } = lengkapSekeluarga();
  for (const { daftar: pertanyaan } of daftarKartu(kasus)) expect(pertanyaan.filter(p => /^hamil/.test(p.id)).length).toBeLessThanOrEqual(1);
  const p = hamilDi(kasus);
  expect([p.teks, p.pilihan!.map(([, label]) => label)]).toEqual(['Waktu Ahmad wafat, adakah keluarga yang sedang hamil?', ['Tidak ada', 'Ada']]);
  expect(daftar(p, kasus)).toEqual(['Siti', 'Aminah', 'Mantan istri', 'Istri mendiang Anak laki-laki']);
  expect(p.keterangan).toBe('Misalnya: Siti, Aminah, Mantan istri. Bayi yang sudah lahir dicatat sebagai anak atau saudara, bukan di sini.');
});

test('"Ada" menagih minimal satu centang; ringkasannya memakai sebutan yang sama dengan daftarnya', () => {
  const { kasus, siti, anakLk } = lengkapSekeluarga();
  const dibuka = rapikan(kasus, k => jawabPilihan(k, hamilDi(k), 'ada'));
  expect([nilaiPilihan(dibuka, hamilDi(dibuka)), hamilDi(dibuka).kurang]).toEqual(['ada', 'Centang minimal satu orang, atau pilih "Tidak ada" kalau memang tidak ada.']);
  const berdua = rapikan(rapikan(dibuka, k => centangHamil(k, PW, siti)), k => centangHamil(k, PW, anakLk));
  expect([hamilDi(berdua).kurang, hamilDi(berdua).ringkas]).toEqual([null, 'Siti, Istri mendiang Anak laki-laki']);
});

test('ada anak laki-laki hidup dan tidak ada istri: hanya kehamilan mantan istri yang berpengaruh', () => {
  const { kasus } = susun(ahmad(), [PW, 'ANAK_LK'], [PW, 'AYAH'], [PW, 'IBU', 'sebelum']);
  expect(hamilDi(lengkapi(kasus)).calon).toEqual([PW]);
});

test('istri yang dicatat sesudah dijawab "Tidak ada" membuatnya ditanyakan lagi', () => {
  const { kasus } = lengkapSekeluarga();
  expect(hamilDi(kasus).kurang).toBeNull();
  const { kasus: bertambah, id } = isi(kasus, PW, 'ISTRI');
  expect(hamilDi(bertambah).calon).toContain(id);
  expect([hamilDi(bertambah).kurang === null, nilaiPilihan(bertambah, hamilDi(bertambah))]).toEqual([false, undefined]);
});

test('dijawab waktu hanya ada istri, lalu ayah wafat: istri lain ayah baru sekarang ditawarkan, jadi ditanyakan lagi', () => {
  const { kasus, id: [siti] } = susun(ahmad(), [PW, 'ISTRI', 'hidup', { nama: 'Siti' }], [PW, 'ANAK_PR'], [PW, 'AYAH'], [PW, 'IBU', 'sebelum']);
  const selesai = lengkapi(kasus);
  expect(hamilDi(selesai).calon).toEqual([siti, PW]);
  const ayah = selesai.graf.orang[PW]!.idAyah!;
  const wafat = rapikan(selesai, k => ({ ...k, graf: ubahOrang(k.graf, ayah, { statusHidup: 'wafat' }) }));
  expect(hamilDi(wafat).calon).toContain(ayah);
  expect(hamilDi(wafat).kurang).not.toBeNull();
});

test('istri kedua dicatat sesudah istri pertama dicentang, lalu ayah wafat: "Ada" yang lama tidak berlaku atas istri lain ayah', () => {
  const { kasus, id: [siti, , ayah] } = susun(ahmad(), [PW, 'ISTRI', 'hidup', { nama: 'Siti' }], [PW, 'ANAK_PR'], [PW, 'AYAH'], [PW, 'IBU', 'sebelum']);
  const kedua = susun(centangHamil(lengkapi(kasus), PW, siti!), [PW, 'ISTRI', 'hidup', { nama: 'Aminah' }]).kasus;
  expect(hamilDi(kedua).kurang).not.toBeNull();
  const dijawab = rapikan(kedua, k => jawabPilihan(k, hamilDi(kedua), 'ada'));
  expect(hamilDi(dijawab).kurang).toBeNull();
  const wafat = rapikan(dijawab, k => ({ ...k, graf: ubahOrang(k.graf, ayah!, { statusHidup: 'wafat' }) }));
  expect([hamilDi(wafat).kurang === null, dicentang(wafat, hamilDi(wafat))]).toEqual([false, [siti]]);
});

describe('laki-laki yang baru ditawarkan membuka ulang pertanyaan [R13-1]', () => {
  const adaIbu = () => {
    const { kasus, id } = susun(ahmad(), [PW, 'ISTRI', 'hidup', { nama: 'Siti' }], [PW, 'ANAK_PR', 'hidup', { nama: 'Putri' }], [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'hidup', { nama: 'Aminah' }]);
    return { kasus: lengkapi(kasus), ayah: id[2]!, ibu: id[3]! };
  };

  test.each(['tidak', 'ada'])('anak laki-laki yang wafat dulu dicatat sesudah dijawab "%s"', jawaban => {
    const { kasus, ibu } = adaIbu();
    const dijawab = jawaban === 'ada' ? rapikan(kasus, k => centangHamil(k, PW, ibu)) : kasus;
    const { kasus: berBudi, id: budi } = isi(dijawab, PW, 'ANAK_LK', 'sebelum', { nama: 'Budi' });
    const ditagih = rapikan(berBudi, k => ({ ...k }));
    expect(hamilDi(ditagih).calon).toContain(budi);
    expect([hamilDi(ditagih).kurang === null, dicentang(ditagih, hamilDi(ditagih))]).toEqual([false, jawaban === 'ada' ? [ibu] : []]);
    const lagi = rapikan(ditagih, k => jawabPilihan(k, hamilDi(k), jawaban));
    expect([hamilDi(lagi).kurang, dicentang(lagi, hamilDi(lagi))]).toEqual([null, jawaban === 'ada' ? [ibu] : []]);
  });

  test('semua yang ditawarkan sudah dicentang, lalu laki-laki lain dicatat', () => {
    const { kasus, id: [anak] } = susun(ahmad(), [PW, 'ANAK_LK', 'sebelum', { nama: 'Budi' }], [PW, 'ANAK_PR'], [PW, 'AYAH'], [PW, 'IBU', 'sebelum']);
    const semuaDicentang = rapikan(rapikan(lengkapi(kasus), k => centangHamil(k, PW, anak!)), k => centangHamil(k, PW, PW));
    expect(hamilDi(semuaDicentang).calon).toEqual([PW, anak]);
    const { kasus: berCandra } = isi(semuaDicentang, PW, 'ANAK_LK', 'sebelum', { nama: 'Candra' });
    expect(hamilDi(rapikan(berCandra, k => ({ ...k }))).kurang).not.toBeNull();
  });

  const duaKartu = () => {
    const { kasus, id } = susun(ahmad(), [PW, 'AYAH', 'sebelum', { nama: 'Hasan' }], [PW, 'IBU', 'hidup', { nama: 'Aminah' }], [PW, 'SAUDARI_KANDUNG', 'sesudah', { nama: 'Rina' }], [PW, 'SAUDARI_KANDUNG', 'hidup', { nama: 'Dewi' }]);
    const [hasan, , rina, dewi] = id as [IdOrang, IdOrang, IdOrang, IdOrang];
    const belumKeRina = rapikan(lengkapi(kasus), k => jawabPilihan(centangHamil(k, PW, hasan), hamilDi(centangHamil(k, PW, hasan)), 'ada'));
    return { kasus: rapikan(belumKeRina, k => jawabPilihan(k, hamilDi(k, rina), 'tidak')), hasan, rina, dewi };
  };

  test('centang di kartu awal dilepas: kartu berikutnya, yang belum pernah menawarkannya, ditanya lagi', () => {
    const { kasus, hasan, rina } = duaKartu();
    expect(hamilDi(kasus, rina).calon).not.toContain(hasan);
    expect(hamilDi(kasus, rina).kurang).toBeNull();
    const dikoreksi = rapikan(kasus, k => jawabPilihan(k, hamilDi(k), 'tidak'));
    expect(hamilDi(dikoreksi).kurang).toBeNull();
    expect(hamilDi(dikoreksi, rina).calon).toContain(hasan);
    expect(hamilDi(dikoreksi, rina).kurang).not.toBeNull();
  });

  test('kartu tengah yang dijawab "Tidak ada" tetap berarti janin itu belum dikandung, walau ayahnya tidak ditawarkan di sana', () => {
    const { kasus, id: [, , saudara, putri] } = susun(ahmad(), [PW, 'AYAH'], [PW, 'IBU'], [PW, 'SAUDARA_KANDUNG', 'sesudah'], [PW, 'ANAK_PR', 'sesudah', { nama: 'Putri' }]);
    const selesai = sebelumMantanIstriDitawarkan(lengkapi(kasus));
    expect(hamilDi(selesai, saudara).calon).not.toContain(PW);
    const hamil = rapikan(selesai, k => centangHamil(k, putri!, PW));
    expect(Object.values(hamil.dikandungSetelahWafat ?? {})).toEqual([saudara]);
  });

  test('kartu tengah yang hanya menawarkan perempuan yang tercatat tidak menyangkal janin perempuan lain', () => {
    const { kasus, id: [ayah, ibu, , umar] } = susun(ahmad(), [PW, 'AYAH', 'sesudah'], [PW, 'IBU'], [PW, 'SAUDARA_KANDUNG'], [PW, 'ANAK_LK', 'sesudah', { nama: 'Umar' }]);
    const selesai = sebelumMantanIstriDitawarkan(lengkapi(kasus));
    expect(hamilDi(selesai, ayah).calon).toEqual([ibu, ayah]);
    const hamil = rapikan(selesai, k => centangHamil(k, umar!, PW));
    expect(Object.values(hamil.dikandungSetelahWafat ?? {})).toEqual([]);
  });

  test('kasus tersimpan tanpa catatan tawaran tidak ditagih ulang; begitu dibuka di isian, laki-laki berikutnya ditanyakan', () => {
    const { kasus } = adaIbu();
    const lama: Kasus = { ...kasus, jawaban: tanpaCatatanTawaran(kasus.jawaban!) };
    expect(hamilDi(lama).kurang).toBeNull();
    const dibuka = catatTawaranLama(lama);
    expect(hamilDi(dibuka).kurang).toBeNull();
    expect(bagian(dibuka)).toEqual(bagian(lama));
    expect(catatTawaranLama(dibuka)).toBe(dibuka);
    expect(hamilDi(isi(dibuka, PW, 'ANAK_LK', 'sebelum').kasus).kurang).not.toBeNull();
  });
});

describe('perempuan tak tercatat yang hamil dari almarhum yang istrinya sudah dicatat', () => {
  const kartuSaudari = (awal: Kasus, ...tambahan: Parameters<typeof susun>[1][]) => {
    const { kasus, id: [, , saudari] } = susun(awal, [PW, 'AYAH', 'sebelum'], [PW, 'IBU'], [PW, 'SAUDARI_KANDUNG', 'sesudah'], ...tambahan);
    const selesai = sebelumMantanIstriDitawarkan(lengkapi(kasus));
    return daftar(hamilDi(selesai, saudari!), selesai);
  };

  test('kasus lama: disebut mantan istri di kartu berikutnya, dengan nama atau "almarhum pertama"; laki-laki tanpa kartu tetap "Istri"', () => {
    expect(kartuSaudari(kasusBaru('L')).slice(1)).toEqual(['Mantan istri almarhum pertama', 'Istri lain mendiang Ayah', 'Istri mendiang Kakek dari ayah']);
    expect(kartuSaudari(ahmad())).toContain('Mantan istri Ahmad');
    expect(kartuSaudari(ahmad(), [PW, 'ISTRI', 'hidup', { nama: 'Siti' }])).toContain('Mantan istri Ahmad');
  });

  test('almarhum berikutnya: "Istri" sampai istrinya ditanyakan di kartunya, supaya yang belum tercatat tidak terlewat', () => {
    // Ayah yang membunuh tidak menghalangi anaknya, jadi istrinya ditawarkan walau ia masih hidup waktu itu.
    const { kasus, id: [hasan] } = susun(ahmad(), [PW, 'AYAH', 'sesudah', { nama: 'Hasan' }], [PW, 'IBU', 'sebelum']);
    const selesai = lengkapi({ ...kasus, penyebabWafat: { [PW]: [hasan!] } });
    const { [`pasangan:${hasan}`]: _istri, ...jawaban } = selesai.jawaban!;
    const sebut = (k: Kasus) => hamilDi(k).label?.[hasan!];
    expect([sebut({ ...selesai, jawaban }), sebut(selesai)]).toEqual(['Istri lain Hasan', 'Mantan istri Hasan']);
  });
});

test('"orang yang sama" di kartu awal tidak membuat kartu berikutnya ditanya lagi', () => {
  const { kasus, id: [ibu] } = susun(ahmad(), [PW, 'IBU', 'sesudah'], [PW, 'AYAH', 'sebelum']);
  const disebut = centangHamil(lengkapi(kasus), ibu!, PW);
  const { kasus: berIstri, id: [istri] } = susun(disebut, [PW, 'ISTRI', 'hidup', { nama: 'Siti' }]);
  const dicentangJuga = centangHamil(berIstri, PW, istri!);
  const idSama = `kehamilanSama:${PW}:${istri}`;
  const sama = rapikan(dicentangJuga, k => jawabPilihan(k, cari(k, idSama)!, 'sama'));
  expect(Object.values(sama.graf.orang).filter(o => o.statusHidup === 'dalamKandungan').map(o => o.idIbu)).toEqual([istri]);
  expect(sama.jawaban?.[idKehamilan(ibu!)]).toBe('tidak');
  expect(cari(sama, idKehamilan(ibu!))?.kurang ?? null).toBeNull();
});

test('kartu berikutnya menyebut kehamilan yang sudah dicatat di kartu sebelumnya', () => {
  const { kasus: awal, id: [, , saudari] } = susun(ahmad(), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'hidup', { nama: 'Aminah' }], [PW, 'SAUDARI_KANDUNG', 'sesudah']);
  const kasus = lengkapi(awal);
  const ayah = kasus.graf.orang[PW]!.idAyah!;
  const hamil = rapikan(kasus, k => centangHamil(k, PW, ayah));
  expect(hamilDi(hamil, saudari!).keterangan).toContain('Sudah tercatat: Istri lain mendiang Ayah.');
});

test.each([
  ['istri ya, lainnya tidak', { ya: true, lain: 'tidak' }, 'ada'],
  ['istri tidak, lainnya tidak', { ya: false, lain: 'tidak' }, 'tidak'],
  ['istri tidak, lainnya belum pernah ditanya', { ya: false, lain: undefined }, undefined],
  ['berkas versi 4, istri ya', { ya: true, lain: undefined, versi4: true }, 'ada'],
  ['berkas versi 4, istri tidak', { ya: false, lain: undefined, versi4: true }, 'tidak'],
] as const)('kasus tersimpan sebelum digabung (%s) terbaca tanpa mengubah jawabannya', (_, { ya, lain, ...asal }, nilai) => {
  const { kasus, siti, ibu } = lengkapSekeluarga();
  const berjanin = ya ? centangHamil(kasus, PW, siti) : kasus;
  const { [idKehamilan(PW)]: _baru, ...semuaJawaban } = berjanin.jawaban!;
  const jawaban = tanpaCatatanTawaran(semuaJawaban);
  const lama: Kasus = { ...berjanin, jawaban: { ...jawaban, [`hamil:${PW}:${siti}`]: ya ? 'ya' : 'tidak', [`hamil:${PW}:${ibu}`]: 'tidak', ...(lain ? { [idKehamilan(PW)]: lain } : {}),
    ...('versi4' in asal ? { [TANDA_DARI_LUAR]: 'ya' } : {}) } };
  const p = hamilDi(lama);
  expect([nilaiPilihan(lama, p), p.kurang === null, dicentang(lama, p)]).toEqual([nilai, nilai !== undefined, ya ? [siti] : []]);
  expect(rapikan(lama, k => ({ ...k }))).toEqual(lama);
});
