import { RUJUKAN } from '@waris/content';
import { describe, expect, it } from 'vitest';
import { teksKelompok } from '../hasil/ringkasan';
import { judulDalil } from '../konten/judulDalil';

const judulBerkode = (kode: string) => judulDalil(RUJUKAN.find(rujukan => rujukan.kode === kode)!);

describe('judul dalil di layar', () => {
  it('tak satu pun memuat kode madzhab', () => {
    expect(RUJUKAN.map(judulDalil).filter(judul => /\[(SYF|HNB|HNF|MLK|KH)\]/.test(judul))).toEqual([]);
  });
  it('nama madzhab menggantikan kode sesuai letaknya di kalimat', () => {
    expect(judulBerkode('R05-2')).toBe("Urutan ashabah menurut Syafi'i");
    expect(judulBerkode('R13-3')).toBe("Jumlah janin tak dibatasi (Syafi'i); >2 nadir untuk taqdir operasional");
    expect(judulBerkode('R13-15')).toBe("Syafi'i: mitra ashabah haml tidak diberi apa pun");
    expect(judulBerkode('R13-17')).toBe('Pembagian sebelum lahir boleh; Maliki menunggu');
    expect(judulBerkode('R13-19')).toBe('Metode tilad–tharif (Hanbali)');
  });
});

describe('subjudul kelompok', () => {
  it('ibu dan kakek disebut orang tua / kakek-nenek, bukan leluhur', () => {
    expect(teksKelompok('leluhur')).toBe('orang tua / kakek-nenek');
  });
});
