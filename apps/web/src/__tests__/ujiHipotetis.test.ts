import { describe, expect, it } from 'vitest';
import { ubahOrang } from '../checklist';
import { adaJatahDzawilArham, menerima, posisiPerluDitanya } from '../ujiHipotetis';
import { keluargaBudi, keluargaKarto, tambah } from './fixtures/kanvas';
import { kasusBaru } from '../kasus';

describe('ujiHipotetis (spec kanvas 9.3)', () => {
  it('graf contoh: anak Karto beribu Sumi, Andi & Sari menerima di akhir', () => {
    const { kasus, budi, sumi, andi, rina, slamet } = keluargaKarto();
    expect(kasus.graf.orang[budi]!.idIbu).toBe(sumi);
    expect(menerima(kasus, andi)).toBe(true);
    expect(menerima(kasus, rina)).toBe(true);
    expect(menerima(kasus, slamet)).toBe(false);
  });

  it('saudara Karto tidak ditanya: ada anak laki-laki [R06-4]', () => {
    expect(posisiPerluDitanya(keluargaKarto().kasus, 'PEWARIS', 'SAUDARA_KANDUNG')).toBe(false);
  });

  it('kakek Karto ditanya: ayah sudah wafat', () => {
    expect(posisiPerluDitanya(keluargaKarto().kasus, 'PEWARIS', 'KAKEK')).toBe(true);
  });

  it('cucu dari Slamet (wafat lebih dulu) tidak ditanya: Budi masih hidup saat Karto wafat', () => {
    const { kasus, slamet } = keluargaKarto();
    expect(posisiPerluDitanya(kasus, 'PEWARIS', 'CUCU_LK', { idInduk: slamet })).toBe(false);
  });

  it('Budi tak menikah: paman tidak ditanya (ada saudara laki-laki), kakek ditanya (muqasamah) [R08-1]', () => {
    const { kasus } = keluargaBudi();
    expect(posisiPerluDitanya(kasus, 'PEWARIS', 'PAMAN_KANDUNG')).toBe(false);
    expect(posisiPerluDitanya(kasus, 'PEWARIS', 'KAKEK')).toBe(true);
  });

  it('posisi yang sudah penuh (kakek sudah diisi) tidak ditanya lagi', () => {
    expect(posisiPerluDitanya(keluargaBudi(true).kasus, 'PEWARIS', 'KAKEK')).toBe(false);
  });

  // [R13-1] syarat 1: adik yang dikandung sesudah pewaris wafat bukan ahli warisnya, jadi tidak menghalangi siapa pun.
  it('adik yang dikandung sesudah pewaris wafat tidak membuat paman dan kerabat jauh berhenti ditanya', () => {
    const dikandungBelakangan = ({ kasus, id }: ReturnType<typeof tambah>) => ({ ...kasus, dikandungSetelahWafat: { [id]: 'PEWARIS' } });
    const ibuDanAdik = tambah(tambah(kasusBaru('L'), 'PEWARIS', 'IBU').kasus, 'PEWARIS', 'SAUDARA_KANDUNG');
    expect(posisiPerluDitanya(ibuDanAdik.kasus, 'PEWARIS', 'PAMAN_KANDUNG')).toBe(false);
    expect(posisiPerluDitanya(dikandungBelakangan(ibuDanAdik), 'PEWARIS', 'PAMAN_KANDUNG')).toBe(true);
    const hanyaAdik = tambah(kasusBaru('L'), 'PEWARIS', 'SAUDARA_KANDUNG');
    expect(adaJatahDzawilArham(hanyaAdik.kasus)).toBe(false);
    expect(adaJatahDzawilArham(dikandungBelakangan(hanyaAdik))).toBe(true);
  });

  it('orang belum pasti → tetap ditanya (uji tidak dipercaya)', () => {
    const { kasus, budi } = keluargaKarto();
    const ragu = { ...kasus, graf: ubahOrang(kasus.graf, budi, { statusHidup: 'tidakDiketahui' }) };
    expect(posisiPerluDitanya(ragu, 'PEWARIS', 'SAUDARA_KANDUNG')).toBe(true);
  });

  it('Ayah hilang (mafqud): kakek ditanya karena naik saat Ayah dianggap wafat; nenek dari ibu tidak, ibu hidup [R13-8] (LAB-044)', () => {
    let r = tambah(kasusBaru('L'), 'PEWARIS', 'AYAH', { statusHidup: 'mafqud' });
    r = tambah(r.kasus, 'PEWARIS', 'IBU');
    r = tambah(r.kasus, 'PEWARIS', 'ANAK_PR');
    expect(posisiPerluDitanya(r.kasus, 'PEWARIS', 'KAKEK')).toBe(true);
    expect(posisiPerluDitanya(r.kasus, 'PEWARIS', 'NENEK_DARI_IBU')).toBe(false);
  });

});
