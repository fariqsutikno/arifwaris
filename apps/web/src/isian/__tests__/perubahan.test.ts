// Perubahan isian: temuan audit B1b, A3, B5, A5, lalu angka waris keluarga yang diisi hanya lewat fungsi perubahan.
import { describe, expect, test } from 'vitest';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { bacaBerkasKasus, MAKS_ORANG } from '@waris/latihan';
import { keluargaDengan } from '../../../../../packages/latihan/src/__tests__/fixtures/kasusV5';
import { tambahAhliWaris, ubahOrang } from '../../checklist';
import { kasusBaru, keJson, type Kasus } from '../../kasus';
import { daftarAlmarhum } from '../../keadaanDasar';
import { anakDari, orangNyata, orangTetap } from '../kerabat';
import { daftarKartu, dicentang, kurangOrang, type Pertanyaan } from '../pertanyaan';
import {
  adakanTetap, alasanKehamilanPenuh, alasanPenuh, alasanTetapPenuh, aturHilang, aturKeadaan, aturTetap, aturWaktu, centang, hapusOrang, jawabAda, jawabAnakSiapa,
  jawabPilihan, rapikanOrang, tambahOrang,
} from '../perubahan';
import { waktuTerpilih, type Waktu } from '../waktuWafat';
import { bagian, cari, centangHamil, isi, lengkapi, semua, susun } from './keluargaUji';

const PW = 'PEWARIS';
const tanya = (kasus: Kasus, id: string): Pertanyaan => {
  const p = cari(kasus, id);
  if (!p) throw new Error(`pertanyaan ${id} tidak ada: ${semua(kasus).map(satu => satu.id).join(', ')}`);
  return p;
};
const urutanDari = (kasus: Kasus, a: IdOrang, b: IdOrang) => tanya(kasus, `urutan:${[a, b].sort().join(':')}`);

// ─── Mengisi hanya lewat fungsi perubahan ─────────────────────────────────────

type Keadaan = 'hidup' | 'belumTahu' | Waktu;
const aturOrang = (kasus: Kasus, idTanya: string, id: IdOrang, keadaan: Keadaan): Kasus => {
  const p = tanya(kasus, idTanya);
  if (keadaan === 'hidup' || keadaan === 'belumTahu') return aturKeadaan(kasus, p, id, keadaan);
  const wafat = aturKeadaan(kasus, p, id, 'wafat');
  return aturWaktu(wafat, tanya(wafat, idTanya), id, keadaan);
};
function tambah(kasus: Kasus, idTanya: string, kunci: KunciAhliWaris, keadaan: Keadaan = 'hidup'): [Kasus, IdOrang] {
  const sesudah = tambahOrang(kasus, tanya(kasus, idTanya), kunci);
  const id = Object.keys(sesudah.graf.orang).find(satu => !kasus.graf.orang[satu] && !sesudah.graf.orang[satu]!.penghubung)!;
  return [aturOrang(sesudah, idTanya, id, keadaan), id];
}
function tetap(kasus: Kasus, idTanya: string, kunci: KunciAhliWaris, keadaan: Keadaan): [Kasus, IdOrang] {
  const [adanya, id] = adakanTetap(kasus, tanya(kasus, idTanya), kunci);
  return [aturOrang(adanya, idTanya, id!, keadaan), id!];
}

const MAKS_ALMARHUM_ACAK = 3;

/** Menjawab satu kekurangan dengan pilihan `acak`; tanpa `acak`, dengan jawaban paling pendek. */
function jawabSatu(kasus: Kasus, p: Pertanyaan, acak?: (n: number) => number): Kasus {
  const pilih = <T,>(daftar: readonly T[]): T => daftar[acak?.(daftar.length) ?? 0]!;
  // Tiap "sesudah" melahirkan satu kartu baru; tanpa batas, isian acak tidak pernah habis.
  const waktu = () => (kasus.urutanWafat.length >= MAKS_ALMARHUM_ACAK ? 'sebelum' : pilih(['sebelum', 'sebelum', 'sesudah'] as const));
  const keadaan = () => pilih(['wafat', 'hidup', 'belumTahu'] as const);
  const kurang = p.orang.find(id => kurangOrang(kasus, id) !== null);
  if (kurang) {
    const apa = kurangOrang(kasus, kurang);
    if (apa === 'waktu') return aturWaktu(kasus, p, kurang, waktu());
    if (apa === 'kabar') return aturHilang(kasus, kurang, acak?.(2) === 1);
    return aturKeadaan(kasus, p, kurang, keadaan());
  }
  if (p.bentuk === 'tetap') return aturTetap(kasus, p, p.kunci.find(kunci => !orangTetap(kasus, p.milik, kunci))!, keadaan());
  if (p.bentuk === 'orang') {
    const bolehTambah = Object.keys(kasus.graf.orang).length <= 10 && acak?.(3) === 1;
    return kasus.jawaban?.[p.id] === 'ya' || bolehTambah ? tambahOrang(kasus, p, pilih(p.kunci)) : jawabAda(kasus, p, false);
  }
  if (p.bentuk === 'anakSiapa') return jawabAnakSiapa(kasus, p, p.calon!.find(id => !kasus.jawaban?.[`anakSiapa:${p.milik}:${id}`])!, acak?.(2) === 0);
  if (p.bentuk === 'centang' && kasus.jawaban?.[p.id]) return centang(kasus, p, pilih(p.calon!), true);
  const pendek = p.id.startsWith('urutan:') ? p.pilihan![0]![0] : p.id.startsWith('agama:') ? 'ya' : /^(ibu|ayah):/.test(p.id) ? 'lain' : 'tidak';
  return jawabPilihan(kasus, p, acak ? pilih(p.pilihan!)[0] : pendek);
}
function lengkapiLewatPerubahan(awal: Kasus): Kasus {
  let kasus = awal;
  for (let langkah = 0; langkah < 200; langkah++) {
    const p = semua(kasus).find(satu => satu.kurang !== null);
    if (!p) return kasus;
    kasus = rapikanOrang(kasus, jawabSatu(kasus, p)).kasus;
  }
  throw new Error(`buntu di ${JSON.stringify(semua(kasus).find(satu => satu.kurang !== null))}`);
}

// ─── Temuan audit ─────────────────────────────────────────────────────────────

/** Ali anak yang wafat belakangan, Badu penyebab wafat almarhum pertama. */
function denganAli() {
  const { kasus, id: [ali, badu] } = susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sesudah', { nama: 'Ali' }], [PW, 'ANAK_LK', 'hidup', { nama: 'Badu' }]);
  return { kasus: lengkapi({ ...kasus, penyebabWafat: { [PW]: [badu!] }, jawaban: { 'sebab:PEWARIS': 'ada' } }), ali: ali!, badu: badu! };
}

test('B1b: "Tidak ada" untuk Ali tidak menghapus penyebab wafat almarhum pertama', () => {
  const { kasus, ali, badu } = denganAli();
  const sesudah = jawabPilihan(kasus, tanya(kasus, `sebab:${ali}`), 'tidak');
  expect(sesudah.penyebabWafat).toEqual({ [PW]: [badu] });
});

test('A3: centang di kartu Ali tercatat untuk Ali, dan penanda pindahan hilang', () => {
  const { kasus, ali, badu } = denganAli();
  const ada = jawabPilihan({ ...kasus, penyebabDipindah: true }, tanya(kasus, `sebab:${ali}`), 'ada');
  const sesudah = centang(ada, tanya(ada, `sebab:${ali}`), badu, true);
  expect(sesudah.penyebabWafat?.[ali]).toEqual([badu]);
  expect(sesudah.penyebabWafat?.[PW]).toEqual([badu]);
  expect(sesudah.penyebabDipindah).toBeUndefined();
  expect(centang(sesudah, tanya(sesudah, `sebab:${ali}`), badu, false).penyebabWafat).toEqual({ [PW]: [badu] });
});

test('centang agama mengubah orang yang dicentang saja', () => {
  const { kasus, id: [ali, badu] } = susun(kasusBaru('L'), [PW, 'ANAK_LK'], [PW, 'ANAK_LK']);
  const lengkap = lengkapi(kasus);
  const dibuka = jawabPilihan(lengkap, tanya(lengkap, `agama:${PW}`), 'tidak');
  const sesudah = centang(dibuka, tanya(dibuka, `agama:${PW}`), ali!, true);
  expect([sesudah.graf.orang[ali!]!.agama, sesudah.graf.orang[badu!]!.agama]).toEqual(['nonIslam', 'islam']);
  expect(jawabPilihan(sesudah, tanya(sesudah, `agama:${PW}`), 'ya').graf.orang[ali!]!.agama).toBe('islam');
});

test('B5: menghapus Ali melaporkan anaknya', () => {
  const { kasus, id: [ali] } = susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sebelum']);
  const [aliBeranak, cucu] = tambah(kasus, `anak:${ali}`, 'ANAK_LK');
  const sesudah = rapikanOrang(aliBeranak, hapusOrang(aliBeranak, tanya(aliBeranak, 'anak:PEWARIS'), ali!));
  expect(sesudah.lenyap).toEqual(expect.arrayContaining([ali, cucu]));
  expect(sesudah.kasus.graf.orang[cucu]).toBeUndefined();
});

test('almarhum kedua diganti "Masih hidup": kartunya hilang, keluarganya dilaporkan lalu dibuang', () => {
  const { kasus, id: [ali] } = susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sesudah']);
  const [aliPunyaKartu, istriAli] = tambah(kasus, `pasangan:${ali}`, 'ISTRI');
  const p = daftarKartu(aliPunyaKartu)[0]!.daftar.find(satu => satu.orang.includes(ali!))!;
  const sesudah = rapikanOrang(aliPunyaKartu, aturKeadaan(aliPunyaKartu, p, ali!, 'hidup'));
  expect(sesudah.lenyap).toContain(istriAli);
  expect(daftarKartu(sesudah.kasus).map(kartu => kartu.milik)).toEqual([PW]);
  expect(orangNyata(sesudah.kasus)).not.toContain(istriAli);
});

describe('A5: urutan wafat', () => {
  const tiga = () => susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK', 'sesudah']);

  test('"Bersamaan" di kartu urutan membuat kelompok', () => {
    const { kasus, id: [a, b] } = tiga();
    const sesudah = jawabPilihan(kasus, urutanDari(kasus, a!, b!), 'serentak');
    expect(sesudah.urutanWafat).toContainEqual({ anggota: [a, b], keadaan: 'serentak' });
  });
  test('kelompok dipisah lagi saat dipilih siapa yang lebih dulu', () => {
    const { kasus, id: [a, b] } = tiga();
    const kelompok = jawabPilihan(kasus, urutanDari(kasus, a!, b!), 'serentak');
    expect(jawabPilihan(kelompok, urutanDari(kelompok, a!, b!), b!).urutanWafat.slice(0, 2)).toEqual([b, a]);
  });
});

test('batas punya alasan', () => {
  const istri: Array<[IdOrang, KunciAhliWaris]> = Array.from({ length: 4 }, () => [PW, 'ISTRI']);
  const empat = susun(kasusBaru('L'), ...istri);
  expect(alasanPenuh(empat.kasus, tanya(empat.kasus, 'pasangan:PEWARIS'), 'ISTRI')).toBe('Istri paling banyak 4.');
  // Yang wafat lebih dulu tidak mengurangi jatah: ia boleh digantikan.
  const satuWafat = { ...empat.kasus, graf: { ...empat.kasus.graf, orang: { ...empat.kasus.graf.orang,
    [empat.id[0]!]: { ...empat.kasus.graf.orang[empat.id[0]!]!, statusHidup: 'wafat' as const } } } };
  expect(alasanPenuh(satuWafat, tanya(satuWafat, 'pasangan:PEWARIS'), 'ISTRI')).toBeNull();
  const besar = keluargaDengan(MAKS_ORANG);
  const penuh = { ...besar, graf: { ...besar.graf, idPewaris: 'PW' } };
  const anak = tanya(penuh, 'anak:PW');
  expect(alasanPenuh(penuh, anak, 'ANAK_LK')).toBe('Satu kasus paling banyak 200 orang.');
  expect(tambahOrang(penuh, anak, 'ANAK_LK')).toBe(penuh);
});

// ─── Yang tertinggal ──────────────────────────────────────────────────────────

const janin = (kasus: Kasus) => Object.values(kasus.graf.orang).filter(o => o.statusHidup === 'dalamKandungan');

/** Ali wafat sesudah almarhum pertama, istrinya dijawab hamil. */
function aliBeristriHamil() {
  const [kasus, ali] = tambah(kasusBaru('L'), 'anak:PEWARIS', 'ANAK_LK', 'sesudah');
  const [beristri, istri] = tambah(kasus, `pasangan:${ali}`, 'ISTRI');
  const lengkap = lengkapiLewatPerubahan(beristri);
  return { kasus: centangHamil(lengkap, ali, istri), ali, istri };
}

test.each([
  ['wafat sebelum', (kasus: Kasus, ali: IdOrang) => aturWaktu(kasus, tanya(kasus, 'anak:PEWARIS'), ali, 'sebelum')],
  ['hidup', (kasus: Kasus, ali: IdOrang) => aturKeadaan(kasus, tanya(kasus, 'anak:PEWARIS'), ali, 'hidup')],
  ['belum tahu', (kasus: Kasus, ali: IdOrang) => aturKeadaan(kasus, tanya(kasus, 'anak:PEWARIS'), ali, 'belumTahu')],
])('I1: suami janin diganti %s: janin ikut terhapus dan dilaporkan', (_, ubah) => {
  const { kasus, ali } = aliBeristriHamil();
  const [anak] = janin(kasus);
  const hasil = rapikanOrang(kasus, ubah(kasus, ali));
  expect(janin(hasil.kasus)).toEqual([]);
  expect(hasil.lenyap).toContain(anak!.id);
  expect(Object.keys(hasil.kasus.jawaban!).filter(kunci => kunci.startsWith('hamil:'))).toEqual([]);
});

test.each([
  ['dihapus', (kasus: Kasus, istri: IdOrang) => hapusOrang(kasus, tanya(kasus, 'pasangan:PEWARIS'), istri)],
  ['dijawab Tidak', (kasus: Kasus) => jawabAda(kasus, tanya(kasus, 'pasangan:PEWARIS'), false)],
  ['wafat sebelum', (kasus: Kasus, istri: IdOrang) => aturWaktu(kasus, tanya(kasus, 'pasangan:PEWARIS'), istri, 'sebelum')],
])('I1: istri hamil %s: janin ikut terhapus', (_, ubah) => {
  const [awal, istri] = tambah(kasusBaru('L'), 'pasangan:PEWARIS', 'ISTRI');
  const lengkap = lengkapiLewatPerubahan(awal);
  const kasus = centangHamil(lengkap, PW, istri);
  const selesai = rapikanOrang(kasus, ubah(kasus, istri));
  expect(janin(selesai.kasus)).toEqual([]);
  expect(selesai.lenyap).toContain(janin(kasus)[0]!.id);
});

test('I1: kehamilan yang pertanyaannya disembunyikan sementara tetap dipertahankan', () => {
  const { kasus, ali, istri } = aliBeristriHamil();
  const { [`agama:${ali}`]: _agama, [`sebab:${ali}`]: _sebab, ...jawaban } = kasus.jawaban!;
  const belumLengkap = tambahOrang({ ...kasus, jawaban }, tanya(kasus, `anak:${ali}`), 'ANAK_LK');
  expect(cari(belumLengkap, `hamilLain:${ali}`)).toBeUndefined();
  expect(janin(rapikanOrang(kasus, belumLengkap).kasus)).toHaveLength(1);
});

test('I2: ibu yang dipilih lalu dihapus ditanyakan lagi, juga bila nomornya terpakai ulang', () => {
  let kasus = kasusBaru('L');
  let bela: IdOrang; let anak: IdOrang;
  [kasus] = tambah(kasus, 'pasangan:PEWARIS', 'ISTRI');
  [kasus, bela] = tambah(kasus, 'pasangan:PEWARIS', 'ISTRI');
  [kasus, anak] = tambah(kasus, 'anak:PEWARIS', 'ANAK_LK', 'sesudah');
  kasus = jawabPilihan(kasus, tanya(kasus, `ibu:${anak}`), bela);
  const sesudah = rapikanOrang(kasus, hapusOrang(kasus, tanya(kasus, 'pasangan:PEWARIS'), bela)).kasus;
  expect(sesudah.jawaban![`ibu:${anak}`]).toBeUndefined();
  expect(tanya(sesudah, `ibu:${anak}`).kurang).not.toBeNull();
});

test('I3: yang bersamaan dengan almarhum lain tidak terbaca bersamaan di kartu pertama', () => {
  const { kasus, id: [umar, b] } = susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sebelum'], [PW, 'ANAK_LK', 'sesudah']);
  const [beranak, cucu] = tambah(kasus, `anak:${umar}`, 'ANAK_LK', 'sesudah');
  const kelompok = jawabPilihan(beranak, urutanDari(beranak, b!, cucu), 'serentak');
  expect(waktuTerpilih(kelompok, cucu, PW)).toBe('sesudah');
  const sebelum = aturWaktu(kelompok, tanya(kelompok, `anak:${umar}`), cucu, 'sebelum');
  expect(waktuTerpilih(sebelum, cucu, PW)).toBe('sebelum');
});

test('M1: batas 200 menolak dengan alasan, bukan menghasilkan berkas yang ditolak', () => {
  const besar = keluargaDengan(MAKS_ORANG);
  const penuh = { ...besar, graf: { ...besar.graf, idPewaris: 'PW' } };
  const p = { milik: 'PW', id: 'orangTua:PW' } as Pertanyaan;
  const kosong = (['AYAH', 'IBU'] as const).filter(kunci => !orangTetap(penuh, 'PW', kunci));
  expect(kosong.length).toBeGreaterThan(0);
  for (const kunci of kosong) {
    expect(alasanTetapPenuh(penuh, p, kunci)).toBe('Satu kasus paling banyak 200 orang.');
    expect(adakanTetap(penuh, p, kunci)).toEqual([penuh, undefined]);
    expect(aturTetap(penuh, p, kunci, 'hidup')).toBe(penuh);
  }
  const calon = Object.keys(penuh.graf.orang).find(id => id !== 'PW')!;
  for (const jenisKelamin of ['L', 'P'] as const) {
    const kasus = { ...penuh, graf: ubahOrang(penuh.graf, calon, { jenisKelamin }) };
    expect(alasanKehamilanPenuh(kasus, calon)).toBe('Satu kasus paling banyak 200 orang.');
    expect(centang(kasus, { milik: 'PW', id: 'hamilLain:PW', calon: [calon] } as unknown as Pertanyaan, calon, true)).toBe(kasus);
  }
});

// ─── Waktu wafat ──────────────────────────────────────────────────────────────

test('mengganti waktu wafat tidak membuang catatan yang menyangkut orang lain', () => {
  const { kasus, id: [ali] } = susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sesudah']);
  const [beranak, cucu] = tambah(kasus, `anak:${ali}`, 'ANAK_LK');
  const dicatat: Kasus = { ...beranak, dikandungSetelahWafat: { [cucu]: ali! }, peristiwa: [{ jenis: 'lahir', idOrang: cucu, sesudahWafat: ali! }] };
  const sesudah = aturWaktu(dicatat, tanya(dicatat, 'anak:PEWARIS'), ali!, 'serentak');
  expect(waktuTerpilih(sesudah, ali!, PW)).toBe('serentak');
  expect([sesudah.dikandungSetelahWafat, sesudah.peristiwa]).toEqual([dicatat.dikandungSetelahWafat, dicatat.peristiwa]);
  const kembali = aturWaktu(sesudah, tanya(sesudah, 'anak:PEWARIS'), ali!, 'sesudah');
  expect([kembali.gharqa, kembali.urutanWafat, kembali.dikandungSetelahWafat]).toEqual([undefined, [ali], dicatat.dikandungSetelahWafat]);
});

test('memilih lagi waktu yang sudah terpilih tidak menggeser urutan', () => {
  const { kasus } = susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sesudah'], [PW, 'ANAK_LK', 'sesudah']);
  const [a] = daftarAlmarhum(kasus).slice(1);
  expect(aturWaktu(kasus, tanya(kasus, 'anak:PEWARIS'), a!, 'sesudah')).toBe(kasus);
});

test('wafat bersamaan lewat pertanyaan anak susulan: dibandingkan dengan almarhum kartunya', () => {
  const { kasus, id: [umar] } = susun(kasusBaru('L'), [PW, 'ANAK_LK', 'sebelum']);
  const [sesudah, cucu] = tambah(kasus, `anak:${umar}`, 'ANAK_LK', 'serentak');
  expect(sesudah.gharqa?.anggota).toEqual([PW, cucu]);
  expect(sesudah.graf.orang[umar!]!.statusHidup).toBe('wafat');
  expect(waktuTerpilih(sesudah, cucu, PW)).toBe('serentak');
});

test('kakek tetap bisa diisi walau ayahnya kakek sudah tercatat memegang peran yang sama', () => {
  const awal = susun(kasusBaru('L'), [PW, 'KAKEK', 'sebelum']).kasus;
  const kakek = orangTetap(awal, PW, 'KAKEK')!;
  const denganBuyut = { ...awal, graf: tambahAhliWaris(awal.graf, kakek, 'AYAH', { tebakOrangTua: false }) };
  const kosong = { ...denganBuyut, graf: ubahOrang(denganBuyut.graf, kakek, { penghubung: true }) };
  const p = { milik: PW, id: 'kakekNenek:PEWARIS' } as Pertanyaan;
  expect(orangTetap(aturTetap(kosong, p, 'KAKEK', 'hidup'), PW, 'KAKEK')).toBe(kakek);
});

test('orang yang ikut terputus saat keadaan diganti tidak meninggalkan catatan, berkasnya tetap terbaca', () => {
  const { kasus, id: [ayah] } = susun(kasusBaru('L'), [PW, 'AYAH', 'sesudah']);
  const p = tanya(kasus, `pasangan:${ayah}`);
  const beristri = tambahOrang(kasus, p, 'ISTRI');
  const sesudah = aturKeadaan(beristri, tanya(beristri, 'orangTua:PEWARIS'), ayah!, 'hidup');
  expect(sesudah.belumDiisi).toBeUndefined();
  expect(bacaBerkasKasus(keJson(sesudah)).berhasil).toBe(true);
});

// ─── Satu tempat ──────────────────────────────────────────────────────────────

test('anak saudara yang wafat lebih dulu, lewat jalur mana pun, tercatat di pertanyaan anaknya', () => {
  const dasar = susun(kasusBaru('L'), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum']).kasus;
  const tanpaAnak = lengkapi(dasar);
  const [denganKeponakan] = tambah(tanpaAnak, `jauh:${PW}`, 'KEPONAKAN_KANDUNG');
  for (const awal of [tanpaAnak, denganKeponakan]) {
    const [adaUmar, umar] = tambah(awal, `saudara:${PW}`, 'SAUDARA_KANDUNG', 'sebelum');
    for (const p of semua(adaUmar).filter(satu => satu.bentuk === 'orang')) {
      for (const kunci of p.kunci.filter(satu => !alasanPenuh(adaUmar, p, satu))) {
        const sesudah = rapikanOrang(adaUmar, tambahOrang(adaUmar, p, kunci)).kasus;
        const daftar = cari(sesudah, `anak:${umar}`)?.orang ?? [];
        expect(anakDari(sesudah, umar), `${p.id} + ${kunci}`).toEqual(daftar);
      }
    }
  }
});

// ─── Angka waris ──────────────────────────────────────────────────────────────

const lengkapDari = (id: string) => (kasus: Kasus) => (cari(kasus, id) ? kasus : lengkapiLewatPerubahan(kasus));

test('B2: ayah wafat sesudahnya, ibu masih istrinya: ibu 9/48', () => {
  let kasus = jawabAda(kasusBaru('L'), tanya(kasusBaru('L'), 'pasangan:PEWARIS'), false);
  [kasus] = tambah(kasus, 'anak:PEWARIS', 'ANAK_LK');
  let ayah: IdOrang; let ibu: IdOrang;
  [kasus, ayah] = tetap(kasus, 'orangTua:PEWARIS', 'AYAH', 'sesudah');
  [kasus, ibu] = tetap(kasus, 'orangTua:PEWARIS', 'IBU', 'hidup');
  kasus = jawabPilihan(kasus, tanya(kasus, `nikah:${ayah}:${ibu}`), 'ya');
  expect(bagian(lengkapiLewatPerubahan(kasus))[ibu]).toBe('3/16');   // 9/48
});

test('B3: anak yang wafat sesudahnya anak Ani: Ani 10/48, Bela 3/48', () => {
  let kasus = kasusBaru('L');
  let ani: IdOrang; let bela: IdOrang; let anak: IdOrang;
  [kasus, ani] = tambah(kasus, 'pasangan:PEWARIS', 'ISTRI');
  [kasus, bela] = tambah(kasus, 'pasangan:PEWARIS', 'ISTRI');
  [kasus] = tambah(kasus, 'anak:PEWARIS', 'ANAK_LK');
  [kasus, anak] = tambah(kasus, 'anak:PEWARIS', 'ANAK_LK', 'sesudah');
  kasus = jawabPilihan(kasus, tanya(kasus, `ibu:${anak}`), ani);
  const hasil = bagian(lengkapiLewatPerubahan(kasus));
  expect([hasil[ani], hasil[bela]]).toEqual(['5/24', '1/16']);
});

test('B4b = KB 12.6 contoh 1: jami\'ah 6, ibu 2, saudara 1, anak lk 2, anak pr 1', () => {
  let kasus = kasusBaru('P');
  let suami: IdOrang; let ibu: IdOrang; let saudara: IdOrang; let lk: IdOrang; let pr: IdOrang;
  [kasus, suami] = tambah(kasus, 'pasangan:PEWARIS', 'SUAMI', 'sesudah');
  kasus = jawabAda(kasus, tanya(kasus, 'anak:PEWARIS'), false);
  [kasus, ibu] = tetap(kasus, 'orangTua:PEWARIS', 'IBU', 'hidup');
  [kasus] = tetap(kasus, 'orangTua:PEWARIS', 'AYAH', 'sebelum');
  kasus = lengkapDari('saudara:PEWARIS')(kasus);
  [kasus, saudara] = tambah(kasus, 'saudara:PEWARIS', 'SAUDARA_KANDUNG');
  [kasus, lk] = tambah(kasus, `anak:${suami}`, 'ANAK_LK');
  [kasus, pr] = tambah(kasus, `anak:${suami}`, 'ANAK_PR');
  expect(bagian(lengkapiLewatPerubahan(kasus))).toEqual({ [ibu]: '1/3', [saudara]: '1/6', [lk]: '1/3', [pr]: '1/6' });
});

test('MG1 diisi dari kartu: jami\'ah 16, WB 1, SB 10, WC 1, DC 4', () => {
  let kasus = jawabAda(kasusBaru('L'), tanya(kasusBaru('L'), 'pasangan:PEWARIS'), false);
  let b: IdOrang; let c: IdOrang; let wb: IdOrang; let sb: IdOrang; let wc: IdOrang; let dc: IdOrang;
  [kasus, b] = tambah(kasus, 'anak:PEWARIS', 'ANAK_LK', 'sesudah');
  [kasus, c] = tambah(kasus, 'anak:PEWARIS', 'ANAK_LK', 'sesudah');
  kasus = jawabPilihan(kasus, urutanDari(kasus, b, c), 'serentak');
  [kasus, wb] = tambah(kasus, `pasangan:${b}`, 'ISTRI');
  [kasus, sb] = tambah(kasus, `anak:${b}`, 'ANAK_LK');
  [kasus, wc] = tambah(kasus, `pasangan:${c}`, 'ISTRI');
  [kasus, dc] = tambah(kasus, `anak:${c}`, 'ANAK_PR');
  expect(bagian(lengkapiLewatPerubahan(kasus))).toEqual({ [wb]: '1/16', [sb]: '5/8', [wc]: '1/16', [dc]: '1/4' });
});

// ─── Uji acak ─────────────────────────────────────────────────────────────────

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

/** Janin selalu punya ibu hidup dan pertanyaan hamilnya (saat lengkap); jawaban ibu/ayah sama dengan graf. */
function periksaTertinggal(kasus: Kasus, di: string): void {
  const daftar = semua(kasus);
  for (const o of janin(kasus)) {
    expect(kasus.graf.orang[o.idIbu ?? '']?.statusHidup, `${di}: ibu janin`).toBe('hidup');
    if (daftar.every(p => p.kurang === null)) {
      // Lewat ibunya, atau lewat ayahnya bila ibunya tidak tercatat.
      expect(daftar.some(p => p.id.startsWith('hamilLain:') && dicentang(kasus, p).some(id => id === o.idIbu || id === o.idAyah)), `${di}: hamil`).toBe(true);
    }
  }
  for (const [kunci, nilai] of Object.entries(kasus.jawaban ?? {})) {
    const [jenis, anak = ''] = kunci.split(':');
    if ((jenis === 'ibu' || jenis === 'ayah') && nilai !== 'lain') expect(kasus.graf.orang[anak]![jenis === 'ibu' ? 'idIbu' : 'idAyah'], `${di}: ${kunci}`).toBe(nilai);
  }
}

test.each([1, 2, 3, 4, 5, 6])('isian acak lewat fungsi perubahan selalu bisa selesai (seed %i)', seed => {
  const acak = acakDari(seed);
  let kasus = kasusBaru(seed % 2 ? 'L' : 'P');
  let langkah = 0;
  for (; langkah < 250; langkah++) {
    const daftar = semua(kasus);
    expect([...daftar.flatMap(p => p.orang)].sort(), `langkah ${langkah}`).toEqual([...orangNyata(kasus)].sort());
    const p = daftar.find(satu => satu.kurang !== null);
    if (!p) break;
    // Sesekali kembali mengubah yang sudah dijawab: hapus, ganti keadaan, ganti waktu, atau "Tidak".
    const lama = langkah < 60 && acak(8) === 0 ? daftar.filter(satu => satu.orang.length) : [];
    const mundur = lama[acak(lama.length || 1)];
    const id = mundur?.orang[acak(mundur.orang.length)];
    const sesudah = !mundur || !id ? jawabSatu(kasus, p, acak)
      : [() => hapusOrang(kasus, mundur, id), () => aturKeadaan(kasus, mundur, id, 'wafat'), () => aturKeadaan(kasus, mundur, id, 'hidup'),
        () => aturWaktu(kasus, mundur, id, (['sebelum', 'sesudah', 'serentak', 'tidakDiketahui'] as const)[acak(4)]!),
        () => (mundur.bentuk === 'orang' ? jawabAda(kasus, mundur, false) : kasus)][acak(5)]!();
    kasus = rapikanOrang(kasus, sesudah).kasus;
    periksaTertinggal(kasus, `seed ${seed} langkah ${langkah}`);
  }
  expect(semua(kasus).find(p => p.kurang !== null), 'buntu').toBeUndefined();
  expect(bacaBerkasKasus(keJson(kasus)).berhasil).toBe(true);
});
