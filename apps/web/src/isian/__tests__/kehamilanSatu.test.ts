// Satu pertanyaan kehamilan per kartu: siapa yang ditawarkan, bagaimana disebut, dan kasus yang dijawab sebelum digabung.
import { expect, test } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { ubahNama } from '../../checklist';
import { kasusBaru, type Kasus } from '../../kasus';
import { idKehamilan } from '../kerabat';
import { daftarKartu, dicentang, nilaiPilihan, type Pertanyaan } from '../pertanyaan';
import { jawabPilihan, rapikanOrang } from '../perubahan';
import { cari, centangHamil, isi, lengkapi, susun } from './keluargaUji';

const PW = 'PEWARIS';
const ahmad = (): Kasus => { const kasus = kasusBaru('L'); return { ...kasus, graf: ubahNama(kasus.graf, PW, 'Ahmad') }; };
const hamilDi = (kasus: Kasus, milik: IdOrang = PW): Pertanyaan => cari(kasus, idKehamilan(milik))!;
const daftar = (p: Pertanyaan, kasus: Kasus) => p.calon!.map(id => p.label![id] ?? kasus.graf.orang[id]!.nama ?? id);
const rapikan = (sebelum: Kasus, ubah: (kasus: Kasus) => Kasus) => rapikanOrang(sebelum, ubah(sebelum)).kasus;

const lengkapSekeluarga = () => {
  const { kasus, id } = susun(ahmad(), [PW, 'ISTRI', 'hidup', { nama: 'Siti' }], [PW, 'ANAK_PR'], [PW, 'ANAK_LK', 'sebelum'], [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'hidup', { nama: 'Aminah' }], [PW, 'SAUDARA_KANDUNG']);
  return { kasus: lengkapi(kasus), siti: id[0]!, anakLk: id[2]!, ayah: id[3]!, ibu: id[4]!, saudara: id[5]! };
};

test('satu pertanyaan per kartu: yang tercatat dulu, lalu istri kerabat laki-laki, yang sudah wafat paling bawah', () => {
  const { kasus } = lengkapSekeluarga();
  for (const { daftar: pertanyaan } of daftarKartu(kasus)) expect(pertanyaan.filter(p => /^hamil/.test(p.id)).length).toBeLessThanOrEqual(1);
  const p = hamilDi(kasus);
  expect([p.teks, p.pilihan!.map(([, label]) => label)]).toEqual(['Waktu Ahmad wafat, adakah keluarga yang sedang hamil?', ['Tidak ada', 'Ada']]);
  expect(daftar(p, kasus)).toEqual(['Siti', 'Aminah', 'Istri mendiang Anak laki-laki']);
  expect(p.keterangan).toBe('Misalnya: Siti, Aminah, Istri mendiang Anak laki-laki. Bayi yang sudah lahir dicatat sebagai anak atau saudara, bukan di sini.');
});

test('"Ada" menagih minimal satu centang; ringkasannya memakai sebutan yang sama dengan daftarnya', () => {
  const { kasus, siti, anakLk } = lengkapSekeluarga();
  const dibuka = rapikan(kasus, k => jawabPilihan(k, hamilDi(k), 'ada'));
  expect([nilaiPilihan(dibuka, hamilDi(dibuka)), hamilDi(dibuka).kurang]).toEqual(['ada', 'Centang minimal satu orang, atau pilih "Tidak ada" kalau memang tidak ada.']);
  const berdua = rapikan(rapikan(dibuka, k => centangHamil(k, PW, siti)), k => centangHamil(k, PW, anakLk));
  expect([hamilDi(berdua).kurang, hamilDi(berdua).ringkas]).toEqual([null, 'Siti, Istri mendiang Anak laki-laki']);
});

test('ada anak laki-laki hidup dan tidak ada istri: tidak ada yang kehamilannya berpengaruh, jadi tidak ditanyakan', () => {
  const { kasus } = susun(ahmad(), [PW, 'ANAK_LK'], [PW, 'AYAH'], [PW, 'IBU', 'sebelum']);
  expect(hamilDi(lengkapi(kasus))).toBeUndefined();
});

test('istri yang dicatat sesudah dijawab "Tidak ada" membuatnya ditanyakan lagi', () => {
  const { kasus } = lengkapSekeluarga();
  expect(hamilDi(kasus).kurang).toBeNull();
  const { kasus: bertambah, id } = isi(kasus, PW, 'ISTRI');
  expect(hamilDi(bertambah).calon).toContain(id);
  expect([hamilDi(bertambah).kurang === null, nilaiPilihan(bertambah, hamilDi(bertambah))]).toEqual([false, undefined]);
});

test('kartu berikutnya menyebut kehamilan yang sudah dicatat di kartu sebelumnya', () => {
  const { kasus: awal, id: [, , saudari] } = susun(ahmad(), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'hidup', { nama: 'Aminah' }], [PW, 'SAUDARI_KANDUNG', 'sesudah']);
  const kasus = lengkapi(awal);
  const ayah = kasus.graf.orang[PW]!.idAyah!;
  const hamil = rapikan(kasus, k => centangHamil(k, PW, ayah));
  expect(hamilDi(hamil, saudari!).keterangan).toContain('Sudah tercatat: Istri lain mendiang Ayah.');
});

test.each([
  ['istri ya, lainnya tidak', { ya: true, lain: 'tidak' }, 'ada'],
  ['istri tidak, lainnya tidak', { ya: false, lain: 'tidak' }, 'tidak'],
  ['istri tidak, lainnya belum pernah ditanya', { ya: false, lain: undefined }, undefined],
] as const)('kasus tersimpan sebelum digabung (%s) terbaca tanpa mengubah jawabannya', (_, { ya, lain }, nilai) => {
  const { kasus, siti, ibu } = lengkapSekeluarga();
  const berjanin = ya ? centangHamil(kasus, PW, siti) : kasus;
  const { [idKehamilan(PW)]: _baru, ...jawaban } = berjanin.jawaban!;
  const lama: Kasus = { ...berjanin, jawaban: { ...jawaban, [`hamil:${PW}:${siti}`]: ya ? 'ya' : 'tidak', [`hamil:${PW}:${ibu}`]: 'tidak', ...(lain ? { [idKehamilan(PW)]: lain } : {}) } };
  const p = hamilDi(lama);
  expect([nilaiPilihan(lama, p), p.kurang === null, dicentang(lama, p)]).toEqual([nilai, nilai !== undefined, ya ? [siti] : []]);
  expect(rapikan(lama, k => ({ ...k }))).toEqual(lama);
});
