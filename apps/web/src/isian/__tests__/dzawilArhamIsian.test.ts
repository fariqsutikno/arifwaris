// Dzawil arham di isian per almarhum: kapan ditanya, angka waris, dan tidak ada kerabat yang hilang diam-diam. [bab 14]
import { describe, expect, it } from 'vitest';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { tambahAhliWaris } from '../../checklist';
import { HUBUNGAN, selesaikanJalur, type Jawaban, type KunciHubungan } from '../../hubunganPohon';
import { dariJson, kasusBaru, keJson, type Kasus } from '../../kasus';
import { sebutan } from '../sebutan';
import { daftarKartu, tempatOrang } from '../pertanyaan';
import { aturKeadaan, hapusOrang, jawabAda, jawabPilihan, rapikanOrang, tambahKerabat } from '../perubahan';
import { bagian, cari, isi, jawab, lengkapi, semua, susun } from './keluargaUji';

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

it("'ammah sebagai ayah, khal sebagai ibu: 2/3 dan 1/3 [R14-5]", () => {
  const bibi = tambahHubungan(siap(...YATIM), 'bibiDariAyah');
  const paman = tambahHubungan(bibi.kasus, 'pamanDariIbu');
  expect(bagian(paman.kasus)).toEqual({ [bibi.id]: '2/3', [paman.id]: '1/3' });
});

// Yang diketuk di dialog tambah = yang tertulis untuk orangnya.
it.each([
  ['kakekDariIbu', 'Kakek dari ibu'], ['bibiDariAyah', 'Bibi dari ayah'], ['bibiDariIbu', 'Bibi dari ibu (khalah)'],
  ['pamanDariIbu', 'Paman dari ibu (khal)'], ['pamanSeibuAyah', 'Paman seibu dari ayah'],
] as const)('sebutan %s sama dengan pilihannya', (hubungan, label) => {
  const { kasus, id } = tambahHubungan(siap(...YATIM), hubungan);
  expect(HUBUNGAN[hubungan].label).toBe(label);
  expect(sebutan(kasus, id)).toBe(label);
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
const LEWAT_ISTRI = ['mertua', 'iparSaudaraPasangan', 'anakTiri'];
/** Perubahan nyata yang tak menyangkut kerabat yang diuji: tambah anak laki-laki, hapus istri. */
function ubahTakBerhubungan(kasus: Kasus, id: IdOrang, nama: string): Array<[string, Kasus]> {
  const hasil: Array<[string, Kasus]> = [['tambah anak', lengkapi(susun(kasus, [PW, 'ANAK_LK']).kasus)]];
  const idIstri = kasus.graf.pernikahan.find(nikah => nikah.idSuami === PW)!.idIstri;
  const tempat = semua(kasus).find(p => p.orang.includes(idIstri));
  // Yang hubungannya hanya lewat istri memang ikut terputus.
  if (tempat && idIstri !== id && !LEWAT_ISTRI.includes(nama)) hasil.push(['hapus istri', hapusOrang(kasus, tempat, idIstri)]);
  return hasil;
}
/** Tanpa pertanyaan sejak awal: bukan ahli waris dan bukan dzawil arham, hanya dicatat di pohon. */
const TANPA_PERTANYAAN = ['mertua', 'iparSaudaraPasangan', 'menantu', 'iparPasanganSaudara', 'anakTiri', 'ayahTiri', 'ibuTiri', 'saudaraTiri', 'besan', 'cucuMenantu'];
function bertahan(kasus: Kasus, id: IdOrang, nama: string) {
  expect(semua(kasus).some(p => p.orang.includes(id)) || TANPA_PERTANYAAN.includes(nama), `${nama} punya pertanyaan`).toBe(true);
  for (const [apa, diubah] of ubahTakBerhubungan(kasus, id, nama)) {
    const rapi = rapikanOrang(kasus, diubah);
    expect(rapi.lenyap, apa).not.toContain(id);
    expect(rapi.kasus.graf.orang[id], apa).toBeDefined();
    expect(rapi.kasus.graf.orang[id]!.penghubung, apa).toBeFalsy();
  }
}

describe('tiap jenis kerabat tidak hilang diam-diam', () => {
  const dasar = () => (PERLU: KunciHubungan[]) => PERLU.reduce((kasus, satu) => ({ ...kasus, graf: grafHubungan(kasus, satu, JAWABAN).graf }), keluarga(...BASIS).kasus);

  it.each(Object.keys(HUBUNGAN) as KunciHubungan[])('hubungan %s: kasus lama', kunci => {
    const awal = dasar()(PERLU_DULU[kunci] ?? []);
    const hasil = grafHubungan(awal, kunci, JAWABAN);
    bertahan(lengkapi({ ...awal, graf: hasil.graf }), hasil.idBaru, kunci);
  });

  it.each(Object.keys(HUBUNGAN) as KunciHubungan[])('hubungan %s: ditambahkan lewat pertanyaan', kunci => {
    const awal = dasar()(PERLU_DULU[kunci] ?? []);
    const p = { id: DA, milik: PW, bentuk: 'orang' as const, teks: '', pendek: '', kunci: [], orang: [], kurang: null, ringkas: '' };
    const sesudah = tambahKerabat(awal, p, grafHubungan(awal, kunci, JAWABAN).graf);
    const id = orangBaru(awal, sesudah);
    const rapi = rapikanOrang(awal, sesudah);
    expect(rapi.lenyap).toEqual([]);
    expect(rapi.kasus.graf.orang[id]).toBeDefined();
    const tempat = semua(rapi.kasus).find(p => p.orang.includes(id))!;
    bertahan(lengkapi(aturKeadaan(rapi.kasus, tempat, id, 'hidup')), id, kunci);
  });

  // `saudaraKakek` = saudara laki-laki kakek, yaitu paman ayah bagi almarhum [R03-2].
  const KUNCI_PER_KELOMPOK: Record<string, KunciAhliWaris[]> = {
    kakekNenek: ['KAKEK', 'NENEK_DARI_AYAH', 'NENEK_DARI_IBU'],
    saudara: ['SAUDARA_KANDUNG', 'SAUDARI_KANDUNG', 'SAUDARA_SEBAPAK', 'SAUDARI_SEBAPAK', 'SAUDARA_SEIBU', 'SAUDARI_SEIBU'],
    jauh: ['KEPONAKAN_KANDUNG', 'KEPONAKAN_SEBAPAK', 'PAMAN_KANDUNG', 'PAMAN_SEBAPAK', 'SEPUPU_KANDUNG', 'SEPUPU_SEBAPAK'],
    saudaraKakek: ['SAUDARA_KANDUNG', 'SAUDARA_SEBAPAK'],
  };
  const jenis = Object.entries(KUNCI_PER_KELOMPOK).flatMap(([kelompok, daftar]) => daftar.map((kunci): [string, KunciAhliWaris] => [kelompok, kunci]));
  it.each(jenis)('%s %s: kasus lama', (kelompok, kunci) => {
    let kasus = keluarga(...YATIM, [PW, 'ISTRI']).kasus;
    let milik = PW;
    if (kelompok === 'saudaraKakek') {
      const kakek = susun(kasus, [PW, 'KAKEK', 'sebelum']);
      kasus = kakek.kasus;
      milik = kakek.id[0]!;
    }
    const graf = tambahAhliWaris(kasus.graf, milik, kunci);
    const id = Object.keys(graf.orang).find(satu => !graf.orang[satu]!.penghubung && (!kasus.graf.orang[satu] || kasus.graf.orang[satu]!.penghubung))!;
    bertahan(lengkapi({ ...kasus, graf }), id, kunci);
  });
});

// ─── Putaran perbaikan 1 ───────────────────────────────────────────────────────

const simpan = (kasus: Kasus, hubungan: KunciHubungan, jawaban: Jawaban = {}): { kasus: Kasus; id: IdOrang } => {
  const hasil = grafHubungan(kasus, hubungan, jawaban);
  return { kasus: { ...kasus, graf: hasil.graf }, id: hasil.idBaru };
};
/** Seperti di layar: hapus dari pertanyaan tempatnya, lalu rapikan. */
function hapus(kasus: Kasus, id: IdOrang) {
  return rapikanOrang(kasus, hapusOrang(kasus, semua(kasus).find(p => p.orang.includes(id))!, id));
}

describe('menghapus kakek dari ibu atau buyut tidak memutus nasab keluarga sendiri', () => {
  it.each<[string, 'kandung' | 'sebapak']>([['khalah kandung', 'kandung'], ['khalah sebapak', 'sebapak']])('%s + khalah seibu: 3/4 dan 1/4 tetap', (_, jalur) => {
    const satu = tambahHubungan(siap(...YATIM), 'bibiDariIbu', { jalur });
    const dua = tambahHubungan(satu.kasus, 'bibiDariIbu', { jalur: 'seibu' });
    const harapan = { [satu.id]: '3/4', [dua.id]: '1/4' };
    expect(bagian(dua.kasus)).toEqual(harapan);
    for (const [hubungan, jawaban] of [['kakekDariIbu', {}], ['buyut', { jenisKelamin: 'L', pilihan: ['ibu', 'ayah'] }]] as Array<[KunciHubungan, Jawaban]>) {
      const leluhur = tambahHubungan(dua.kasus, hubungan, jawaban);
      const rapi = hapus(leluhur.kasus, leluhur.id);
      expect(rapi.lenyap).toEqual([leluhur.id]);
      expect(bagian(lengkapi(rapi.kasus))).toEqual(harapan);
    }
  });

  it('kakek dari ibu milik istri yang wafat: istri dan anaknya tidak ikut hilang', () => {
    const awal = keluarga(...YATIM, [PW, 'ISTRI', 'sesudah']);
    const istriId = awal.id[2]!;
    const dasar = susun(awal.kasus, [istriId, 'AYAH']);
    const lengkap = lengkapi(dasar.kasus);
    const rapi = hapus(lengkap, dasar.id[0]!);
    expect(rapi.lenyap).toEqual([dasar.id[0]]);
    expect(rapi.kasus.graf.orang[istriId]).toBeDefined();
  });
});

describe('hanya dzawil arham yang menjawab "Ya"', () => {
  const ya = (kasus: Kasus) => jawabAda(kasus, cari(kasus, DA)!, true);

  const wafatDulu = (kasus: Kasus, id: IdOrang): Kasus => ({ ...kasus, belumDiisi: (kasus.belumDiisi ?? []).filter(satu => satu !== id),
    graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [id]: { ...kasus.graf.orang[id]!, statusHidup: 'wafat' } } } });

  it('buyut wafat saja belum menjawab', () => {
    const awal = ya(siap(...YATIM));
    const sesudah = tambahKerabat(awal, cari(awal, DA)!, grafHubungan(awal, 'buyut', { jenisKelamin: 'L', pilihan: ['ayah', 'ayah'] }).graf);
    const id = orangBaru(awal, sesudah);
    const kasus = wafatDulu(sesudah, id);
    expect(cari(kasus, DA)!.orang).toEqual([id]);
    expect(cari(kasus, DA)!.kurang).toContain('Tambah kerabat dzawil arham');
  });

  it('keponakan laki-laki (bukan dzawil arham) di pertanyaan lain tidak membuat "Ya" terjawab', () => {
    const awal = ya(siap(...YATIM, [PW, 'SAUDARA_KANDUNG', 'sebelum']));
    const sesudah = tambahKerabat(awal, cari(awal, DA)!, grafHubungan(awal, 'keponakan', { jenisKelamin: 'L' }).graf);
    const id = orangBaru(awal, sesudah);
    const kasus = wafatDulu(sesudah, id);
    expect(cari(kasus, DA)!.orang).toEqual([]);
    expect(cari(kasus, DA)!.kurang).toContain('Tambah kerabat dzawil arham');
  });
});

describe('yang ikut terhitung punya tempat, tanpa disebut dzawil arham', () => {
  it('buyut dari berkas lama (anak pr + buyut) bertempat dan bisa dihapus', () => {
    const awal = lengkapi(keluarga(...YATIM, [PW, 'ANAK_PR']).kasus);
    const buyut = simpan(awal, 'buyut', { jenisKelamin: 'L', pilihan: ['ayah', 'ayah'] });
    expect(Object.values(bagian(buyut.kasus)).sort()).toEqual(['1/2', '1/2']);
    const tanya = cari(buyut.kasus, `kerabatLain:${PW}`)!;
    expect(tanya.orang).toEqual([buyut.id]);
    expect(tanya.teks).toMatch(/^Apakah .+ punya kerabat lain\?$/);
    expect(tanya.keterangan).toBe('Yang sudah tercatat di kasus ini ada di bawah.');
    // Tautan "ubah" di Periksa dan Hasil membuka pertanyaan tempat orangnya.
    expect(tempatOrang(buyut.kasus, buyut.id)).toEqual({ idTanya: `kerabatLain:${PW}`, milik: PW });
    for (const kartu of daftarKartu(buyut.kasus)) for (const p of kartu.daftar) for (const id of p.orang) {
      expect(tempatOrang(buyut.kasus, id)).toEqual({ idTanya: p.id, milik: kartu.milik });
    }
    expect(tanya.teks).not.toContain('dzawil arham');
    expect(tanya.pendek).not.toMatch(/dzawil arham/i);
    expect(tanya.kurang).toBeNull();
    expect(buyut.kasus.jawaban?.[DA]).toBeUndefined();
    expect(hapus(buyut.kasus, buyut.id).lenyap).toEqual([buyut.id]);
  });
});

describe('yang terputus karena penghapusan ikut dihapus dan disebut', () => {
  it.each<[KunciHubungan, KunciAhliWaris]>([['mertua', 'ISTRI'], ['iparSaudaraPasangan', 'ISTRI'], ['anakTiri', 'ISTRI'], ['menantu', 'ANAK_LK']])('%s', (hubungan, induk) => {
    const awal = keluarga(...YATIM, [PW, induk]);
    const lain = simpan(lengkapi(awal.kasus), hubungan, { jenisKelamin: 'L' });
    const rapi = hapus(lain.kasus, awal.id[2]!);
    expect(rapi.kasus.graf.orang[lain.id]).toBeUndefined();
    expect(rapi.lenyap).toContain(lain.id);
  });
});

describe('ringkasan', () => {
  it('"Ya" yang orangnya tercatat di pertanyaan lain tidak diringkas "Tidak ada"', () => {
    const awal = keluarga(...YATIM, [PW, 'ANAK_PR', 'sebelum']);
    const { kasus } = tambahHubungan(lengkapi(awal.kasus), 'cucu', { jenisKelamin: 'P' });
    expect(cari(kasus, DA)!.ringkas).toBe('Ya');
  });
});

describe('sebutan lewat almarhum keturunannya', () => {
  it('keturunan yang bernama tetap bisa jadi rujukan', () => {
    const awal = keluarga(...YATIM, [PW, 'ANAK_PR', 'sebelum']);
    const cucu = isi(awal.kasus, awal.id[2]!, 'ANAK_PR', 'hidup', { nama: 'Budi' });
    const orang = { ...cucu.kasus.graf.orang, SUAMI: { id: 'SUAMI', jenisKelamin: 'L' as const, statusHidup: 'hidup' as const, agama: 'islam' as const },
      [cucu.id]: { ...cucu.kasus.graf.orang[cucu.id]!, idAyah: 'SUAMI' } };
    expect(sebutan({ ...cucu.kasus, graf: { ...cucu.kasus.graf, orang } }, 'SUAMI')).toContain('Budi');
  });
});

describe('yang bertempat hanya karena terhitung punya pertanyaannya sendiri', () => {
  const KL = `kerabatLain:${PW}`;
  it('buyut mafqud + istri: "Tidak" dzawil arham tidak menghapusnya, kasusnya selesai, 3 saham ditahan [R13-6]', () => {
    const awal = keluarga(...YATIM, [PW, 'ISTRI']);
    const buyut = simpan(awal.kasus, 'buyut', { jenisKelamin: 'L', pilihan: ['ayah', 'ayah'] });
    const hilang: Kasus = { ...buyut.kasus, graf: { ...buyut.kasus.graf,
      orang: { ...buyut.kasus.graf.orang, [buyut.id]: { ...buyut.kasus.graf.orang[buyut.id]!, statusHidup: 'mafqud' } } } };
    let kasus = lengkapi(hilang);
    expect(cari(kasus, KL)!.orang).toEqual([buyut.id]);
    const da = cari(kasus, DA);
    if (da) kasus = lengkapi(rapikanOrang(kasus, jawabAda(kasus, da, false)).kasus);
    expect(kasus.graf.orang[buyut.id]).toBeDefined();
    expect(belum(kasus)).toEqual([]);
    const tampil = jalankan(kasus);
    // [R13-6] bagian kakek buyut yang mafqud ditahan.
    expect(tampil).toMatchObject({ jenis: 'taqdir', hasil: { status: 'OK', jamiah: 4n, mauquf: 3n, diberikan: { [awal.id[2]!]: 1n } } });
  });

  it('cucu yang ditambah dari dzawil arham tetap tersimpan saat ayahnya jadi masih hidup', () => {
    const awal = keluarga(...YATIM, [PW, 'ANAK_LK', 'sebelum']);
    const anak = awal.id[2]!;
    const cucu = susun(awal.kasus, [anak, 'ANAK_LK']);
    const lengkap = lengkapi(cucu.kasus);
    const tempat = semua(lengkap).find(p => p.orang.includes(anak))!;
    const rapi = rapikanOrang(lengkap, aturKeadaan(lengkap, tempat, anak, 'hidup'));
    expect(rapi.lenyap).toEqual([]);
    expect(cari(rapi.kasus, KL)!.orang).toEqual([cucu.id[0]]);
    expect(cari(rapi.kasus, KL)!.kurang).toBeNull();
  });
});
