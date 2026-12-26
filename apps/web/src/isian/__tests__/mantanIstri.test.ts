// Mantan istri yang hamil dari almarhum sendiri: ditawarkan di kartunya, janinnya mewarisi, ia tidak [R13-1][R02-3].
import { expect, test } from 'vitest';
import { buatSebutSimpul, hitungIsian, ubahNama } from '../../checklist';
import type { IdOrang } from '@waris/engine';
import { jalankan } from '@waris/latihan';
import { dariJson, kasusBaru, keJson, keJsonDibagikan, type Kasus } from '../../kasus';
import { idKehamilan } from '../kerabat';
import { dicentang, nilaiPilihan, sebutCalon, type Pertanyaan } from '../pertanyaan';
import { jawabPilihan, rapikanOrang } from '../perubahan';
import { sebutan, sebutPeran, tampilkan } from '../sebutan';
import { bagian, cari, centangHamil, isi, lengkapi, pecahan, susun } from './keluargaUji';

const PW = 'PEWARIS';
const ahmad = (): Kasus => { const kasus = kasusBaru('L'); return { ...kasus, graf: ubahNama(kasus.graf, PW, 'Ahmad') }; };
const hamilDi = (kasus: Kasus, milik: IdOrang = PW): Pertanyaan => cari(kasus, idKehamilan(milik))!;
const daftar = (p: Pertanyaan, kasus: Kasus) => p.calon!.map(id => sebutCalon(kasus, p, id));
const rapikan = (sebelum: Kasus, ubah: (kasus: Kasus) => Kasus) => rapikanOrang(sebelum, ubah(sebelum)).kasus;
const janinDi = (kasus: Kasus) => Object.values(kasus.graf.orang).filter(o => o.statusHidup === 'dalamKandungan');
/** Bagian pasti tiap orang selama janin belum lahir, dan yang ditahan. */
function sementara(kasus: Kasus): Record<string, string> {
  const hasil = (jalankan(kasus) as { hasil: unknown }).hasil as { status: string; jamiah: bigint; mauquf: bigint; diberikan: Record<IdOrang, bigint> };
  expect(hasil.status).toBe('OK');
  return Object.fromEntries([...Object.entries(hasil.diberikan), ['ditahan', hasil.mauquf] as const].filter(([, n]) => n > 0n).map(([id, n]) => [id, pecahan(n, hasil.jamiah)]));
}

const duaSaudara = () => susun(ahmad(), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, 'SAUDARA_KANDUNG'], [PW, 'SAUDARA_KANDUNG']);

test('tanpa istri: mantan istri ditawarkan; dipilih, saudara tidak diberi apa pun dan ia tidak terhitung istri', () => {
  const kasus = lengkapi(duaSaudara().kasus);
  expect(daftar(hamilDi(kasus), kasus)[0]).toBe('Mantan istri');
  const hamil = rapikan(kasus, k => centangHamil(k, PW, PW));
  expect([hamilDi(hamil).kurang, hamilDi(hamil).ringkas]).toEqual([null, 'Mantan istri']);
  expect(janinDi(hamil).map(o => o.idAyah)).toEqual([PW]);
  expect(sementara(hamil)).toEqual({ ditahan: '1/1' });
  expect(hitungIsian(hamil.graf, PW).ISTRI ?? []).toEqual([]);
});

test('petunjuknya membedakan dari istri yang masih dalam iddah talak raj’i', () => {
  const kasus = lengkapi(duaSaudara().kasus);
  expect(hamilDi(kasus).petunjuk).toEqual({ [PW]: 'Sudah bercerai, tetapi hamil dari Ahmad. Kalau masih dalam masa iddah talak raj’i, catat sebagai istri.' });
});

test('dengan istri: keduanya ada, boleh hamil bersamaan, dan hanya istri yang diberi', () => {
  const { kasus: awal, id } = susun(duaSaudara().kasus, [PW, 'ISTRI', 'hidup', { nama: 'Siti' }]);
  const siti = id[0]!;
  const kasus = lengkapi(awal);
  expect(daftar(hamilDi(kasus), kasus).slice(0, 2)).toEqual(['Siti', 'Mantan istri']);
  const mantan = rapikan(kasus, k => centangHamil(k, PW, PW));
  expect([dicentang(mantan, hamilDi(mantan)), sementara(mantan)]).toEqual([[PW], { [siti]: '1/8', ditahan: '7/8' }]);
  const berdua = rapikan(mantan, k => centangHamil(k, PW, siti));
  expect(janinDi(berdua)).toHaveLength(2);
  expect([hamilDi(berdua).ringkas, sementara(berdua)]).toEqual(['Siti, Mantan istri', { [siti]: '1/8', ditahan: '7/8' }]);
});

test('istri tanpa nama disebut "Istri", terpisah dari "Mantan istri"', () => {
  const kasus = lengkapi(susun(duaSaudara().kasus, [PW, 'ISTRI']).kasus);
  expect(daftar(hamilDi(kasus), kasus).slice(0, 2)).toEqual(['Istri', 'Mantan istri']);
});

test('almarhum perempuan: tidak ditawarkan', () => {
  const { kasus } = susun(kasusBaru('P'), [PW, 'AYAH', 'sebelum'], [PW, 'IBU'], [PW, 'SAUDARA_KANDUNG']);
  expect(hamilDi(lengkapi(kasus))?.calon ?? []).not.toContain(PW);
});

test('almarhum kedua: ditawarkan di kartunya sendiri; yang sudah dijawab di kartu pertama tidak ditanyakan lagi di sana', () => {
  const { kasus: awal, id: [, , , adik] } = susun(ahmad(), [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum'], [PW, 'SAUDARA_KANDUNG'], [PW, 'SAUDARA_KANDUNG', 'sesudah', { nama: 'Budi' }]);
  const kasus = lengkapi(awal);
  expect(hamilDi(kasus, adik!).label![adik!]).toBe('Mantan istri Budi');
  expect(hamilDi(kasus, adik!).calon).not.toContain(PW);
  const budi = rapikan(kasus, k => centangHamil(k, adik!, adik!));
  expect(janinDi(budi).map(o => o.idAyah)).toEqual([adik]);
  const pertama = rapikan(kasus, k => centangHamil(k, PW, PW));
  expect(hamilDi(pertama, adik!).keterangan).toContain('Sudah tercatat: Mantan istri Ahmad.');
});

test('"Tidak ada" bertahan waktu keluarga bertambah; "Ada" lalu "Tidak ada" membersihkan orang dan janinnya', () => {
  const kasus = lengkapi(duaSaudara().kasus);
  const { kasus: bertambah } = isi(kasus, PW, 'SAUDARI_KANDUNG');
  expect(hamilDi(rapikan(bertambah, k => ({ ...k }))).kurang).toBeNull();
  const hamil = rapikan(kasus, k => centangHamil(k, PW, PW));
  const batal = rapikan(hamil, k => jawabPilihan(k, hamilDi(k), 'tidak'));
  expect(Object.keys(batal.graf.orang)).toEqual(Object.keys(kasus.graf.orang));
  expect(bagian(batal)).toEqual(bagian(kasus));
});

test('tersimpan dan dibagikan: pilihannya bertahan', () => {
  const hamil = rapikan(lengkapi(duaSaudara().kasus), k => centangHamil(k, PW, PW));
  for (const teks of [keJson(hamil), keJsonDibagikan(hamil)]) {
    const baca = dariJson(teks);
    if (!baca.berhasil) throw new Error('gagal dibaca');
    expect([dicentang(baca.kasus, hamilDi(baca.kasus)), sementara(baca.kasus)]).toEqual([[PW], { ditahan: '1/1' }]);
  }
});

test('kasus lama: belum pernah menjawab pertanyaan kehamilan satu kartu, jadi ditagih', () => {
  const kasus = lengkapi(susun(duaSaudara().kasus, [PW, 'ISTRI', 'hidup', { nama: 'Siti' }]).kasus);
  const lama = (buang: RegExp): Kasus => ({ ...kasus, jawaban: Object.fromEntries(Object.entries(kasus.jawaban!).filter(([kunci]) => !buang.test(kunci))) });
  for (const k of [lama(/^(hamil|hamilLain|janinDari):/), lama(/^(hamilLain|janinDari):/)]) {
    expect(hamilDi(k).kurang).not.toBeNull();
    expect(bagian(lengkapi(k))).toEqual(bagian(kasus));
  }
});

test('istri yang baru dicatat ternyata "mantan istri" yang sudah dicentang: satu janin saja', () => {
  const mantan = rapikan(lengkapi(duaSaudara().kasus), k => centangHamil(k, PW, PW));
  const { kasus: berIstri, id: [siti] } = susun(mantan, [PW, 'ISTRI', 'hidup', { nama: 'Siti' }]);
  const berdua = rapikan(berIstri, k => centangHamil(k, PW, siti!));
  const sama = rapikan(berdua, k => jawabPilihan(k, cari(k, `kehamilanSama:${PW}:${siti}`)!, 'sama'));
  expect(janinDi(sama).map(o => o.idIbu)).toEqual([siti]);
  expect([dicentang(sama, hamilDi(sama)), hamilDi(sama).kurang]).toEqual([[siti], null]);
});

test('perempuan yang tidak tercatat disebut "Mantan istri" di pohon dan daftar, tanpa "Kerabat"', () => {
  const { kasus } = susun(ahmad(), [PW, 'AYAH'], [PW, 'IBU'], [PW, 'ANAK_LK']);
  const hamil = rapikan(lengkapi(kasus), k => centangHamil(k, PW, PW));
  const ibu = janinDi(hamil)[0]!.idIbu!;
  expect(sebutan(hamil, ibu)).toBe('Mantan istri');
  expect(sebutPeran(hamil, ibu)).toBe('Mantan istri');
  expect(buatSebutSimpul(hamil.graf)(ibu)).toBe('Mantan istri');
  expect(tampilkan(hamil, ibu)).toMatchObject({ judul: 'Mantan istri', asal: '' });
});

test('lambang janin bukan L: kelaminnya belum diketahui [R13-3]', () => {
  const hamil = rapikan(lengkapi(duaSaudara().kasus), k => centangHamil(k, PW, PW));
  expect(tampilkan(hamil, janinDi(hamil)[0]!.id).kelamin).toBe('?');
});

test('kartu kedua: mantan istrinya bernama suaminya, dan agama satu orang dijawab Ya atau Tidak', () => {
  const { kasus: awal, id } = susun(ahmad(), [PW, 'ANAK_LK', 'sesudah', { nama: 'Budi' }], [PW, 'AYAH', 'sebelum'], [PW, 'IBU', 'sebelum']);
  const budi = id[0]!;
  const kasus = lengkapi(awal);
  expect(daftar(hamilDi(kasus, budi), kasus)).toContain('Mantan istri Budi');
  expect(daftar(hamilDi(kasus, budi), kasus)).not.toContain('Mantan istri');
  const agama = cari(lengkapi(susun(awal, [budi, 'ISTRI']).kasus), `agama:${budi}`)!;
  expect(agama.calon).toHaveLength(1);
  expect(agama.pilihan!.map(([, label]) => label)).toEqual(['Ya', 'Tidak']);
});
