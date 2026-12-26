import { describe, expect, it } from 'vitest';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { acakDariBenih } from '../../acakBerbenih';
import { kasusBaru, type Kasus } from '../../kasus';
import { pasanganDari } from '../../keadaanDasar';
import { namaSingkat } from '../../keadaanOrang';
import { perluNama, pecahSebutan, sebutan, tampilkan, tandaiAkhir, teksPolos } from '../sebutan';
import { lengkapi, susun } from './keluargaUji';
import { beriNama, duaIstri, labelKotak, satuIstri, saudaraSeibuDenganJanin, tambah } from './alat';

describe('sebutan orang', () => {
  it('dua istri tanpa nama bernomor dan diminta nama; sesudah diberi nama tidak lagi', () => {
    const { kasus, istri1, istri2 } = duaIstri();
    expect([sebutan(kasus, istri1), sebutan(kasus, istri2)]).toEqual(['Istri ke-1', 'Istri ke-2']);
    expect(perluNama(kasus, istri1)).toBe(true);
    expect(perluNama(beriNama(kasus, istri1, 'Ani'), istri1)).toBe(false);
  });

  it('satu istri: "Istri", tidak diminta nama', () => {
    const { kasus, istri } = satuIstri();
    expect(sebutan(kasus, istri)).toBe('Istri');
    expect(perluNama(kasus, istri)).toBe(false);
  });

  it('nama berisi spasi saja dianggap kosong', () => {
    const { kasus, istri } = satuIstri();
    expect(sebutan(beriNama(kasus, istri, '   '), istri)).toBe('Istri');
  });

  it('dua orang bernama sama tetap bisa dibedakan', () => {
    const satu = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK', { nama: 'Ali' });
    const dua = tambah(satu.kasus, 'PEWARIS', 'ANAK_LK', { nama: 'Ali' });
    expect(tampilkan(dua.kasus, satu.id).judul).toBe('Ali');
    expect(tampilkan(dua.kasus, satu.id).asal).not.toBe(tampilkan(dua.kasus, dua.id).asal);
  });

  it('cucu dari anak perempuan yang ikut wafat: disebut lewat ibunya, bukan "Kerabat"', () => {
    const anak = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_PR');
    const cucu = tambah(anak.kasus, anak.id, 'ANAK_LK');
    const kasus = { ...cucu.kasus, urutanWafat: [anak.id] };
    expect(sebutan(kasus, cucu.id)).toBe('Anak laki-laki dari Anak perempuan');
    expect(pecahSebutan(sebutan(kasus, cucu.id))).toEqual(['Anak laki-laki', 'dari Anak perempuan']);
  });

  it('ibu suami yang diurutkan wafat sebelum suaminya: disebut lewat anaknya, bukan "Kerabat"', () => {
    const suami = tambah(kasusBaru('P'), 'PEWARIS', 'SUAMI');
    const ibu = tambah(suami.kasus, suami.id, 'IBU');
    const kasus = { ...ibu.kasus, urutanWafat: [ibu.id, suami.id] };
    expect(sebutan(kasus, ibu.id)).toBe('Ibu dari Suami');
  });

  it('saudara istri yang diurutkan wafat sebelum istri itu: disebut lewat istri', () => {
    const istri = tambah(kasusBaru('L'), 'PEWARIS', 'ISTRI');
    const saudara = tambah(istri.kasus, istri.id, 'SAUDARA_SEIBU');
    const kasus = { ...saudara.kasus, urutanWafat: [saudara.id, istri.id] };
    expect(sebutan(kasus, saudara.id)).toBe('Saudara laki-laki seibu dari Istri');
  });

  it('anak dari almarhum belakangan disebut lewat orang tuanya, bukan lewat almarhum yang wafat lebih dulu darinya', () => {
    const putra = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK');
    const putri = tambah(putra.kasus, 'PEWARIS', 'ANAK_PR');
    const suami = tambah(putri.kasus, putri.id, 'SUAMI', { statusHidup: 'wafat' });
    const cucu = tambah(suami.kasus, putri.id, 'ANAK_LK');
    const cucuLagi = tambah(cucu.kasus, putri.id, 'ANAK_LK');
    const kasus = { ...cucuLagi.kasus, urutanWafat: [putra.id, putri.id] };
    expect(sebutan(kasus, cucu.id)).toBe('Anak laki-laki ke-1 dari Anak perempuan');
    expect(sebutan(kasus, cucuLagi.id)).toBe('Anak laki-laki ke-2 dari Anak perempuan');
    expect(sebutan({ ...cucu.kasus, urutanWafat: [putra.id, putri.id] }, cucu.id)).toBe('Anak laki-laki dari Anak perempuan');
  });

  it.each([0, 1, 2])('janin dari saudara seibu yang wafat belakangan disebut janin, dengan %i anak yang sudah lahir', jumlahAnak => {
    const { kasus, janin, anak } = saudaraSeibuDenganJanin({ jumlahAnak, jumlahIstriHamil: 1 });
    expect(janin.map(id => sebutan(kasus, id))).toEqual(['Janin dari Saudara laki-laki seibu']);
    expect(anak.map(id => sebutan(kasus, id))).toEqual([[], ['Anak laki-laki dari Saudara laki-laki seibu'],
      ['Anak laki-laki ke-1 dari Saudara laki-laki seibu', 'Anak laki-laki ke-2 dari Saudara laki-laki seibu']][jumlahAnak]);
  });

  it('dua istri hamil dari saudara seibu: janin bernomor di antara sesama janin', () => {
    const { kasus, janin } = saudaraSeibuDenganJanin({ jumlahAnak: 1, jumlahIstriHamil: 2 });
    expect(janin.map(id => sebutan(kasus, id))).toEqual(['Janin ke-1 dari Saudara laki-laki seibu', 'Janin ke-2 dari Saudara laki-laki seibu']);
  });

  it('janin yang orang tuanya masih hidup disebut lewat orang tuanya, bukan lewat almarhum yang bukan orang tuanya', () => {
    const putra = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK');
    const saudari = tambah(putra.kasus, 'PEWARIS', 'SAUDARI_SEIBU');
    const keponakan = tambah(saudari.kasus, saudari.id, 'ANAK_LK');
    const istri = tambah(keponakan.kasus, keponakan.id, 'ISTRI');
    const janin = tambah(istri.kasus, keponakan.id, 'ANAK_LK', { idIbu: istri.id, statusHidup: 'dalamKandungan' });
    const kasus = { ...janin.kasus, urutanWafat: [putra.id] };
    expect(sebutan(kasus, janin.id)).toBe(`Janin dari ${sebutan(kasus, keponakan.id)}`);
  });

  it('keluarga acak dengan janin dan 2–3 almarhum: tidak ada sebutan kembar atau "ke-0"', () => {
    const acakNol1 = acakDariBenih('janin-sebutan');
    const acak = (batas: number) => Math.floor(acakNol1() * batas);
    let jumlahJaninLewatOrangTua = 0;
    for (let ke = 0; ke < 300; ke++) {
      const kasus = keluargaAcakBerjanin(acak);
      const yangDisebut = Object.values(kasus.graf.orang).filter(orang => !orang.penghubung);
      const semua = yangDisebut.map(orang => sebutan(kasus, orang.id));
      const keterangan = `keluarga ke-${ke}: ${semua.join('; ')}`;
      expect(new Set(semua).size, keterangan).toBe(semua.length);
      expect(semua.join('; '), keterangan).not.toMatch(/ke-0/);
      yangDisebut.forEach((orang, urutan) => {
        if (orang.statusHidup !== 'dalamKandungan') return;
        expect(semua[urutan], keterangan).toMatch(/^Janin/);
        if (semua[urutan]!.includes(' dari ')) jumlahJaninLewatOrangTua++;
      });
    }
    expect(jumlahJaninLewatOrangTua).toBeGreaterThan(0);
  });

  it('pasangan almarhum belakangan disebut lewat pasangannya sendiri', () => {
    const putri = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_PR');
    const putra = tambah(putri.kasus, 'PEWARIS', 'ANAK_LK');
    const menantu = tambah(putra.kasus, putra.id, 'ISTRI');
    const kasus = { ...menantu.kasus, urutanWafat: [putri.id, putra.id] };
    expect(sebutan(kasus, menantu.id)).toBe('Istri Anak laki-laki');
  });

  it('anak dari ayah beristri dua menyebut ibunya', () => {
    const { kasus, istri2 } = duaIstri();
    const anak = tambah(kasus, 'PEWARIS', 'ANAK_LK', { idIbu: istri2 });
    expect(sebutan(anak.kasus, anak.id)).toBe('Anak laki-laki dari Istri ke-2');
    expect(tandaiAkhir(anak.kasus, 'Suami Istri ke-2', [istri2])).toEqual(['Suami ', { orang: istri2 }]);
    expect(teksPolos(anak.kasus, ['Suami ', { orang: istri2 }])).toBe('Suami Istri ke-2');
  });

  it('namaSingkat, sebutan, dan label kotak pohon sama', () => {
    const { kasus, istri1, istri2 } = duaIstri();
    for (const id of [istri1, istri2]) expect(new Set([sebutan(kasus, id), namaSingkat(kasus, id), labelKotak(kasus, id)]).size).toBe(1);
  });

  it('nama isian dipakai apa adanya, huruf kecil tidak diubah', () => {
    const { kasus, istri } = satuIstri();
    expect(namaSingkat(beriNama(kasus, istri, 'al-Fatih'), istri)).toBe('al-Fatih');
  });

  it('anak pasangan yang wafat belakangan disebut lewat almarhumnya, tanpa nomor ganda', () => {
    const a = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK');
    const b = tambah(a.kasus, 'PEWARIS', 'ANAK_LK');
    const istri = tambah(b.kasus, 'PEWARIS', 'ISTRI');
    const c = tambah(istri.kasus, istri.id, 'ANAK_LK');
    const d = tambah(c.kasus, istri.id, 'ANAK_LK');
    // Ibu dua anak pewaris tidak dicatat: istri ini bukan ibu mereka.
    const orang = { ...d.kasus.graf.orang };
    for (const id of [a.id, b.id]) { const { idIbu: _ibu, ...tanpaIbu } = orang[id]!; orang[id] = tanpaIbu; }
    const kasus = { ...d.kasus, graf: { ...d.kasus.graf, orang }, urutanWafat: [istri.id] };
    const semua = [a, b, c, d].map(({ id }) => sebutan(kasus, id));
    for (const satu of semua) expect(satu.match(/ke-/g)).toHaveLength(1);
    expect(semua).toEqual(['Anak laki-laki ke-1', 'Anak laki-laki ke-2', 'Anak laki-laki ke-1 dari Istri', 'Anak laki-laki ke-2 dari Istri']);
  });

  it('nama yang berawalan "Kerabat" tetap dipakai sebagai nama', () => {
    const anak = tambah(kasusBaru('L'), 'PEWARIS', 'ANAK_LK', { nama: 'Kerabatun' });
    expect(sebutan(anak.kasus, anak.id)).toBe('Kerabatun');
  });

  it('wafat sesudah harta dibagi tidak tampil "masih hidup"', () => {
    const { kasus, istri } = satuIstri();
    expect(tampilkan({ ...kasus, wafatSesudahDibagi: [istri] }, istri).keadaan).toBe('wafat sesudah harta dibagi');
  });

  it('almarhum tanpa nama: kecil di tengah kalimat, kapital sebagai nama', () => {
    expect(sebutan(kasusBaru('L'), 'PEWARIS')).toBe('almarhum');
    expect(namaSingkat(kasusBaru('L'), 'PEWARIS')).toBe('Almarhum');
  });
});

const PERAN_ACAK: KunciAhliWaris[] = ['ANAK_LK', 'ANAK_LK', 'ANAK_PR', 'ANAK_PR', 'SAUDARA_KANDUNG', 'SAUDARI_KANDUNG', 'SAUDARA_SEIBU', 'SAUDARI_SEBAPAK', 'CUCU_LK'];

/** Almarhum pertama dan satu atau dua almarhum belakangan; tiap almarhum punya kerabat acak dan boleh punya janin. */
function keluargaAcakBerjanin(acak: (batas: number) => number): Kasus {
  let kasus = kasusBaru(acak(2) ? 'L' : 'P');
  const isiKeluarga = (idMayit: IdOrang) => {
    if (!pasanganDari(kasus, idMayit).length) kasus = tambah(kasus, idMayit, kasus.graf.orang[idMayit]!.jenisKelamin === 'L' ? 'ISTRI' : 'SUAMI').kasus;
    for (let sisa = 1 + acak(5); sisa > 0; sisa--) kasus = tambah(kasus, idMayit, PERAN_ACAK[acak(PERAN_ACAK.length)]!).kasus;
    if (acak(2)) kasus = tambah(kasus, idMayit, 'ANAK_LK', { statusHidup: 'dalamKandungan' }).kasus;
  };
  isiKeluarga('PEWARIS');
  const urutanWafat: IdOrang[] = [];
  for (let sisa = 1 + acak(2); sisa > 0; sisa--) {
    const calon = Object.values(kasus.graf.orang).filter(orang => orang.id !== 'PEWARIS' && !orang.penghubung && orang.statusHidup === 'hidup' && !urutanWafat.includes(orang.id));
    const idMayit = calon[acak(calon.length)]!.id;
    urutanWafat.push(idMayit);
    isiKeluarga(idMayit);
  }
  return { ...kasus, urutanWafat };
}

it('ayah keponakan yang dicatat sebagai kakek anaknya tidak membuat sebutan keduanya saling menunggu', () => {
  const { kasus: a, id: [saudari] } = susun(kasusBaru('L'), ['PEWARIS', 'SAUDARI_KANDUNG', 'sebelum']);
  const { kasus: b, id: [keponakan] } = susun(a, [saudari!, 'ANAK_LK', 'sebelum']);
  const { kasus: c, id: [putri] } = susun(b, [keponakan!, 'ANAK_PR', 'sesudah']);
  expect(sebutan(c, keponakan!)).toBe('Anak laki-laki dari Saudari kandung');
  const { kasus, id: [kakek] } = susun(c, [putri!, 'KAKEK', 'sebelum']);
  expect([keponakan!, putri!, kakek!].map(id => sebutan(kasus, id))).toEqual(['Anak laki-laki dari Saudari kandung',
    'Anak perempuan dari Anak laki-laki dari Saudari kandung', 'Kakek dari ayah dari Anak perempuan dari Anak laki-laki dari Saudari kandung']);
  expect(() => lengkapi(c)).not.toThrow();
});
