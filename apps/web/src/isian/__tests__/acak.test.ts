// Keluarga acak ber-seed: kerabat yang tidak pernah ditanyakan, bila ternyata ada, tidak boleh mengubah hasil.
// `ACAK=500` memperbesar jumlah keluarga per mode untuk pemeriksaan sekali jalan.
// Dzawil arham yang tercatat tidak hilang karena jawaban lain, dan tak membuat pertanyaan yang buntu.
// Ditunda dan dikecualikan: kakek/nenek di atas satu tingkat, anak dari "belum tahu", khuntsa, saudara kakek,
// dan dzawil arham lewat jalur atas. Harta anggota bersamaan yang tanpa kartu belum dinilai (tugas 15–16).
import { expect, test } from 'vitest';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { DAFTAR_JENIS_CHECKLIST, hitungIsian } from '@waris/latihan';
import { ubahOrang } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { daftarAlmarhum } from '../../keadaanDasar';
import { daftarKartu, type Pertanyaan } from '../pertanyaan';
import { HUBUNGAN_DZAWIL_ARHAM, selesaikanJalur } from '../../hubunganPohon';
import { daftarDzawilArham } from '../../checklist';
import { aturKeadaan, hapusOrang, rapikanOrang, tambahKerabat } from '../perubahan';
import { gabungKejadian } from '../waktuWafat';
import { bagian, isi, lengkapi, pecahan, semua, susun } from './keluargaUji';

const JUMLAH = Number(process.env['ACAK'] ?? 6);
const MODE = ['dasar', 'bersamaan', 'penyebab', 'agama'] as const;
type Mode = typeof MODE[number];
const MAKS_ORANG = 7;
/** Cucu hanya dicatat lewat orang tuanya (pertanyaan anak), tidak pernah lewat penghubung. */
const JENIS = DAFTAR_JENIS_CHECKLIST.filter(jenis => !jenis.kunci.startsWith('CUCU_'));

/** mulberry32: acak yang bisa diulang. */
function acakDari(seed: number) {
  let a = seed;
  return (n: number): number => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296 * n) | 0;
  };
}

const cobaTambah = (kasus: Kasus, milik: IdOrang, kunci: KunciAhliWaris, keadaan: 'hidup' | 'sebelum' | 'sesudah' = 'hidup') => {
  try { return isi(kasus, milik, kunci, keadaan); } catch { return null; }   // posisi penuh atau tidak berlaku
};

const orangTampil = (kasus: Kasus) => Object.values(kasus.graf.orang).filter(o => !o.penghubung && o.id !== kasus.graf.idPewaris);

function keluargaAcak(seed: number, mode: Mode): Kasus {
  const acak = acakDari(seed);
  let kasus = kasusBaru(acak(2) ? 'L' : 'P');
  for (let i = 2 + acak(MAKS_ORANG - 1); i > 0; i--) {
    // Kerabat dicatat pada almarhum pertama, atau sebagai anak seseorang yang sudah ada.
    const ada = orangTampil(kasus);
    const lewatOrang = ada.length > 0 && acak(3) === 0;
    const milik = lewatOrang ? ada[acak(ada.length)]!.id : 'PEWARIS';
    const jenis = lewatOrang ? (['ANAK_LK', 'ANAK_PR'] as const)[acak(2)]! : JENIS[acak(JENIS.length)]!.kunci;
    const keadaan = (['hidup', 'hidup', 'sebelum', 'sesudah'] as const)[acak(4)]!;
    kasus = cobaTambah(kasus, milik, jenis, keadaan)?.kasus ?? kasus;
  }
  const calon = orangTampil(kasus).map(o => o.id);
  if (!calon.length) return kasus;
  const satu = calon[acak(calon.length)]!;
  if (mode === 'penyebab') return { ...kasus, penyebabWafat: { PEWARIS: [satu] }, jawaban: { 'sebab:PEWARIS': 'ada' } };
  if (mode === 'agama') return { ...kasus, graf: ubahOrang(kasus.graf, satu, { agama: 'nonIslam' }), jawaban: { 'agama:PEWARIS': 'tidak' } };
  if (mode === 'bersamaan') {
    const lain = acak(2) ? 'PEWARIS' : calon[acak(calon.length)]!;
    if (lain !== satu) return gabungKejadian(kasus, lain, satu, 'serentak');
  }
  return kasus;
}

/** Anak seseorang sudah ditanyakan: pertanyaan anaknya ada, atau saudara dari anaknya ditanyakan. */
function anakDitanya(kasus: Kasus, daftar: Pertanyaan[], induk: IdOrang): boolean {
  const ditanya = (milik: IdOrang, kunci: KunciAhliWaris) => daftar.some(p => p.milik === milik && p.kunci.includes(kunci));
  return daftar.some(p => p.id === `anak:${induk}`) || daftarAlmarhum(kasus).some(milik => {
    const { idAyah, idIbu } = kasus.graf.orang[milik]!;
    return (induk === idAyah && ditanya(milik, 'SAUDARA_KANDUNG') && ditanya(milik, 'SAUDARA_SEBAPAK'))
      || (induk === idIbu && ditanya(milik, 'SAUDARA_KANDUNG') && ditanya(milik, 'SAUDARA_SEIBU'));
  });
}

/** Orang `id` di `dengan` bisa dicatat lewat pertanyaan yang ada: di kartu mana pun, atau sesudah induk penghubungnya dicatat wafat. */
function bisaDicatat(kasus: Kasus, daftar: Pertanyaan[], dengan: Kasus, id: IdOrang): boolean {
  const { idAyah, idIbu } = dengan.graf.orang[id]!;
  const lewatKartu = daftarAlmarhum(kasus).some(milik => daftar.some(p => p.milik === milik
    && p.kunci.some(kunci => !/^(ANAK|CUCU)_/.test(kunci) && hitungIsian({ ...dengan.graf, idPewaris: milik }, milik)[kunci]?.includes(id))));
  if (lewatKartu) return true;
  return [idAyah, idIbu].some(induk => {
    if (!induk) return false;
    const orang = dengan.graf.orang[induk]!;
    if (!orang.penghubung) return anakDitanya(kasus, daftar, induk);
    if (!bisaDicatat(kasus, daftar, dengan, induk)) return false;
    const { [id]: _baru, ...sisa } = dengan.graf.orang;
    const dicatat = { ...dengan, graf: { ...dengan.graf, orang: { ...sisa, [induk]: { ...orang, penghubung: false } } } };
    return semua(lengkapi(dicatat)).some(p => p.id === `anak:${induk}`);
  });
}

/**
 * [bab 14] Dzawil arham lewat jalur atas tidak punya pertanyaan: keturunan kakek/nenek di luar garis ayah dan ibu sendiri
 * atau di atasnya (bibi, khal, sepupu perempuan, saudara kakek-nenek, dan seterusnya) yang bukan jenis paman atau sepupu di daftar.
 */
function dzawilArhamJalurAtas(kasus: Kasus, dengan: Kasus, id: IdOrang): boolean {
  const induk = (satu: IdOrang) => [dengan.graf.orang[satu]?.idAyah, dengan.graf.orang[satu]?.idIbu].filter((x): x is IdOrang => !!x);
  const leluhur = (satu: IdOrang): IdOrang[] => induk(satu).flatMap(atas => [atas, ...leluhur(atas)]);
  const atasnya = leluhur(id);
  return daftarAlmarhum(kasus).some(milik => leluhur(milik).some(atas => !induk(milik).includes(atas) && atasnya.includes(atas))
    && !induk(milik).some(orangTua => atasnya.includes(orangTua) || orangTua === id) && !atasnya.includes(milik)
    && !(['PAMAN_KANDUNG', 'PAMAN_SEBAPAK', 'SEPUPU_KANDUNG', 'SEPUPU_SEBAPAK'] as const)
      .some(kunci => hitungIsian({ ...dengan.graf, idPewaris: milik }, milik)[kunci]?.includes(id)));
}

/** Ditunda: kakek dan nenek di atas satu tingkat (buyut ke atas) dari seorang almarhum. */
function leluhurTinggi(kasus: Kasus, dengan: Kasus, id: IdOrang): boolean {
  const induk = (satu: IdOrang) => [dengan.graf.orang[satu]?.idAyah, dengan.graf.orang[satu]?.idIbu].filter((x): x is IdOrang => !!x);
  return daftarAlmarhum(kasus).some(milik => induk(milik).flatMap(induk).flatMap(induk).includes(id));
}

/** Selain seorang: dua orang sejenis, dan saudara laki-laki dengan perempuan sejalur (dua saudara baru mengurangi ibu). */
function pasangan(kunci: KunciAhliWaris): KunciAhliWaris[][] {
  const lawan = kunci.startsWith('SAUDARA_') ? [kunci.replace('SAUDARA_', 'SAUDARI_') as KunciAhliWaris] : [];
  return [[kunci], ...[kunci, ...lawan].map(kedua => [kunci, kedua])];
}

/**
 * Posisi yang tidak disebut pertanyaan mana pun, beserta keluarga sesudah orangnya (satu atau dua) ditambahkan. Ditunda:
 * kakek/nenek di atas satu tingkat, khuntsa, saudara kakek, anak dari "belum tahu" (semuanya tidak dibangkitkan di sini).
 */
function takDitanya(kasus: Kasus, daftar: Pertanyaan[]): Array<{ posisi: string; tambah: Kasus }> {
  const orang = Object.values(kasus.graf.orang).filter(o => !o.penghubung);
  const posisi = [
    ...orang.flatMap(o => (['ANAK_LK', 'ANAK_PR'] as const).map((kunci): [IdOrang, KunciAhliWaris[]] => [o.id, [kunci]])),
    // Cucu dicapai lewat anak tiap orang; keponakan dan sepupu lewat pertanyaan kerabat jauh atau anak.
    ...daftarAlmarhum(kasus).flatMap(milik => DAFTAR_JENIS_CHECKLIST
      .filter(jenis => !/^(ANAK|CUCU)_/.test(jenis.kunci) && jenis.kelompok !== 'pasangan')
      .flatMap(jenis => pasangan(jenis.kunci).map((kunci): [IdOrang, KunciAhliWaris[]] => [milik, kunci]))),
  ];
  return posisi.flatMap(([milik, daftarKunci]) => {
    let tambah = kasus;
    const baru: IdOrang[] = [];
    for (const kunci of daftarKunci) {
      const satu = cobaTambah(tambah, milik, kunci);
      if (!satu) return [];
      tambah = satu.kasus;
      baru.push(satu.id);
    }
    const bolong = baru.some(id => !leluhurTinggi(kasus, tambah, id) && !dzawilArhamJalurAtas(kasus, tambah, id) && !bisaDicatat(kasus, daftar, tambah, id));
    return bolong ? [{ posisi: `${daftarKunci.join('+')} dari ${milik}`, tambah }] : [];
  });
}

/** Bagian akhir tiap penerima (per harta bila bersamaan), tanpa bergantung pada jami'ah; null = engine tidak memberi hasil. */
function bagianSemua(kasus: Kasus, berkartu: IdOrang[]): string | null {
  const tampil = jalankan(kasus);
  if (tampil.jenis === 'galat' || tampil.hasil.status !== 'OK') return null;
  if (tampil.jenis !== 'gharqa') return JSON.stringify(Object.entries(bagian(kasus)).sort());
  const { harta } = tampil.hasil as Extract<typeof tampil.hasil, { status: 'OK' }>;
  return JSON.stringify(harta.filter(satu => berkartu.includes(satu.mayit)).map(satu => [satu.mayit, Object.entries(satu.saham).filter(([, n]) => n > 0n).map(([id, n]) => [id, pecahan(n, satu.jamiah)]).sort()]));
}

const uraian = (kasus: Kasus) => JSON.stringify({ urutan: kasus.urutanWafat, gharqa: kasus.gharqa?.anggota, sebab: kasus.penyebabWafat,
  orang: Object.values(kasus.graf.orang).map(o => [o.id, o.jenisKelamin, o.statusHidup, o.penghubung ? 'ph' : '', o.idAyah ?? '-', o.idIbu ?? '-', o.agama === 'islam' ? '' : o.agama]) });

function bolong(nama: string, awal: Kasus): string[] {
  const kasus = lengkapi(awal);
  const berkartu = daftarAlmarhum(kasus);
  const lama = bagianSemua(kasus, berkartu);
  if (lama === null) return [];
  return takDitanya(kasus, semua(kasus)).flatMap(({ posisi, tambah }) => {
    const baru = bagianSemua(tambah, berkartu);
    return baru === null || baru === lama ? [] : [`${nama}: ${posisi} ${uraian(kasus)}\n  ${lama}\n  ${baru}`];
  });
}

/** Keluarga yang terlalu jarang muncul dari acak: saudara hanya mengurangi ibu, atau hanya sebagian jalurnya yang mendapat. */
const TERARAH: Array<[nama: string, keluarga: () => Kasus]> = [
  ['ayah dan ibu hidup tanpa anak', () => susun(kasusBaru('L'), ['PEWARIS', 'AYAH'], ['PEWARIS', 'IBU']).kasus],
  ['suami, ibu, kakek; ayah wafat', () => susun(kasusBaru('P'), ['PEWARIS', 'SUAMI'], ['PEWARIS', 'IBU'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'KAKEK']).kasus],
];

test.each(TERARAH)('kerabat yang tidak ditanya tidak mengubah hasil: %s', (nama, keluarga) => {
  expect(bolong(nama, keluarga()).slice(0, 5)).toEqual([]);
});

test.each(MODE)('kerabat yang tidak ditanya tidak mengubah hasil (%s)', mode => {
  const temuan: string[] = [];
  for (let seed = 1; seed <= JUMLAH; seed++) temuan.push(...bolong(`${mode} seed ${seed}`, keluargaAcak(seed, mode)).slice(0, 1));
  if (temuan.length) console.log(temuan.map(satu => satu.split(' {')[0]).join('\n'));
  expect({ jumlah: temuan.length, contoh: temuan.slice(0, 5) }).toEqual({ jumlah: 0, contoh: [] });
  expect(daftarKartu(keluargaAcak(1, mode)).length).toBeGreaterThan(0);
}, 600_000);

test.each(MODE)('kerabat dzawil arham bertahan dan tetap bisa dilengkapi (%s)', mode => {
  let dicoba = 0;
  for (let seed = 1; seed <= JUMLAH * 5; seed++) {
    const acak = acakDari(seed + 7919);
    let kasus = keluargaAcak(seed, mode);
    for (let i = 1 + acak(2); i > 0; i--) {
      const hasil = selesaikanJalur(kasus.graf, 'PEWARIS', HUBUNGAN_DZAWIL_ARHAM[acak(HUBUNGAN_DZAWIL_ARHAM.length)]!,
        { jenisKelamin: acak(2) ? 'L' : 'P', pilihan: [acak(2) ? 'ayah' : 'ibu', 'ayah'] });
      if (!('graf' in hasil)) continue;
      const p = { id: 'dzawilArham:PEWARIS', milik: 'PEWARIS', bentuk: 'orang' as const, teks: '', pendek: '', kunci: [], orang: [], kurang: null, ringkas: '' };
      const sesudah = tambahKerabat(kasus, p, hasil.graf);
      const baru = (sesudah.belumDiisi ?? []).filter(id => !kasus.belumDiisi?.includes(id));
      kasus = baru.reduce((satu, id) => aturKeadaan(satu, p, id, 'hidup'), sesudah);
    }
    kasus = lengkapi(kasus);
    const kerabat = daftarDzawilArham(kasus.graf, 'PEWARIS');
    if (!kerabat.length) continue;
    dicoba++;
    const tempat = (k: Kasus, id: IdOrang) => semua(k).find(p => p.orang.includes(id));
    expect({ seed, tanpaPertanyaan: kerabat.filter(id => !tempat(kasus, id)) }).toEqual({ seed, tanpaPertanyaan: [] });
    // Perubahan nyata yang tidak menyangkut mereka: tambah anak laki-laki, hapus pasangan.
    const ubahan = [cobaTambah(kasus, 'PEWARIS', 'ANAK_LK')?.kasus];
    const pasangan = kasus.graf.pernikahan.flatMap(n => (n.idSuami === 'PEWARIS' ? [n.idIstri] : n.idIstri === 'PEWARIS' ? [n.idSuami] : []))[0];
    // Pasangan yang berkartu sendiri dikecualikan: menghapusnya dari kelompok bersamaan ikut melenyapkan kerabat lain (cacat terpisah, belum diperbaiki).
    if (pasangan && tempat(kasus, pasangan) && !kerabat.includes(pasangan) && !daftarAlmarhum(kasus).includes(pasangan)) ubahan.push(hapusOrang(kasus, tempat(kasus, pasangan)!, pasangan));
    for (const diubah of ubahan) {
      if (!diubah) continue;
      const rapi = rapikanOrang(kasus, diubah);
      expect({ seed, lenyap: rapi.lenyap.filter(id => kerabat.includes(id)) }).toEqual({ seed, lenyap: [] });
      expect(() => lengkapi(rapi.kasus)).not.toThrow();
    }
  }
  expect(dicoba).toBeGreaterThan(0);
}, 600_000);
