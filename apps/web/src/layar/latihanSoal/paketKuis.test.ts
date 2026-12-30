import { describe, expect, it } from 'vitest';
import { JUMLAH_MODUL } from '@waris/content';
import { daftarSoalKuis } from '../../konten/sumber';
import { bacaPaketCampur, jumlahKuisModul, modulPaket, paketKuis, soalKuisModul } from './paketKuis';
import { soalPaket } from '../belajar/KuisKonsep';
import { KODE_BERGANTUNG_CONTOH } from '../../konten/materiSementara';
import { daftarPelajaran } from '../../konten/sumber';

const SOAL_MINIMAL_PER_BAB = 5;

describe('paketKuis', () => {
  it('satu modul = paket modul utuh; paket bab KB lama tetap terbaca', () => {
    expect(paketKuis([11], 10)).toBe('modul-11');
    expect(modulPaket('modul-11')).toBe(11);
    expect(modulPaket('bab-12')).toBe(11);
    expect(soalPaket('bab-12')).toEqual(soalPaket('modul-11'));
  });
  it('kelima belas bab punya kuis yang cukup', () => {
    for (let modul = 1; modul <= JUMLAH_MODUL; modul++) expect(jumlahKuisModul(modul), `modul ${modul}`).toBeGreaterThanOrEqual(SOAL_MINIMAL_PER_BAB);
  });
  it('beberapa modul = campur dengan jumlah; tanpa modul berkuis = null', () => {
    expect(paketKuis([1, 2], 5)).toBe('campur-5-1.2');
    expect(paketKuis([], 10)).toBeNull();
  });
  it('soalPaket campur: jumlah dibatasi dan hanya dari modul itu', () => {
    const soal = soalPaket(paketKuis([1, 2], 3)!);
    expect(soal).toHaveLength(3);
    expect(soalKuisModul([1, 2])).toEqual(expect.arrayContaining(soal));
  });
  it('bukan paket campur → null', () => expect(bacaPaketCampur('modul-4')).toBeNull());
});

describe('soal kuis dari pelajaran', () => {
  it('kode unik, dan tanpa tautan ke bagian yang hanya ada di halaman pelajaran', () => {
    const kode = daftarSoalKuis().map(soal => soal.kode);
    expect(new Set(kode).size).toBe(kode.length);
    expect(JSON.stringify(daftarSoalKuis())).not.toContain('tautanBagian');
  });
  it('soal yang bergantung pada contoh pelajaran tidak ikut, dan daftarnya masih berlaku', () => {
    const diPelajaran = new Set(daftarPelajaran().flatMap(isi => isi.blok.flatMap(blok => (blok.jenis === 'soal' ? [blok.soal.kode] : []))));
    expect([...KODE_BERGANTUNG_CONTOH].filter(kode => !diPelajaran.has(kode))).toEqual([]);
    expect(daftarSoalKuis().filter(soal => KODE_BERGANTUNG_CONTOH.has(soal.kode))).toEqual([]);
  });
});
