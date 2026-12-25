// Janin di isian baru: tidak menggantikan jawaban siapa pun, disebut "Janin", dan ikut dinilai menurut taqdirnya.
import { describe, expect, test } from 'vitest';
import { ubahNama } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { namaSingkat } from '../../keadaanOrang';
import { jawabAda, jawabPilihan, rapikanOrang } from '../perubahan';
import { perluDitanya, perluJanin } from '../siapaDitanya';
import { sebutan } from '../sebutan';
import { cari, lengkapi, susun } from './keluargaUji';

const janinDi = (kasus: Kasus) => Object.values(kasus.graf.orang).filter(orang => orang.statusHidup === 'dalamKandungan').map(orang => orang.id);
const hamilkan = (kasus: Kasus, ibu: string): Kasus => {
  const siap = lengkapi(kasus);
  return rapikanOrang(siap, jawabPilihan(siap, cari(siap, `hamil:PEWARIS:${ibu}`)!, 'ya')).kasus;
};

describe('pertanyaan orang tetap ada sesudah janin dicatat', () => {
  test.each([
    ['anak', 'ISTRI', ['PEWARIS', 'ISTRI', 'hidup']],
    ['saudara', 'IBU', ['PEWARIS', 'IBU', 'hidup']],
  ] as const)('%s, janin %s: "Tidak" tidak menghapus janinnya', (jenis, _ibu, orang) => {
    const { kasus, id: [ibu] } = susun(kasusBaru('L'), [...orang]);
    const hamil = hamilkan(kasus, ibu!);
    const p = cari(hamil, `${jenis}:PEWARIS`)!;
    expect(p.orang).toEqual([]);
    const { kasus: sesudah, lenyap } = rapikanOrang(hamil, jawabAda(hamil, p, false));
    expect(lenyap).toEqual([]);
    expect(janinDi(sesudah)).toEqual(janinDi(hamil));
    expect(janinDi(sesudah)).toHaveLength(1);
  });
});

test('janin disebut "Janin", dibedakan lewat ibunya bila istrinya lebih dari satu', () => {
  const satuIstri = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI']);
  const tunggal = hamilkan(satuIstri.kasus, satuIstri.id[0]!);
  expect(janinDi(tunggal).map(id => sebutan(tunggal, id))).toEqual(['Janin']);
  const { kasus, id: [satu, dua] } = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ISTRI']);
  const berdua = hamilkan(hamilkan(kasus, satu!), dua!);
  expect(janinDi(berdua).map(id => namaSingkat(berdua, id))).toEqual(['Janin dari Istri ke-1', 'Janin dari Istri ke-2']);
});

test('dua anak perempuan masing-masing beranak: anaknya disebut lewat ibunya', () => {
  const { kasus, id: [siti] } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_PR', 'sebelum'], ['PEWARIS', 'ANAK_PR']);
  const { kasus: denganCucu, id: [cucu] } = susun(kasus, [siti!, 'ANAK_LK']);
  expect(sebutan(denganCucu, cucu!)).toBe('Anak laki-laki dari Anak perempuan ke-1');
  expect(sebutan({ ...denganCucu, graf: ubahNama(denganCucu.graf, siti!, 'Siti') }, cucu!)).toBe('Anak laki-laki dari Siti');
});

describe('yang ditanya dinilai menurut taqdir janin [R13-3]', () => {
  // [R04-15] dua saudari kandung menghabiskan 2/3; saudari sebapak baru kebagian bila ada saudara sebapak laki-laki, di sini janinnya.
  const duaSaudari = () => {
    const { kasus, id: [ayah] } = susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum'],
      ['PEWARIS', 'SAUDARI_KANDUNG'], ['PEWARIS', 'SAUDARI_KANDUNG']);
    const { kasus: beristri, id: [ibuTiri] } = susun(kasus, [ayah!, 'ISTRI']);
    return { kasus: beristri, ayah: ayah!, ibuTiri: ibuTiri! };
  };
  const denganJanin = (kasus: Kasus, idAyah: string, idIbu: string): Kasus => ({ ...kasus, graf: { ...kasus.graf, orang: { ...kasus.graf.orang,
    JANIN: { id: 'JANIN', jenisKelamin: 'L', statusHidup: 'dalamKandungan', agama: 'islam', idAyah, idIbu } } } });

  test('kerabat yang hanya kebagian bila janin lahir laki-laki ikut ditanya', () => {
    const { kasus, ayah, ibuTiri } = duaSaudari();
    expect(perluDitanya(kasus, 'PEWARIS', 'PEWARIS', 'SAUDARI_SEBAPAK')).toBe(false);
    expect(perluDitanya(denganJanin(kasus, ayah, ibuTiri), 'PEWARIS', 'PEWARIS', 'SAUDARI_SEBAPAK')).toBe(true);
  });
  test('kerabat yang hanya kebagian bila janin tidak lahir hidup tetap ditanya', () => {
    const { kasus, id: [istri] } = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI']);
    expect(perluDitanya(denganJanin(kasus, 'PEWARIS', istri!), 'PEWARIS', 'PEWARIS', 'PAMAN_KANDUNG')).toBe(true);
  });
  test('perlu tidaknya kehamilan ditanya tidak dipengaruhi janinnya sendiri', () => {
    const { kasus, ayah, ibuTiri } = duaSaudari();
    expect(perluJanin(denganJanin(kasus, ayah, ibuTiri), 'PEWARIS', ibuTiri, ayah)).toBe(perluJanin(kasus, 'PEWARIS', ibuTiri, ayah));
  });
});
