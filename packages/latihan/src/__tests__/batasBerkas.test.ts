// SEC-005: berkas/tautan tak tepercaya tidak boleh membekukan mesin hitung atau menembus lewat prototipe objek.
import { describe, expect, it } from 'vitest';
import { bacaBerkasKasus, kasusBaru } from '../kasus.js';
import { tambahAhliWaris } from '../grafAhliWaris.js';
import { keJson } from '../kasus.js';

const dasar = () => JSON.parse(keJson(kasusBaru('L')));
const baca = (isi: unknown) => bacaBerkasKasus(JSON.stringify(isi));
const galat = (isi: unknown) => { const hasil = baca(isi); return hasil.berhasil ? undefined : hasil.galat.kode; };

describe('batas masukan berkas kasus', () => {
  it('kasus biasa tetap terbaca', () => expect(baca(dasar()).berhasil).toBe(true));

  it('harta 19 digit ditolak, 18 digit diterima', () => {
    const berkas = dasar();
    berkas.tirkah.kotor = '9'.repeat(19);
    expect(galat(berkas)).toBe('NILAI_BUKAN_BULAT');
    berkas.tirkah.kotor = '9'.repeat(18);
    expect(baca(berkas).berhasil).toBe(true);
  });

  it('nama lebih dari 80 huruf ditolak', () => {
    const berkas = dasar();
    berkas.graf.orang[berkas.graf.idPewaris].nama = 'A'.repeat(81);
    expect(galat(berkas)).toBe('DATA_ORANG_RUSAK');
  });

  it('lebih dari 100 orang ditolak', () => {
    let graf = kasusBaru('L').graf;
    for (let i = 0; i < 101; i++) graf = tambahAhliWaris(graf, 'PEWARIS', 'ANAK_LK');
    expect(galat({ ...dasar(), graf })).toBe('BAGIAN_RUSAK');
  });

  it('idAyah "constructor" bukan orang yang ada', () => {
    const berkas = dasar();
    const idPewaris = berkas.graf.idPewaris;
    berkas.graf.orang[idPewaris].idAyah = 'constructor';
    expect(galat(berkas)).toBe('ORANG_TUA_TIDAK_ADA');
  });

  it('idPewaris "toString" ditolak', () => {
    const berkas = dasar();
    berkas.graf.idPewaris = 'toString';
    expect(galat(berkas)).toBe('PEWARIS_TIDAK_ADA');
  });
});
