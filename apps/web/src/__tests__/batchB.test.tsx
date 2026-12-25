// Kritik pemilik putaran 2, batch B: sebutan keturunan/pasangan di babak lanjutan, dan pohon kecil kisah selebar kartu.
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buatSebutSimpul } from '../checklist';
import { namaSingkat } from '../keadaanOrang';
import { kasusBaru } from '../kasus';
import { BabakKisah } from '../layar/periksa/BabakKisah';
import { babakKisah } from '../kisah';
import { tambah } from './fixtures/kanvas';

/** Almarhum lk, 2 istri, 2 anak lk; Anak lk 2 wafat sesudah almarhum, beristri satu dan beranak lk satu; ayah wafat lebih dulu, ibu hidup. */
function skenarioPemilik() {
  let k = kasusBaru('L');
  let r = tambah(k, 'PEWARIS', 'ISTRI'); k = r.kasus; const istri1 = r.id;
  r = tambah(k, 'PEWARIS', 'ISTRI'); k = r.kasus; const istri2 = r.id;
  r = tambah(k, 'PEWARIS', 'ANAK_LK'); k = r.kasus; const anak1 = r.id;
  r = tambah(k, 'PEWARIS', 'ANAK_LK'); k = r.kasus; const anak2 = r.id;
  r = tambah(k, 'PEWARIS', 'AYAH', { statusHidup: 'wafat' }); k = r.kasus; const ayah = r.id;
  r = tambah(k, 'PEWARIS', 'IBU'); k = r.kasus; const ibu = r.id;
  r = tambah(k, anak2, 'ISTRI'); k = r.kasus; const menantu = r.id;
  r = tambah(k, anak2, 'ANAK_LK', { idIbu: menantu }); k = r.kasus; const cucu = r.id;
  return { kasus: { ...k, urutanWafat: [anak2] }, istri1, istri2, anak1, anak2, ayah, ibu, menantu, cucu };
}

describe('sebutan di babak lanjutan (B1, B2)', () => {
  it('cucu disebut menurut hubungannya ke almarhum utama, bukan "Anak laki-laki 1"', () => {
    const { kasus, cucu, anak1 } = skenarioPemilik();
    expect(namaSingkat(kasus, cucu)).toBe('Cucu laki-laki');
    expect(namaSingkat(kasus, anak1)).toBe('Anak laki-laki ke-1');
  });

  it('dua cucu: bernomor menurut hubungan ke almarhum utama', () => {
    const { kasus, anak2 } = skenarioPemilik();
    const dua = tambah(kasus, anak2, 'ANAK_LK');
    const nama = Object.values(dua.kasus.graf.orang).filter(o => o.idAyah === anak2).map(o => namaSingkat(dua.kasus, o.id));
    expect(nama.sort()).toEqual(['Cucu laki-laki ke-1', 'Cucu laki-laki ke-2']);
  });

  it('pasangan keturunan disebut "Istri/Suami {sebutan}" di pohon, bukan "Kerabat"', () => {
    const { kasus, menantu } = skenarioPemilik();
    expect(buatSebutSimpul(kasus.graf)(menantu)).toBe('Istri Anak laki-laki ke-2');
    const dengan = tambah(kasus, 'PEWARIS', 'ANAK_PR');
    const suami = tambah(dengan.kasus, 'PEWARIS', 'ANAK_PR');   // anak perempuan kedua, supaya sebutannya bernomor
    const grafNikah = { ...suami.kasus.graf, orang: { ...suami.kasus.graf.orang, SUAMI_X: { id: 'SUAMI_X', jenisKelamin: 'L' as const, statusHidup: 'hidup' as const, agama: 'islam' as const } },
      pernikahan: [...suami.kasus.graf.pernikahan, { idSuami: 'SUAMI_X', idIstri: dengan.id, status: 'utuh' as const }] };
    expect(buatSebutSimpul(grafNikah)('SUAMI_X')).toBe('Suami Anak perempuan ke-1');
  });

  it('anak yang sudah wafat tetap disebut hubungannya, bukan "Kerabat"', () => {
    const { kasus, anak1 } = skenarioPemilik();
    const wafat = { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [anak1]: { ...kasus.graf.orang[anak1]!, statusHidup: 'wafat' as const } } } };
    expect(buatSebutSimpul(wafat.graf)(anak1)).toBe('Anak laki-laki ke-1');
  });
});

describe('pohon kecil kisah harta (B5)', () => {
  it('memakai kelas simpul pohon samping, keterangan wafat sebagai elemen sesudah nama, almarhum babak ditandai', () => {
    const { kasus, anak2 } = skenarioPemilik();
    const babak = babakKisah(kasus).find(b => b.idMayit === anak2)!;
    const { container } = render(<BabakKisah kasus={kasus} babak={babak} ubah={() => undefined} kirim={() => undefined} terbuka={false} saatBuka={() => undefined} saatTutup={() => undefined} />);
    expect(container.querySelector('.simpul.w-wafat.w-almarhum')).toBeNull();
    const pewaris = container.querySelector('.simpul.w-wafat')!;
    expect(pewaris.querySelector('b')!.textContent).toBe('Almarhum');
    expect(pewaris.querySelector('b ~ .keadaan')!.textContent).toBe('wafat sebelum almarhum');
    expect(container.querySelector(`[data-orang="${anak2}"]`)!.className).toContain('w-almarhum');
    expect(container.querySelector('.mini-pohon .bagan')).toBeTruthy();
  });

  it('pasangan keturunan dan cucu di pohon kecil memakai sebutan hubungan', () => {
    const { kasus, anak2, menantu, cucu } = skenarioPemilik();
    const babak = babakKisah(kasus).find(b => b.idMayit === anak2)!;
    const { container } = render(<BabakKisah kasus={kasus} babak={babak} ubah={() => undefined} kirim={() => undefined} terbuka={false} saatBuka={() => undefined} saatTutup={() => undefined} />);
    expect(container.querySelector(`[data-orang="${menantu}"] b`)!.textContent).toBe('Istri Anak laki-laki ke-2');
    expect(container.querySelector(`[data-orang="${cucu}"] b`)!.textContent).toBe('Cucu laki-laki');
    expect(container.textContent).not.toContain('Kerabat');
  });
});
