// Temuan tinjauan akhir: keluarga yang diisi jujur lewat pertanyaan harus sampai ke angka engine yang benar.
// Semua perubahan lewat `rapikanOrang` dan `pengurangKeadaan`, seperti di layar.
import { describe, expect, test } from 'vitest';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { kasusBaru, type Kasus } from '../../kasus';
import { keadaanAwal, pengurangKeadaan } from '../../keadaan';
import { orangTetap } from '../kerabat';
import type { Pertanyaan } from '../pertanyaan';
import { aturHartaBersamaan, aturKeadaan, aturTetap, aturWaktu, jawabAnakSiapa, jawabPilihan, rapikanOrang, tambahOrang } from '../perubahan';
import type { Waktu } from '../waktuWafat';
import { bagian, cari, lengkapi, semua } from './keluargaUji';

const PW = 'PEWARIS';
const JUTA = 1_000_000n;

const terapkan = (kasus: Kasus, ubah: (k: Kasus) => Kasus): Kasus => pengurangKeadaan({ ...keadaanAwal(null, null), kasus },
  { jenis: 'UBAH_KASUS', ubah: k => rapikanOrang(k, ubah(k)).kasus }).kasus!;
function tanya(kasus: Kasus, id: string): Pertanyaan {
  const p = cari(kasus, id);
  if (!p) throw new Error(`pertanyaan ${id} tidak ada: ${semua(kasus).map(satu => satu.id).join(', ')}`);
  return p;
}
const idTanya = (kasus: Kasus) => semua(kasus).map(p => p.id);
const waktu = (kasus: Kasus, id: string, orang: IdOrang, kapan: Waktu): Kasus =>
  terapkan(terapkan(kasus, k => aturKeadaan(k, tanya(k, id), orang, 'wafat')), k => aturWaktu(k, tanya(k, id), orang, kapan));
function tambah(kasus: Kasus, id: string, kunci: KunciAhliWaris, kapan: Waktu | 'hidup' = 'hidup'): [Kasus, IdOrang] {
  const sesudah = terapkan(kasus, k => tambahOrang(k, tanya(k, id), kunci));
  const orang = Object.keys(sesudah.graf.orang).find(satu => !kasus.graf.orang[satu] && !sesudah.graf.orang[satu]!.penghubung)!;
  return [kapan === 'hidup' ? terapkan(sesudah, k => aturKeadaan(k, tanya(k, id), orang, 'hidup')) : waktu(sesudah, id, orang, kapan), orang];
}
function tetap(kasus: Kasus, milik: IdOrang, kunci: 'AYAH' | 'IBU', kapan: Waktu | 'hidup' = 'hidup'): [Kasus, IdOrang] {
  const id = `orangTua:${milik}`;
  const sesudah = terapkan(kasus, k => aturTetap(k, tanya(k, id), kunci, 'hidup'));
  const orang = orangTetap(sesudah, milik, kunci)!;
  return [kapan === 'hidup' ? sesudah : waktu(sesudah, id, orang, kapan), orang];
}
const anakSiapa = (kasus: Kasus, id: string, orang: IdOrang, ya: boolean) => terapkan(kasus, k => jawabAnakSiapa(k, tanya(k, id), orang, ya));
const pilih = (kasus: Kasus, id: string, nilai: string) => terapkan(kasus, k => jawabPilihan(k, tanya(k, id), nilai));
const berharta = (juta: bigint, jenisKelamin: 'L' | 'P' = 'L'): Kasus => {
  const dasar = kasusBaru(jenisKelamin);
  return { ...dasar, tirkah: { ...dasar.tirkah, kotor: juta * JUTA } };
};
/** Rupiah (juta) tiap penerima per harta, kelompok almarhum pertama yang wafat bersamaan. */
function hartaBersamaan(kasus: Kasus): Record<IdOrang, Record<IdOrang, bigint>> {
  const tampil = jalankan(kasus);
  if (tampil.jenis !== 'gharqa' || tampil.hasil.status !== 'OK') throw new Error(tampil.jenis);
  return Object.fromEntries(tampil.hasil.harta.map(({ mayit, nominal }) =>
    [mayit, Object.fromEntries(Object.entries(nominal).filter(([, n]) => n > 0n).map(([id, n]) => [id, n / JUTA]))]));
}

describe('C1: anak yang sudah tercatat dipilih, bukan dicatat dua kali, untuk orang tuanya yang wafat bersamaan [R13-10]', () => {
  test('suami 240 jt dan istri 60 jt, satu anak perempuan, orang tua keduanya hidup', () => {
    let k = berharta(240n);
    let istri: IdOrang; let anak: IdOrang; let ayah: IdOrang; let ibu: IdOrang; let ayahIstri: IdOrang; let ibuIstri: IdOrang;
    [k, istri] = tambah(k, `pasangan:${PW}`, 'ISTRI', 'tidakDiketahui');
    [k, anak] = tambah(k, `anak:${PW}`, 'ANAK_PR');
    [k, ayah] = tetap(k, PW, 'AYAH');
    [k, ibu] = tetap(k, PW, 'IBU');
    k = terapkan(k, satu => aturHartaBersamaan(satu, istri, 60n * JUTA));
    expect(tanya(k, `anakSiapa:${istri}`).calon).toEqual([anak]);
    k = anakSiapa(k, `anakSiapa:${istri}`, anak, true);
    expect(tanya(k, `anak:${istri}`).teks).toContain('punya anak lain?');
    [k, ayahIstri] = tetap(k, istri, 'AYAH');
    [k, ibuIstri] = tetap(k, istri, 'IBU');
    // [R04-4][R04-5] anak perempuan 1/2, ibu 1/6, ayah 1/6 dan sisanya.
    expect(hartaBersamaan(lengkapi(k))).toEqual({ [PW]: { [anak]: 120n, [ibu]: 40n, [ayah]: 80n }, [istri]: { [anak]: 30n, [ibuIstri]: 10n, [ayahIstri]: 20n } });
    expect(idTanya(k)).not.toContain(`nikah:${istri}:${PW}`);
  });

  test.each([['masih suami istri', 'ya'], ['sudah bercerai', 'tidak']])('ayah dan ibu bersamaan sesudah almarhum (%s): saudara di kartu ayah ditanyakan di kartu ibu', (_, nikah) => {
    let k = berharta(720n);
    let ayah: IdOrang; let ibu: IdOrang; let saudara: IdOrang;
    [k, ayah] = tetap(k, PW, 'AYAH', 'sesudah');
    [k, ibu] = tetap(k, PW, 'IBU', 'sesudah');
    k = pilih(k, `urutan:${[ayah, ibu].sort().join(':')}`, 'serentak');
    k = pilih(k, `nikah:${ayah}:${ibu}`, nikah);
    [k, saudara] = tambah(k, `anak:${ayah}`, 'ANAK_LK');
    // Almarhum sendiri sudah pasti anak ibunya: tidak ditanyakan.
    expect(tanya(k, `anakSiapa:${ibu}`).calon).toEqual([saudara]);
    k = anakSiapa(k, `anakSiapa:${ibu}`, saudara, true);
    expect(tanya(k, `anak:${ibu}`).keterangan).toContain('Sudah tercatat');
    expect(bagian(lengkapi(k))).toEqual({ [saudara]: '1/1' });
  });
});
