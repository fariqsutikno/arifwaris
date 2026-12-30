/**
 * Isian satu kartu per almarhum → hasil, untuk empat mazhab (KB 18) dan kasus gabungan.
 * Angka harapan dihitung tangan dari KB. `it.fails` = temuan yang belum diperbaiki; laporannya di
 * docs/qa/uji-mazhab-dan-gabungan-2026-12-30.md. Jangan menyesuaikan angka supaya lulus.
 */
import { describe, expect, it } from 'vitest';
import type { KunciAhliWaris, Ruleset } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { kasusBaru, type Kasus } from '../../kasus';
import { aturHilang, aturKhuntsa, jawabPilihan, rapikanOrang } from '../perubahan';
import { gabungKejadian } from '../waktuWafat';
import { kurangKarenaMazhab } from '../pertanyaan';
import { centangHamil, isi, lengkapi, pecahan, semua } from './keluargaUji';

const PW = 'PEWARIS';
const MADZHAB: Ruleset[] = ['syafii', 'hanbali', 'hanafi', 'maliki'];

/** [label, kunci isian, keadaan?, label pemilik kartu (bawaan almarhum pertama), label ibu] */
type Anggota = [string, KunciAhliWaris, ('wafat' | 'sebelum' | 'sesudah' | undefined)?, string?, string?];
type Keluarga = { kasus: Kasus; id: Record<string, string> };

function keluarga(almarhum: 'L' | 'P', ...daftar: Anggota[]): Keluarga {
  const id: Record<string, string> = { [PW]: PW };
  let kasus = kasusBaru(almarhum);
  for (const [label, kunci, keadaan, milik = PW, ibu] of daftar) {
    const baru = isi(kasus, id[milik]!, kunci, keadaan ?? 'hidup', ibu ? { nama: label, ubah: { idIbu: id[ibu]! } } : {});
    kasus = baru.kasus; id[label] = baru.id;
  }
  return { kasus: lengkapi(kasus), id };
}
const yatim: Anggota[] = [['ayah', 'AYAH', 'sebelum'], ['ibu', 'IBU', 'sebelum']];

const ubah = (k: Keluarga, f: (kasus: Kasus, id: Record<string, string>) => Kasus): Keluarga => {
  const kasus = f(k.kasus, k.id);
  expect(kasus).not.toBe(k.kasus); // perubahan isian yang ditolak diam-diam mengembalikan kasus lama
  return { kasus: lengkapi(kasus), id: k.id };
};
const hamil = (k: Keluarga, calon: string) => ubah(k, (kasus, id) => rapikanOrang(kasus, centangHamil(kasus, PW, id[calon] ?? calon)).kasus);
const khuntsa = (k: Keluarga, label: string, harapan: 'diharapkanJelas' | 'tidakDiharapkanJelas' = 'diharapkanJelas') =>
  ubah(k, (kasus, id) => aturKhuntsa(kasus, id[label]!, harapan));
const hilang = (k: Keluarga, label: string) => ubah(k, (kasus, id) => aturHilang(kasus, id[label]!, true));
const bersama = (k: Keluarga, label: string, keadaan: 'serentak' | 'tidakDiketahui') => ubah(k, (kasus, id) => {
  const hasil = gabungKejadian(kasus, PW, id[label]!, keadaan);
  return { ...hasil, gharqa: { ...hasil.gharqa!, tirkah: { ...hasil.gharqa!.tirkah, [id[label]!]: { ...hasil.tirkah, kotor: 100n } } } };
});

const denganMadzhab = ({ kasus }: Keluarga, madzhab: Ruleset): Kasus => (madzhab === 'syafii' ? kasus : { ...kasus, madzhab });

/** Bagian dengan label keluarga, urut abjad; `ditahan` = mauquf, `baitulMal` = sisa yang keluar. */
function hitung(k: Keluarga, madzhab: Ruleset = 'syafii'): string {
  const tampil = jalankan(denganMadzhab(k, madzhab)) as any;
  if (tampil.jenis === 'galat') return `galat ${tampil.pesan}`;
  const { hasil } = tampil;
  const label = (idOrang: string) => Object.keys(k.id).find(nama => k.id[nama] === idOrang) ?? idOrang;
  const bagian = (saham: Record<string, bigint>, jamiah: bigint, lain: Record<string, bigint | undefined> = {}) => [
    ...Object.entries(saham).map(([idOrang, n]) => [label(idOrang), n] as const).sort(([a], [b]) => a.localeCompare(b)),
    ...Object.entries(lain),
  ].filter((e): e is [string, bigint] => !!e[1]).map(([nama, n]) => `${nama}=${pecahan(n, jamiah)}`).join(' ');
  if (tampil.jenis === 'gharqa' && hasil.status === 'OK') {
    return `${hasil.metode} ` + hasil.harta.map((h: any) => h.mauqufSemua ? `[${label(h.mayit)}: MAUQUF_SEMUA]`
      : `[${label(h.mayit)}: ${bagian(h.saham, h.jamiah, { ditahan: h.mauquf })}]`).join(' ');
  }
  if (hasil.status !== 'OK') return `${hasil.status} ${hasil.refs?.join(',') ?? ''}`.trim();
  if (tampil.jenis === 'taqdir') return bagian(hasil.diberikan, hasil.jamiah, { ditahan: hasil.mauquf });
  if (tampil.jenis === 'munasakhat') return bagian(hasil.saham, hasil.jamiah);
  const { baris, totalKolom: { tashih, radd, aul, ashl } } = hasil.tabel;
  const jamiah: bigint = tashih ?? radd ?? aul ?? ashl;
  const saham: Record<string, bigint> = {};
  for (const b of baris) for (const [idOrang, v] of Object.entries(b.perOrang) as any) saham[idOrang] = (saham[idOrang] ?? 0n) + v.saham;
  return bagian(saham, jamiah, { baitulMal: hasil.sisaKeluar?.saham });
}

/** Satu harapan per mazhab, urut: Syafi'i, Hanbali, Hanafi, Maliki. */
const periksa = (nama: string, susunan: () => Keluarga, harapan: [string, string, string, string]) =>
  it.each(MADZHAB.map((madzhab, i) => [madzhab, harapan[i]!] as const))(`${nama} [%s]`, (madzhab, diharapkan) => {
    expect(hitung(susunan(), madzhab)).toBe(diharapkan);
  });
const sama = (satu: string): [string, string, string, string] => [satu, satu, satu, satu];

describe('titik khilaf KB 18', () => {
  // [K07-1] [HNB][HNF] tanpa tasyrik; [SYF][MLK] saudara kandung berserikat dalam 1/3.
  const musyarrakah = 'ibu=1/6 kandung=1/9 seibu1=1/9 seibu2=1/9 suami=1/2';
  const tanpaTasyrik = 'ibu=1/6 seibu1=1/6 seibu2=1/6 suami=1/2';
  periksa('musyarrakah', () => keluarga('P', ['suami', 'SUAMI'], ['ibu', 'IBU'], ['ayah', 'AYAH', 'sebelum'],
    ['seibu1', 'SAUDARA_SEIBU'], ['seibu2', 'SAUDARA_SEIBU'], ['kandung', 'SAUDARA_KANDUNG']),
  [musyarrakah, tanpaTasyrik, tanpaTasyrik, musyarrakah]);

  // [K05-1] [HNF] kakek menghijab saudara.
  periksa('kakek + saudara kandung', () => keluarga('L', ...yatim, ['kakek', 'KAKEK'], ['sdr', 'SAUDARA_KANDUNG']),
    ['kakek=1/2 sdr=1/2', 'kakek=1/2 sdr=1/2', 'kakek=1/1', 'kakek=1/2 sdr=1/2']);

  // [K08-1] akdariyyah; [HNF] saudari terhijab.
  const akdariyyah = 'ibu=2/9 kakek=8/27 saudari=4/27 suami=1/3';
  periksa('akdariyyah', () => keluarga('P', ['suami', 'SUAMI'], ['ibu', 'IBU'], ['ayah', 'AYAH', 'sebelum'], ['kakek', 'KAKEK'], ['saudari', 'SAUDARI_KANDUNG']),
    [akdariyyah, akdariyyah, 'ibu=1/3 kakek=1/6 suami=1/2', akdariyyah]);

  // [R08-4] mu'addah.
  periksa("mu'addah", () => keluarga('L', ...yatim, ['kakek', 'KAKEK'], ['kandung', 'SAUDARA_KANDUNG'], ['sebapak', 'SAUDARA_SEBAPAK']),
    ['kakek=1/3 kandung=2/3', 'kakek=1/3 kandung=2/3', 'kakek=1/1', 'kakek=1/3 kandung=2/3']);

  // [K09-1] radd; [MLK] ke baitul mal belum dihitung aplikasi, statusnya jelas (bukan angka).
  periksa('radd dengan suami', () => keluarga('P', ['suami', 'SUAMI'], ['ibu', 'IBU'], ['anak', 'ANAK_PR'], ['ayah', 'AYAH', 'sebelum']),
    ['anak=9/16 ibu=3/16 suami=1/4', 'anak=9/16 ibu=3/16 suami=1/4', 'anak=9/16 ibu=3/16 suami=1/4', 'TIDAK_DIDUKUNG R09-7']);
  periksa('radd tanpa pasangan', () => keluarga('L', ['anak', 'ANAK_PR'], ['ibu', 'IBU'], ['ayah', 'AYAH', 'sebelum']),
    ['anak=3/4 ibu=1/4', 'anak=3/4 ibu=1/4', 'anak=3/4 ibu=1/4', 'TIDAK_DIDUKUNG R09-7']);

  // [K04-2] [HNB] ayah tidak menghijab ummul ab.
  const ayahMenghijab = 'anak=5/6 ayah=1/6';
  periksa('nenek dari ayah, ayah hidup', () => keluarga('L', ['ayah', 'AYAH'], ['ibu', 'IBU', 'sebelum'], ['anak', 'ANAK_LK'], ['nenek', 'NENEK_DARI_AYAH']),
    [ayahMenghijab, 'anak=2/3 ayah=1/6 nenek=1/6', ayahMenghijab, ayahMenghijab]);

  periksa('istri + anak lk + anak pr', () => keluarga('L', ['istri', 'ISTRI'], ['lk', 'ANAK_LK'], ['pr', 'ANAK_PR']), sama('istri=1/8 lk=7/12 pr=7/24'));
  periksa('ibu + anak lk + saudara', () => keluarga('L', ['ibu', 'IBU'], ['lk', 'ANAK_LK'], ['sdr', 'SAUDARA_KANDUNG']), sama('ibu=1/6 lk=5/6'));
  periksa('saudara + saudari', () => keluarga('L', ...yatim, ['sdr', 'SAUDARA_KANDUNG'], ['sdri', 'SAUDARI_KANDUNG']), sama('sdr=2/3 sdri=1/3'));
  periksa('suami + anak pr + saudari', () => keluarga('P', ...yatim, ['suami', 'SUAMI'], ['anak', 'ANAK_PR'], ['sdri', 'SAUDARI_KANDUNG']), sama('anak=1/2 sdri=1/4 suami=1/4'));
  periksa('istri + ibu + paman', () => keluarga('L', ['istri', 'ISTRI'], ['ibu', 'IBU'], ['ayah', 'AYAH', 'sebelum'], ['paman', 'PAMAN_KANDUNG']), sama('ibu=1/3 istri=1/4 paman=5/12'));

  const cucuAnakPr = () => keluarga('L', ...yatim, ['putri', 'ANAK_PR', 'sebelum'], ['cucuLk', 'ANAK_LK', undefined, 'putri'], ['cucuPr', 'ANAK_PR', undefined, 'putri']);
  // [R14-10] [SYF] 2:1; [HNB] sama rata; [HNF] qarabah dan [MLK] belum didukung.
  periksa('dzawil arham: cucu lk + pr dari anak pr', cucuAnakPr, ['cucuLk=2/3 cucuPr=1/3', 'cucuLk=1/2 cucuPr=1/2', 'TIDAK_DIDUKUNG K14-2', 'TIDAK_DIDUKUNG K14-2']);
  // [K14-4] [SYF] sabq global; [HNB] sabq hanya dalam satu jihah.
  periksa('dzawil arham: cicit dari anak pr + anak pr saudara', () => keluarga('L', ...yatim, ['putri', 'ANAK_PR', 'sebelum'], ['sdr', 'SAUDARA_KANDUNG', 'sebelum'],
    ['cucu', 'ANAK_PR', 'sebelum', 'putri'], ['cicit', 'ANAK_PR', undefined, 'cucu'], ['keponakan', 'ANAK_PR', undefined, 'sdr']),
  ['keponakan=1/1', 'cicit=1/2 keponakan=1/2', 'TIDAK_DIDUKUNG K14-2', 'TIDAK_DIDUKUNG K14-2']);
});

describe('kehamilan, orang hilang, khuntsa di empat mazhab', () => {
  // [K13a] [SYF] jumlah janin tak dibatasi, [HNB] dua, [HNF] satu, [MLK] ditahan semua.
  periksa('istri hamil + ayah + ibu', () => hamil(keluarga('L', ['istri', 'ISTRI'], ['ayah', 'AYAH'], ['ibu', 'IBU']), 'istri'),
    ['ayah=4/27 ibu=4/27 istri=1/9 ditahan=16/27', 'ayah=4/27 ibu=4/27 istri=1/9 ditahan=16/27', 'ayah=1/6 ibu=1/6 istri=1/8 ditahan=13/24', 'MAUQUF_SEMUA K13a-2']);
  periksa('istri hamil + anak lk', () => hamil(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['anak', 'ANAK_LK']), 'istri'),
    ['istri=1/8 ditahan=7/8', 'anak=7/24 istri=1/8 ditahan=7/12', 'anak=7/16 istri=1/8 ditahan=7/16', 'MAUQUF_SEMUA K13a-2']);
  const ibuHamilDariAyah = () => ubah(hamil(keluarga('L', ['ayah', 'AYAH', 'sebelum'], ['ibu', 'IBU'], ['kakek', 'KAKEK'], ['sdr', 'SAUDARA_KANDUNG']), 'ibu'), (kasus, id) => {
    const ayahJanin = semua(kasus).find(p => p.id.startsWith('ayah:'))!;
    return rapikanOrang(kasus, jawabPilihan(kasus, ayahJanin, id['ayah']!)).kasus;
  });
  periksa('kakek + saudara + ibu hamil dari ayah', ibuHamilDariAyah,
    ['ibu=1/6 kakek=5/18 ditahan=5/9', 'ibu=1/6 kakek=5/18 sdr=5/27 ditahan=10/27', 'ibu=1/6 kakek=2/3 ditahan=1/6', 'MAUQUF_SEMUA K13a-2']);
  const satuHilang = 'istri=1/8 lk=7/16 ditahan=7/16';
  periksa('istri + 2 anak lk, satu hilang', () => hilang(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['lk', 'ANAK_LK'], ['hilang', 'ANAK_LK']), 'hilang'), sama(satuHilang));

  const duaAnak = () => keluarga('L', ...yatim, ['lk', 'ANAK_LK'], ['khuntsa', 'ANAK_LK']);
  // [K13c-1] [SYF][HNB] bagian terkecil; [HNF] bagian paling merugikan khuntsa; [MLK] separuh-separuh.
  periksa('khuntsa masih diharapkan jelas', () => khuntsa(duaAnak(), 'khuntsa'),
    ['khuntsa=1/3 lk=1/2 ditahan=1/6', 'khuntsa=1/3 lk=1/2 ditahan=1/6', 'khuntsa=1/3 lk=2/3', 'khuntsa=5/12 lk=7/12']);
  periksa('khuntsa tidak diharapkan jelas', () => khuntsa(duaAnak(), 'khuntsa', 'tidakDiharapkanJelas'),
    ['khuntsa=1/3 lk=1/2 ditahan=1/6', 'khuntsa=5/12 lk=7/12', 'khuntsa=1/3 lk=2/3', 'khuntsa=5/12 lk=7/12']);
  periksa('kakek + saudara + saudara khuntsa', () => khuntsa(keluarga('L', ...yatim, ['kakek', 'KAKEK'], ['sdr', 'SAUDARA_KANDUNG'], ['khuntsa', 'SAUDARA_KANDUNG']), 'khuntsa'),
    ['kakek=1/3 khuntsa=1/5 sdr=1/3 ditahan=2/15', 'kakek=1/3 khuntsa=1/5 sdr=1/3 ditahan=2/15', 'kakek=1/1', 'kakek=11/30 khuntsa=4/15 sdr=11/30']);
  periksa('akdariyyah dengan saudara khuntsa', () => khuntsa(keluarga('P', ['suami', 'SUAMI'], ['ibu', 'IBU'], ['ayah', 'AYAH', 'sebelum'], ['kakek', 'KAKEK'], ['khuntsa', 'SAUDARI_KANDUNG']), 'khuntsa'),
    ['ibu=2/9 kakek=1/6 suami=1/3 ditahan=5/18', 'ibu=2/9 kakek=1/6 suami=1/3 ditahan=5/18', 'ibu=1/3 kakek=1/6 suami=1/2', 'ibu=5/18 kakek=25/108 khuntsa=2/27 suami=5/12']);
});

describe('gabungan', () => {
  periksa('wafat berurutan + kehamilan', () => hamil(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sesudah', PW, 'istri']), 'istri'),
    ['istri=1/8 ditahan=7/8', 'istri=25/144 ditahan=119/144', 'istri=13/48 ditahan=35/48', 'MAUQUF_SEMUA K13a-2']);

  const serentakDanUrutan = () => bersama(keluarga('L', ['ayah', 'AYAH', 'sebelum'], ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sebelum'], ['pr', 'ANAK_PR'], ['nenek', 'IBU', 'sesudah']), 'budi', 'serentak');
  const bersamaLaluUrutan = 'terpisah [PEWARIS: istri=1/8 pr=7/8] [budi: pr=1/1]';
  periksa('wafat bersamaan + berurutan', serentakDanUrutan, [bersamaLaluUrutan, bersamaLaluUrutan, 'TIDAK_DIDUKUNG R14-4', 'TIDAK_DIDUKUNG R09-7,R14-4']);

  const ayahAnak = () => bersama(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sebelum'], ['sdr', 'SAUDARA_KANDUNG']), 'budi', 'tidakDiketahui');
  const terpisah = 'terpisah [PEWARIS: istri=1/4 sdr=3/4] [budi: sdr=1/1]';
  // [K13d-1] [HNB] tilad: budi mewarisi ayahnya, dan ayahnya mewarisi harta asli budi.
  periksa('urutan wafat ayah-anak tidak diketahui', ayahAnak,
    [terpisah, 'tilad [PEWARIS: istri=1/8 sdr=7/8] [budi: istri=1/4 sdr=3/4]', terpisah, terpisah]);

  const denganBudi = () => keluarga('L', ...yatim, ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sebelum'], ['pr', 'ANAK_PR'], ['lk', 'ANAK_LK']);
  periksa('wafat bersamaan + kehamilan', () => hamil(bersama(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sebelum'], ['pr', 'ANAK_PR']), 'budi', 'serentak'), 'istri'), [
    'terpisah [PEWARIS: istri=1/8 ditahan=7/8] [budi: ditahan=1/1]',
    'terpisah [PEWARIS: istri=1/8 pr=7/40 ditahan=7/10] [budi: pr=1/5 ditahan=4/5]',
    'terpisah [PEWARIS: istri=1/8 pr=7/24 ditahan=7/12] [budi: pr=1/3 ditahan=2/3]',
    'terpisah [PEWARIS: MAUQUF_SEMUA] [budi: MAUQUF_SEMUA]']);
  const hartaHilang = '[PEWARIS: istri=1/8 pr=7/24 ditahan=7/12]';
  periksa('wafat bersamaan + orang hilang', () => hilang(bersama(denganBudi(), 'budi', 'tidakDiketahui'), 'lk'), [
    `terpisah ${hartaHilang} [budi: pr=1/3 ditahan=2/3]`,
    `tilad ${hartaHilang} [budi: istri=1/8 pr=7/24 ditahan=7/12]`,
    `terpisah ${hartaHilang} [budi: pr=1/3 ditahan=2/3]`,
    'TIDAK_DIDUKUNG R09-7']);
  periksa('wafat bersamaan + khuntsa', () => khuntsa(bersama(denganBudi(), 'budi', 'tidakDiketahui'), 'lk'), [
    'terpisah [PEWARIS: istri=1/8 lk=7/16 pr=7/24 ditahan=7/48] [budi: lk=1/2 pr=1/3 ditahan=1/6]',
    'tilad [PEWARIS: istri=1/8 lk=7/16 pr=7/24 ditahan=7/48] [budi: istri=1/8 lk=7/16 pr=7/24 ditahan=7/48]',
    'terpisah [PEWARIS: istri=1/8 lk=7/16 pr=7/16] [budi: lk=1/2 pr=1/2]',
    'TIDAK_DIDUKUNG R09-7']);
  const semuaDitahan = 'terpisah [PEWARIS: ditahan=1/1] [budi: ditahan=1/1]';
  periksa('wafat bersamaan + mantan istri hamil',
    () => hamil(bersama(keluarga('L', ...yatim, ['budi', 'ANAK_LK', 'sebelum'], ['sdr', 'SAUDARA_KANDUNG']), 'budi', 'serentak'), PW),
    [semuaDitahan, semuaDitahan, semuaDitahan, 'terpisah [PEWARIS: MAUQUF_SEMUA] [budi: MAUQUF_SEMUA]']);

  periksa('wafat berurutan + orang hilang', () => hilang(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sesudah'], ['hilang', 'ANAK_LK'], ['pr', 'ANAK_PR']), 'hilang'),
    ['istri=1/8 pr=7/24 ditahan=7/12', 'istri=1/8 pr=7/24 ditahan=7/12', 'istri=1/8 pr=7/24 ditahan=7/12', 'TIDAK_DIDUKUNG R09-7']);
  periksa('wafat berurutan + khuntsa', () => khuntsa(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sesudah'], ['pr', 'ANAK_PR'], ['khuntsa', 'ANAK_LK']), 'khuntsa'),
    ['istri=1/8 khuntsa=7/16 pr=7/24 ditahan=7/48', 'istri=1/8 khuntsa=7/16 pr=7/24 ditahan=7/48', 'istri=1/8 khuntsa=7/16 pr=7/16', 'TIDAK_DIDUKUNG R09-7']);
  periksa('kehamilan + khuntsa', () => hamil(khuntsa(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['khuntsa', 'ANAK_LK'], ['pr', 'ANAK_PR']), 'khuntsa'), 'istri'),
    ['istri=1/8 ditahan=7/8', 'istri=1/8 khuntsa=7/48 pr=1/8 ditahan=29/48', 'istri=1/8 khuntsa=7/32 pr=7/32 ditahan=7/16', 'MAUQUF_SEMUA K13a-2']);

  const orangHilangHamil = () => hamil(hilang(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['sdr', 'SAUDARA_KANDUNG']), 'sdr'), 'istri');
  it('orang hilang + kehamilan: [SYF] dan [MLK]', () => {
    expect(hitung(orangHilangHamil())).toBe('istri=1/8 ditahan=7/8');
    expect(hitung(orangHilangHamil(), 'maliki')).toBe('MAUQUF_SEMUA K13a-2');
  });

  periksa('dzawil arham + wafat berurutan', () => keluarga('L', ...yatim, ['istri', 'ISTRI'], ['putri', 'ANAK_PR', 'sebelum'], ['cucuA', 'ANAK_PR', 'sesudah', 'putri'], ['cucuB', 'ANAK_LK', undefined, 'putri']),
    ['cucuB=3/4 istri=1/4', 'TIDAK_DIDUKUNG R14-3', 'TIDAK_DIDUKUNG R14-3,R14-4', 'TIDAK_DIDUKUNG R09-9,R14-3,R14-4']);

  const budiSesudah = (...milikBudi: Anggota[]) => keluarga('L', ...yatim, ['budi', 'ANAK_LK', 'sesudah'], ...milikBudi);
  it('ahli waris beda agama di kartu kedua', () => {
    const k = budiSesudah(['cucu', 'ANAK_LK', undefined, 'budi'], ['menantu', 'ISTRI', undefined, 'budi']);
    const menantu = k.id['menantu']!;
    const kasus = { ...k.kasus, graf: { ...k.kasus.graf, orang: { ...k.kasus.graf.orang, [menantu]: { ...k.kasus.graf.orang[menantu]!, agama: 'nonIslam' as const } } } };
    for (const madzhab of ['syafii', 'hanbali', 'maliki'] as const) expect(hitung({ ...k, kasus }, madzhab)).toBe('cucu=1/1');
    expect(hitung({ ...k, kasus }, 'hanafi')).toBe('TIDAK_DIDUKUNG R06-3');
  });
  it('penyebab wafat di kartu kedua', () => {
    const k = budiSesudah(['cucu', 'ANAK_LK', undefined, 'budi'], ['menantu', 'ISTRI', undefined, 'budi']);
    const kasus = { ...k.kasus, penyebabWafat: { [k.id['budi']!]: [k.id['cucu']!] } };
    expect(hitung({ ...k, kasus })).toMatch(/menantu=1\/4/);
    for (const madzhab of ['hanbali', 'hanafi', 'maliki'] as const) expect(hitung({ ...k, kasus }, madzhab)).toMatch(/^TIDAK_DIDUKUNG/);
  });
  it('almarhum kedua tanpa ahli waris: status jelas, bukan angka', () => {
    const k = keluarga('L', ...yatim, ['istri', 'ISTRI'], ['budi', 'ANAK_LK', 'sesudah']);
    for (const madzhab of MADZHAB) expect(hitung(k, madzhab)).toBe('TIDAK_DIDUKUNG R02-1');
  });
});

describe('temuan', () => {
  // T1: angka ditahan layar Hasil (lihat kurangKarenaMazhab) selagi ada yang baru perlu ditanya di mazhab terpilih.
  it('ganti mazhab menagih orang yang baru diperlukan [K04-2]', () => {
    const k = keluarga('L', ['ayah', 'AYAH'], ['ibu', 'IBU', 'sebelum'], ['anak', 'ANAK_LK']);
    const kurang = (madzhab: Ruleset) => kurangKarenaMazhab({ ...denganMadzhab(k, madzhab), jenisKasus: 'nyata' }).map(p => p.id);
    expect(kurang('hanbali')).toEqual(['kakekNenek:PEWARIS']);
    expect([kurang('syafii'), kurang('maliki')]).toEqual([[], []]);
    expect(kurangKarenaMazhab({ ...denganMadzhab(k, 'hanbali'), jenisKasus: 'latihan' })).toEqual([]);
  });

  // Akibat T3: kakek yang terhalang ayah ditolak gerbang [HNF], jadi isian mengira ia masih perlu ditanya.
  it.fails('[hanafi] tidak menagih kakek yang terhalang ayah', () => {
    const k = keluarga('L', ['ayah', 'AYAH'], ['ibu', 'IBU', 'sebelum'], ['anak', 'ANAK_LK']);
    expect(kurangKarenaMazhab(denganMadzhab(k, 'hanafi'))).toEqual([]);
  });

  // T2: [K04] ibu menghijab semua nenek tanpa khilaf (KB 4.8), tetapi hajb.ts:83 memberi rujukan R04-9.
  const ibuDanNenek = () => keluarga('L', ['ayah', 'AYAH'], ['ibu', 'IBU'], ['anak', 'ANAK_LK'], ['nenek', 'NENEK_DARI_IBU']);
  it.each(['syafii', 'maliki'] as const)('ibu menghijab nenek [%s]', madzhab => {
    expect(hitung(ibuDanNenek(), madzhab)).toBe('anak=2/3 ayah=1/6 ibu=1/6');
  });
  it.fails.each(['hanbali', 'hanafi'] as const)('ibu + nenek tercatat tetap dihitung [%s]', madzhab => {
    expect(hitung(ibuDanNenek(), madzhab)).toBe('anak=2/3 ayah=1/6 ibu=1/6');
  });

  // T3: rujukan R06-3 dipakai untuk semua hajb; KB 18 hanya mencatat beda [HNF] pada kakek vs saudara (K05-1).
  it.fails('[hanafi] anak lk menghijab cucu lk tetap dihitung', () => {
    expect(hitung(keluarga('L', ['anak', 'ANAK_LK'], ['cucu', 'CUCU_LK']), 'hanafi')).toBe('anak=1/1');
  });

  // T4: [K13a] [K13b] [HNB][HNF] istri mendapat 1/8 di semua kemungkinan; aplikasi menolak karena salah satu dunia bersisa.
  it.fails.each(['hanbali', 'hanafi'] as const)('orang hilang + kehamilan [%s]', madzhab => {
    const k = hamil(hilang(keluarga('L', ...yatim, ['istri', 'ISTRI'], ['sdr', 'SAUDARA_KANDUNG']), 'sdr'), 'istri');
    expect(hitung(k, madzhab)).toBe('istri=1/8 ditahan=7/8');
  });
});
