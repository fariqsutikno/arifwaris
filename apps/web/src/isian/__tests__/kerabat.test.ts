import { describe, expect, it } from 'vitest';
import { kasusBaru, type Kasus } from '../../kasus';
import { cabangLengkap, orangDenganKunci, orangNyata, pasanganBerlaku, sudahWafatSaat, tanpaJanin, tanpaOrang } from '../kerabat';
import { duaIstri, tambah } from './alat';

/** Dua anak lk; yang pertama beristri dan beranak satu. */
function keluarga() {
  const a = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK');
  const b = tambah(a.kasus, 'PEWARIS', 'ANAK_LK');
  const istri = tambah(b.kasus, a.id, 'ISTRI');
  const cucu = tambah(istri.kasus, a.id, 'ANAK_LK', { idIbu: istri.id });
  return { kasus: cucu.kasus, a: a.id, b: b.id, istri: istri.id, cucu: cucu.id };
}

describe('kerabat', () => {
  it('yang wafat bersamaan sama-sama sudah wafat saat salah satunya wafat, tetapi tetap pasangannya [R13-10]', () => {
    const { kasus, a, b, istri } = keluarga();
    const bersamaan: Kasus = { ...kasus, urutanWafat: [{ anggota: [a, istri], keadaan: 'serentak' }, b] };
    expect([...sudahWafatSaat(bersamaan, a)]).toEqual(['PEWARIS', a, istri]);
    expect(pasanganBerlaku(bersamaan, a)).toEqual([istri]);
  });

  it('pasangan yang wafat lebih dulu tidak berlaku', () => {
    const { kasus, istri1, istri2 } = duaIstri();
    const wafat = { ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang, [istri1]: { ...kasus.graf.orang[istri1]!, statusHidup: 'wafat' as const } } } };
    expect(pasanganBerlaku(wafat, 'PEWARIS')).toEqual([istri2]);
  });

  it('untuk orang yang bukan almarhum, tidak ada pasangan yang dibuang', () => {
    const { kasus, a, b, istri } = keluarga();
    expect(pasanganBerlaku({ ...kasus, urutanWafat: [a, b] }, istri)).toEqual([a]);
  });

  it('menghapus seseorang ikut menghapus keturunannya dan mengeluarkannya dari urutan wafat', () => {
    const { kasus, a, b, istri, cucu } = keluarga();
    const awal: Kasus = { ...kasus, urutanWafat: [{ anggota: [b, cucu], keadaan: 'serentak' }] };
    expect(cabangLengkap(awal, `anak:PEWARIS`, a)).toEqual([cucu]);
    const sesudah = tanpaOrang(awal, 'anak:PEWARIS', a);
    expect(orangNyata(sesudah).sort()).toEqual([b, istri].sort());
    expect(sesudah.urutanWafat).toEqual([b]);
  });

  it('janin bukan orang di daftar', () => {
    const { kasus, id } = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK', { statusHidup: 'dalamKandungan' });
    expect(orangDenganKunci(kasus, 'PEWARIS', 'ANAK_LK')).toEqual([]);
    expect(orangNyata(kasus)).toEqual([]);
    expect(tanpaJanin(kasus).graf.orang[id]).toBeUndefined();
  });
});
