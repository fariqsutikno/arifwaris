import { describe, expect, it } from 'vitest';
import { daftarSoalKuis } from '../../konten/sumber';
import { bacaPaketCampur, babKbDariModul, jumlahKuisModul, paketKuis } from './paketKuis';
import { soalPaket } from '../belajar/KuisKonsep';

describe('paketKuis', () => {
  it('satu modul dengan satu bab KB = paket bab utuh', () => {
    expect(babKbDariModul([1])).toEqual([1]);
    expect(paketKuis([1], 10)).toBe('bab-1');
  });
  it('modul yang memuat dua bab KB (modul 2 ← KB 2 dan 3) = campur', () => {
    expect(babKbDariModul([2])).toEqual([2, 3].filter(kb => daftarSoalKuis().some(soal => soal.bab === kb)));
  });
  it('beberapa modul = campur dengan jumlah; modul tanpa kuis = null', () => {
    expect(paketKuis([1, 2], 5)).toMatch(/^campur-5-1\./);
    expect(paketKuis([8, 12], 10)).toBeNull();
  });
  it('bacaPaketCampur dan soalPaket: jumlah dibatasi dan hanya dari bab itu', () => {
    const paket = paketKuis([1, 2], 3)!;
    expect(bacaPaketCampur(paket)?.jumlah).toBe(3);
    const soal = soalPaket(paket);
    expect(soal).toHaveLength(Math.min(3, daftarSoalKuis().filter(isi => bacaPaketCampur(paket)!.babKb.includes(isi.bab)).length));
    expect(soal.every(isi => bacaPaketCampur(paket)!.babKb.includes(isi.bab))).toBe(true);
  });
  it('jumlahKuisModul = semua soal kurasi modul itu', () => {
    expect(jumlahKuisModul(1)).toBe(daftarSoalKuis().filter(soal => soal.bab === 1).length);
  });
  it('bukan paket campur → null', () => expect(bacaPaketCampur('bab-4')).toBeNull());
});
