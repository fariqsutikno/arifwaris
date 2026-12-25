// Dzawil arham di isian per almarhum: kapan ditanya, angka waris, dan tidak ada kerabat yang hilang diam-diam. [bab 14]
import { describe, expect, it } from 'vitest';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { tambahAhliWaris } from '../../checklist';
import { HUBUNGAN, selesaikanJalur, type Jawaban, type KunciHubungan } from '../../hubunganPohon';
import { dariJson, kasusBaru, keJson, type Kasus } from '../../kasus';
import { KUNCI_PER_KELOMPOK } from '../../kelompok';
import { sebutan } from '../sebutan';
import { aturKeadaan, hapusOrang, jawabAda, jawabPilihan, rapikanOrang, tambahKerabat } from '../perubahan';
import { bagian, cari, lengkapi, semua, susun } from './keluargaUji';

const PW = 'PEWARIS';
const DA = `dzawilArham:${PW}`;
type Pasang = Parameters<typeof susun>[1];
const YATIM: Pasang[] = [[PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum']];
const keluarga = (...daftar: Pasang[]) => susun(kasusBaru('L'), ...daftar);
const siap = (...daftar: Pasang[]) => lengkapi(keluarga(...daftar).kasus);
const belum = (kasus: Kasus) => semua(kasus).filter(p => p.kurang !== null).map(p => p.id);
const orangBaru = (sebelum: Kasus, sesudah: Kasus) =>
  Object.keys(sesudah.graf.orang).find(id => !sesudah.graf.orang[id]!.penghubung && (!sebelum.graf.orang[id] || sebelum.graf.orang[id]!.penghubung))!;
function grafHubungan(kasus: Kasus, hubungan: KunciHubungan, jawaban: Jawaban = {}) {
  const hasil = selesaikanJalur(kasus.graf, PW, hubungan, jawaban);
  if (!('graf' in hasil)) throw new Error(`${hubungan}: ${JSON.stringify(hasil)}`);
  return hasil;
}
/** Lewat pertanyaannya, seperti di layar: "Ya", tambah lewat hubungan, lalu masih hidup. */
function tambahHubungan(awal: Kasus, hubungan: KunciHubungan, jawaban: Jawaban = {}): { kasus: Kasus; id: IdOrang } {
  const ya = jawabAda(awal, cari(awal, DA)!, true);
  const sesudah = tambahKerabat(ya, cari(ya, DA)!, grafHubungan(ya, hubungan, jawaban).graf);
  const id = orangBaru(awal, sesudah);
  const tempat = semua(sesudah).find(p => p.orang.includes(id))!;
  return { kasus: rapikanOrang(sesudah, aturKeadaan(sesudah, tempat, id, 'hidup')).kasus, id };
}
const istri = (kasus: Kasus) => kasus.graf.pernikahan[0]!.idIstri;

describe('kapan ditanya dan angkanya [R14-5]', () => {
  it('istri + bibi: istri 1/4, bibi 3/4 [R14-12]', () => {
    const awal = siap(...YATIM, [PW, 'ISTRI']);
    expect(cari(awal, DA)).toBeDefined();
    const { kasus, id } = tambahHubungan(awal, 'bibiDariAyah');
    expect(bagian(kasus)).toEqual({ [istri(kasus)]: '1/4', [id]: '3/4' });
    expect(cari(kasus, DA)!.orang).toEqual([id]);
    expect(belum(kasus)).toEqual([]);
    expect(sebutan(kasus, id)).toBe('Bibi dari ayah');
  });

  it('hanya bibi: 1/1 [R14-9]', () => {
    const { kasus, id } = tambahHubungan(siap(...YATIM), 'bibiDariAyah');
    expect(bagian(kasus)).toEqual({ [id]: '1/1' });
  });

  it('cucu dari anak perempuan + bibi: 1/2 dan 1/2 [R14-7]', () => {
    const awal = keluarga(...YATIM, [PW, 'ANAK_PR', 'sebelum']);
    const denganCucu = lengkapi(susun(awal.kasus, [awal.id[2]!, 'ANAK_PR']).kasus);
    const cucu = Object.values(denganCucu.graf.orang).find(o => o.idIbu === awal.id[2])!.id;
    // Cucunya sudah punya tempat di pertanyaan anak; dzawil arham menanyakan yang lain.
    expect(cari(denganCucu, DA)!.orang).toEqual([]);
    expect(cari(denganCucu, DA)!.teks).toContain('dzawil arham lain');
    const { kasus, id } = tambahHubungan(denganCucu, 'bibiDariAyah');
    expect(bagian(kasus)).toEqual({ [cucu]: '1/2', [id]: '1/2' });
  });

  it('cucu dzawil arham yang ditambah dari sini pindah ke pertanyaan anak dan tetap menjawab', () => {
    const awal = keluarga(...YATIM, [PW, 'ANAK_PR', 'sebelum']);
    const { kasus, id } = tambahHubungan(lengkapi(awal.kasus), 'cucu', { jenisKelamin: 'P' });
    expect(cari(kasus, `anak:${awal.id[2]}`)!.orang).toEqual([id]);
    expect(cari(kasus, DA)!.kurang).toBeNull();
  });

  it('ya tanpa seorang pun = belum lengkap', () => {
    const awal = siap(...YATIM);
    const ya = jawabAda(awal, cari(awal, DA)!, true);
    expect(cari(ya, DA)!.kurang).toContain('Tambah kerabat dzawil arham');
  });

  it.each<[string, Pasang[]]>([
    ['anak perempuan hidup', [...YATIM, [PW, 'ANAK_PR']]],
    ['ayah hidup', [[PW, 'AYAH']]],
    ['ibu hidup (radd)', [[PW, 'AYAH', 'sebelum'], [PW, 'IBU']]],
  ])('tidak ditanya: %s', (_, daftar) => {
    expect(cari(siap(...daftar), DA)).toBeUndefined();
  });

  it('belum ditanya selama pertanyaan sebelumnya belum dijawab; letaknya di akhir kartu', () => {
    expect(cari(keluarga(...YATIM).kasus, DA)).toBeUndefined();
    expect(semua(siap(...YATIM)).at(-1)!.id).toBe(DA);
  });

  it('almarhum kedua tidak ditanya', () => {
    const awal = siap(...YATIM, [PW, 'ISTRI', 'sesudah']);
    expect(semua(awal).filter(p => p.id.startsWith('dzawilArham:')).map(p => p.id)).toEqual([DA]);
  });

  it('suami/istri saja, "Tidak": sisa ke baitul mal, jawabannya bertahan', () => {
    const awal = siap(...YATIM, [PW, 'ISTRI']);
    expect(awal.jawaban?.[DA]).toBe('tidak');
    expect(bagian(awal)).toEqual({ [istri(awal)]: '1/4' });
    expect(cari(awal, DA)!.kurang).toBeNull();
  });

  it('"Tidak" tidak menghapus janin [R13-1]', () => {
    const putri = keluarga(...YATIM, [PW, 'ANAK_PR']);
    const janin = { id: 'JANIN', jenisKelamin: 'L' as const, statusHidup: 'dalamKandungan' as const, agama: 'islam' as const, idIbu: putri.id[2]! };
    const kasus = { ...putri.kasus, graf: { ...putri.kasus.graf, orang: { ...putri.kasus.graf.orang, JANIN: janin } } };
    const lengkap = lengkapi(kasus);
    const p = { id: DA, milik: PW, bentuk: 'orang' as const, teks: '', pendek: '', kunci: [], orang: [], kurang: null, ringkas: '' };
    expect(jawabAda(lengkap, p, false).graf.orang['JANIN']).toBeDefined();
  });

  it('simpan lalu muat ulang bertahan', () => {
    const { kasus, id } = tambahHubungan(siap(...YATIM), 'bibiDariAyah', { jalur: 'seibu' });
    const dibaca = dariJson(keJson(kasus));
    if (!dibaca.berhasil) throw new Error('tidak terbaca');
    expect(cari(dibaca.kasus, DA)!.orang).toEqual([id]);
    // Bibinya kini ikut ditanya agama dan penyebab wafat.
    expect(belum(dibaca.kasus)).toEqual([`agama:${PW}`, `sebab:${PW}`]);
  });
});

describe('penghapusan', () => {
  it('"Tidak" menghapus kerabatnya dan menyebutnya', () => {
    const { kasus, id } = tambahHubungan(siap(...YATIM), 'bibiDariAyah');
    const rapi = rapikanOrang(kasus, jawabAda(kasus, cari(kasus, DA)!, false));
    expect(rapi.lenyap).toEqual([id]);
  });

  it('menghapus kakek dari ibu tidak membawa ibu dan saudara', () => {
    const dasar = siap(...YATIM, [PW, 'SAUDARI_SEIBU', 'sebelum']);
    const { kasus, id } = tambahHubungan(dasar, 'kakekDariIbu');
    const rapi = rapikanOrang(kasus, hapusOrang(kasus, cari(kasus, DA)!, id));
    expect(rapi.lenyap).toEqual([id]);
  });

  it('cucu dari anak perempuan ikut hilang bila anaknya dihapus', () => {
    const awal = keluarga(...YATIM, [PW, 'ANAK_PR', 'sebelum']);
    const { kasus, id } = tambahHubungan(lengkapi(awal.kasus), 'cucu', { jenisKelamin: 'P' });
    const anak = awal.id[2]!;
    const rapi = rapikanOrang(kasus, hapusOrang(kasus, semua(kasus).find(p => p.orang.includes(anak))!, anak));
    expect(rapi.lenyap).toContain(id);
  });

  it('ahli waris yang muncul belakangan tidak menghapus bibi', () => {
    const { kasus, id } = tambahHubungan(siap(...YATIM), 'bibiDariAyah');
    const denganAnak = rapikanOrang(kasus, lengkapi(susun(kasus, [PW, 'ANAK_LK']).kasus));
    expect(denganAnak.lenyap).toEqual([]);
    expect(cari(denganAnak.kasus, DA)!.orang).toEqual([id]);
  });
});

// ─── Butir 8: tiap jenis kerabat punya tempat atau bertahan ────────────────────

const BASIS: Pasang[] = [[PW, 'ISTRI'], [PW, 'ANAK_PR', 'sebelum'], [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, 'SAUDARA_KANDUNG', 'sebelum']];
const PERLU_DULU: Partial<Record<KunciHubungan, KunciHubungan[]>> = {
  cicit: ['cucu'], sepupu: ['paman'], besan: ['menantu'], cucuMenantu: ['cucu'], saudaraTiri: ['ibuTiri'],
};
const JAWABAN: Jawaban = { jenisKelamin: 'L', pilihan: ['ayah', 'ayah'] };
const ubahTakBerhubungan = (kasus: Kasus): Kasus =>
  jawabPilihan(kasus, { id: `sebab:${PW}`, milik: PW, bentuk: 'centang', teks: '', pendek: '', kunci: [], orang: [], kurang: null, ringkas: '' }, 'tidak');
function bertahan(kasus: Kasus, id: IdOrang) {
  const rapi = rapikanOrang(kasus, ubahTakBerhubungan(kasus));
  expect(rapi.lenyap).toEqual([]);
  expect(rapi.kasus.graf.orang[id]?.penghubung).toBeFalsy();
  expect(rapi.kasus.graf.orang[id]).toBeDefined();
}

describe('tiap jenis kerabat tidak hilang diam-diam', () => {
  const dasar = () => (PERLU: KunciHubungan[]) => PERLU.reduce((kasus, satu) => ({ ...kasus, graf: grafHubungan(kasus, satu, JAWABAN).graf }), keluarga(...BASIS).kasus);

  it.each(Object.keys(HUBUNGAN) as KunciHubungan[])('hubungan %s: kasus lama', kunci => {
    const awal = dasar()(PERLU_DULU[kunci] ?? []);
    const hasil = grafHubungan(awal, kunci, JAWABAN);
    bertahan(lengkapi({ ...awal, graf: hasil.graf }), hasil.idBaru);
  });

  it.each(Object.keys(HUBUNGAN) as KunciHubungan[])('hubungan %s: ditambahkan lewat pertanyaan', kunci => {
    const awal = dasar()(PERLU_DULU[kunci] ?? []);
    const p = { id: DA, milik: PW, bentuk: 'orang' as const, teks: '', pendek: '', kunci: [], orang: [], kurang: null, ringkas: '' };
    const sesudah = tambahKerabat(awal, p, grafHubungan(awal, kunci, JAWABAN).graf);
    const id = orangBaru(awal, sesudah);
    const rapi = rapikanOrang(awal, sesudah);
    expect(rapi.lenyap).toEqual([]);
    expect(rapi.kasus.graf.orang[id]).toBeDefined();
    bertahan(rapi.kasus, id);
  });

  const jenis = Object.entries(KUNCI_PER_KELOMPOK).flatMap(([kelompok, daftar]) => daftar!.map((kunci): [string, KunciAhliWaris] => [kelompok, kunci]));
  it.each(jenis)('%s %s: kasus lama', (kelompok, kunci) => {
    let kasus = keluarga(...YATIM).kasus;
    let milik = PW;
    if (kelompok === 'saudaraKakek') {
      const kakek = susun(kasus, [PW, 'KAKEK', 'sebelum']);
      kasus = kakek.kasus;
      milik = kakek.id[0]!;
    }
    const graf = tambahAhliWaris(kasus.graf, milik, kunci);
    const id = Object.keys(graf.orang).find(satu => !graf.orang[satu]!.penghubung && (!kasus.graf.orang[satu] || kasus.graf.orang[satu]!.penghubung))!;
    bertahan(lengkapi({ ...kasus, graf }), id);
  });
});
