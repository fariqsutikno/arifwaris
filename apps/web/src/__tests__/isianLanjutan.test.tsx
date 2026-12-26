// Hal lanjutan di isian keluarga (spec bagian 8): khuntsa, saudara kakek, wafat sesudah harta dibagi, dan "Kamu siapanya".
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, test } from 'vitest';
import type { IdOrang } from '@waris/engine';
import { daftarKartu, ringkasKelengkapan } from '../isian/pertanyaan';
import { aturKeadaan, aturKhuntsa, aturWaktu, hapusOrang, jawabAda, jawabPilihan, lewati, rapikanOrang, tambahOrang, tandaiKhuntsa } from '../isian/perubahan';
import { sebutan, tampilkan } from '../isian/sebutan';
import { bagian, cari, diKartu, isi, lengkapi, semua, susun } from '../isian/__tests__/keluargaUji';
import { kasusBaru, TANDA_DARI_LUAR, type Kasus } from '../kasus';
import { LangkahKeluarga } from '../layar/keluarga/LangkahKeluarga';

afterEach(cleanup);

let terakhir: Kasus;
function Uji({ awal }: { awal: Kasus }) {
  const [kasus, setKasus] = useState(awal);
  terakhir = kasus;
  return <LangkahKeluarga kasus={kasus} ubah={f => setKasus(f)} tertahan={0} />;
}
const klik = (nama: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nama }));
const radio = (nama: string | RegExp) => screen.getByRole('radio', { name: nama });
const tautanKhuntsa = () => screen.queryByRole('button', { name: /Jenis kelaminnya belum jelas/ });
const sisa = (kasus: Kasus) => ringkasKelengkapan(kasus).sisa;

// ─── Khuntsa [R13-9] ─────────────────────────────────────────────────────────

/** Anak perempuan dan saudara kandung: kelamin si anak menentukan bagian saudaranya. */
const denganAnak = () => {
  const { kasus, id } = susun(kasusBaru('L'), ['PEWARIS', 'ISTRI'], ['PEWARIS', 'ANAK_LK']);
  return { kasus: lengkapi(kasus), istri: id[0]!, anak: id[1]! };
};
/** Tanpa "Kamu siapanya" yang menunggu, semua kartu menyusut. */
const denganAnakTerjawab = () => {
  const awal = denganAnak();
  return { ...awal, kasus: { ...awal.kasus, saya: null } };
};

test('tautan khuntsa ada di baris anak, tidak di baris istri; dipilih lalu dibatalkan', () => {
  const { kasus, anak } = denganAnakTerjawab();
  render(<Uji awal={kasus} />);
  klik(`Ubah keluarga ${sebutan(kasus, 'PEWARIS')}`);
  klik(/Ubah Istri/);
  expect(tautanKhuntsa()).toBeNull();
  klik(/Ubah jawaban: .*punya anak/);
  klik(/Ubah Anak laki-laki/);
  fireEvent.click(tautanKhuntsa()!);
  expect(terakhir.graf.orang[anak]!.khuntsa).toBe('diharapkanJelas');
  expect(sebutan(terakhir, anak)).toBe('Anak (kelamin belum jelas)');
  expect(tampilkan(terakhir, anak).kelamin).toBe('?');
  fireEvent.click(radio(/Sudah, dan tetap belum jelas/));
  expect(terakhir.graf.orang[anak]!.khuntsa).toBe('tidakDiharapkanJelas');
  klik(/Batalkan/);
  expect(terakhir.graf.orang[anak]!.khuntsa).toBeUndefined();
  expect(sebutan(terakhir, anak)).toBe('Anak laki-laki');
});

test('khuntsa hanya untuk jihah yang mungkin, juga terhadap almarhum kedua', () => {
  const awal = susun(kasusBaru('L'), ['PEWARIS', 'AYAH'], ['PEWARIS', 'ANAK_LK', 'sesudah']);
  const [ayah, anak] = awal.id as [IdOrang, IdOrang];
  const istri = isi(awal.kasus, anak, 'ISTRI');
  const cucu = isi(istri.kasus, anak, 'ANAK_LK');
  expect(aturKhuntsa(cucu.kasus, ayah, 'diharapkanJelas')).toBe(cucu.kasus);
  expect(aturKhuntsa(cucu.kasus, istri.id, 'diharapkanJelas')).toBe(cucu.kasus);
  expect(aturKhuntsa(cucu.kasus, anak, 'diharapkanJelas')).toBe(cucu.kasus);   // sudah punya istri dan anak
  expect(aturKhuntsa(cucu.kasus, cucu.id, 'diharapkanJelas').graf.orang[cucu.id]!.khuntsa).toBe('diharapkanJelas');
});

test('dua khuntsa sejenis dinomori, dan kelamin yang belum pasti membuat saudara tetap ditanya', () => {
  const { kasus, id } = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK'], ['PEWARIS', 'ANAK_PR']);
  const [satu, dua] = id as [IdOrang, IdOrang];
  const hasil = aturKhuntsa(aturKhuntsa(kasus, satu, 'diharapkanJelas'), dua, 'diharapkanJelas');
  expect([sebutan(hasil, satu), sebutan(hasil, dua)]).toEqual(['Anak (kelamin belum jelas) ke-1', 'Anak (kelamin belum jelas) ke-2']);
  expect(diKartu(lengkapi(hasil), 'PEWARIS')).toContain('saudara:PEWARIS');
  expect(diKartu(lengkapi(kasus), 'PEWARIS')).not.toContain('saudara:PEWARIS');
});

test('menekan "Masih hidup" pada khuntsa tidak membuang keterangan kelaminnya', () => {
  const { kasus, anak } = denganAnak();
  const khuntsa = aturKhuntsa(kasus, anak, 'tidakDiharapkanJelas');
  expect(aturKeadaan(khuntsa, cari(khuntsa, 'anak:PEWARIS')!, anak, 'hidup').graf.orang[anak]!.khuntsa).toBe('tidakDiharapkanJelas');
});

// ─── Saudara kakek [R03-2] ───────────────────────────────────────────────────

const LELUHUR_WAFAT = () => {
  const awal = susun(kasusBaru('L'), ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']);
  const kakek = isi(awal.kasus, 'PEWARIS', 'KAKEK', 'sebelum');
  const nenek = susun(kakek.kasus, ['PEWARIS', 'NENEK_DARI_AYAH', 'sebelum'], ['PEWARIS', 'NENEK_DARI_IBU', 'sebelum']);
  return { kasus: nenek.kasus, kakek: kakek.id };
};
const tanpaJawaban = (kasus: Kasus, id: string): Kasus => {
  const { [id]: _lama, ...jawaban } = kasus.jawaban!;
  return { ...kasus, jawaban };
};

test('saudara kakek ditanya sesudah semua leluhur wafat, menjorok, dan "Tidak" menuntaskan', () => {
  const { kasus, kakek } = LELUHUR_WAFAT();
  const id = `saudaraKakek:${kakek}`;
  const lengkap = tanpaJawaban(lengkapi(kasus), id);
  const p = cari(lengkap, id)!;
  expect(p.tambahan).toMatchObject({ tingkat: 1 });
  expect(p.kurang).not.toBeNull();
  expect(cari(jawabAda(lengkap, p, false), id)!.kurang).toBeNull();
  const ada = tambahOrang(lengkap, p, 'SAUDARA_KANDUNG');
  const saudara = cari(ada, id)!.orang[0]!;
  const beres = rapikanOrang(lengkap, aturKeadaan(ada, cari(ada, id)!, saudara, 'hidup'));
  expect(beres.lenyap).toEqual([]);
  expect(bagian(lengkapi(beres.kasus))[saudara]).toBe('1/1');
  expect(semua(beres.kasus).filter(satu => satu.orang.includes(saudara)).map(satu => satu.id)).toEqual([id]);
});

test('saudara kakek tidak ditanya bila ada anak laki-laki', () => {
  const { kasus, kakek } = LELUHUR_WAFAT();
  expect(cari(lengkapi(isi(kasus, 'PEWARIS', 'ANAK_LK').kasus), `saudaraKakek:${kakek}`)).toBeUndefined();
});

test('saudara kakek dari kasus lama punya satu tempat dan tidak membuatnya belum lengkap; yang wafat ditanya anaknya', () => {
  const { kasus, kakek } = LELUHUR_WAFAT();
  const saudara = isi(lengkapi(kasus), kakek, 'SAUDARA_KANDUNG');
  const lama: Kasus = { ...saudara.kasus, jawaban: { ...saudara.kasus.jawaban, [TANDA_DARI_LUAR]: 'ya' } };
  expect(semua(lama).filter(satu => satu.orang.includes(saudara.id)).map(satu => satu.id)).toEqual([`saudaraKakek:${kakek}`]);
  expect(cari(lama, `saudaraKakek:${kakek}`)!.kurang).toBeNull();
  expect(bagian(lama)[saudara.id]).toBe('1/1');
  const wafat = aturKeadaan(lama, cari(lama, `saudaraKakek:${kakek}`)!, saudara.id, 'wafat');
  const sebelum = aturWaktu(wafat, cari(wafat, `saudaraKakek:${kakek}`)!, saudara.id, 'sebelum');
  expect(cari(sebelum, `anak:${saudara.id}`)!.tambahan!.tingkat).toBe(2);
});

// ─── Wafat sesudah harta dibagi ──────────────────────────────────────────────

const PILIHAN_DIBAGI = 'Sesudah hartanya dibagi';

test.each([['sudah', true], ['baru', false]] as const)('pintu "%s": pilihan sesudah harta dibagi tampil = %s', (pintu, tampil) => {
  const { kasus, anak } = denganAnak();
  const wafat = aturKeadaan({ ...kasus, pintu }, cari(kasus, 'anak:PEWARIS')!, anak, 'wafat');
  render(<Uji awal={wafat} />);
  expect(!!screen.queryByRole('radio', { name: PILIHAN_DIBAGI })).toBe(tampil);
});

test('sesudah harta dibagi: tanpa kartu, tetap menerima, dan tetap terlihat bila jawaban pintu diubah', () => {
  const { kasus, anak } = denganAnakTerjawab();
  const p = () => cari(kasus, 'anak:PEWARIS')!;
  const wafat = aturKeadaan({ ...kasus, pintu: 'sudah' }, p(), anak, 'wafat');
  const hasil = rapikanOrang(wafat, aturWaktu(wafat, p(), anak, 'sesudahDibagi')).kasus;
  expect(hasil.wafatSesudahDibagi).toEqual([anak]);
  expect(hasil.urutanWafat).toEqual([]);
  expect(daftarKartu(hasil)).toHaveLength(1);
  expect(bagian(lengkapi(hasil))[anak]).toBe('7/8');
  render(<Uji awal={{ ...lengkapi(hasil), pintu: 'baru' }} />);
  klik(`Ubah keluarga ${sebutan(hasil, 'PEWARIS')}`);
  klik(/Ubah jawaban: .*punya anak/);
  klik(/Ubah Anak laki-laki/);
  expect(radio(PILIHAN_DIBAGI).getAttribute('aria-checked')).toBe('true');
  fireEvent.click(radio(/^Sesudah (?!hartanya)/));
  expect(terakhir.wafatSesudahDibagi ?? []).toEqual([]);
});

// ─── Yang tersimpan tidak hilang ─────────────────────────────────────────────

test('tahun wafat dan peristiwa nikah tetap ada sesudah satu jawaban Keluarga diubah', () => {
  const { kasus, istri, anak } = denganAnak();
  const tersimpan: Kasus = { ...kasus, waktu: { PEWARIS: { wafat: { tahun: 2020, kiraKira: false } } },
    peristiwa: [{ jenis: 'cerai', idOrang: anak, idPasangan: istri, sesudahWafat: 'PEWARIS' }] };
  const hasil = rapikanOrang(tersimpan, aturKeadaan(tersimpan, cari(tersimpan, 'anak:PEWARIS')!, anak, 'belumTahu')).kasus;
  expect(hasil.waktu).toEqual(tersimpan.waktu);
  expect(hasil.peristiwa).toEqual(tersimpan.peristiwa);
});

// ─── Kamu siapanya ───────────────────────────────────────────────────────────

test('"Kamu siapanya" muncul paling akhir, bisa dilewati, dan tidak dihitung', () => {
  const { kasus, anak } = denganAnak();
  expect(semua(susun(kasusBaru('L'), ['PEWARIS', 'ISTRI']).kasus).some(p => p.id === 'kamu')).toBe(false);
  expect(semua(kasus).at(-1)!.id).toBe('kamu');
  expect(sisa(kasus)).toBe(0);
  render(<Uji awal={kasus} />);
  const judul = screen.getByRole('heading', { level: 3 });
  expect(judul.textContent).toMatch(/^Kamu siapanya/);
  klik('Lewati');
  expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
  expect(terakhir.saya).toBeUndefined();
  klik(`Ubah keluarga ${sebutan(kasus, 'PEWARIS')}`);
  klik(/Ubah jawaban: Kamu siapanya/);
  fireEvent.click(within(screen.getByRole('radiogroup', { name: /Kamu siapanya/ })).getByRole('radio', { name: 'Anak laki-laki' }));
  expect(terakhir.saya).toBe(anak);
});

test('"Bukan keluarga, hanya membantu mengisi" tersimpan; kasus yang sudah menjawab tidak ditanya lagi', () => {
  const { kasus } = denganAnak();
  const p = cari(kasus, 'kamu')!;
  expect(p.pilihan!.at(-1)).toEqual(['lain', 'Bukan keluarga, hanya membantu mengisi']);
  expect(jawabPilihan(kasus, p, 'lain').saya).toBeNull();
  expect(cari(lewati(kasus, p), 'kamu')!.ringkas).toBe('dilewati');
});

// ─── Temuan tinjauan ─────────────────────────────────────────────────────────

test('di kartu belakangan, kerabat almarhum pertama yang tanpa nama disebut menurut pemilik kartunya', () => {
  const awal = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']);
  const [anak, ayah] = awal.id as [IdOrang, IdOrang];
  const kakek = `saudaraKakek:${ayah}`;
  const hasil = lengkapi(awal.kasus);
  expect(diKartu(hasil, anak)).toContain(kakek);
  const p = cari(hasil, kakek)!;
  expect(p.teks).toBe('Apakah kakek Anak laki-laki (Ayah almarhum) punya saudara laki-laki?');
  expect(p.tambahan!.sebab).toBe('Karena kakek Anak laki-laki (Ayah almarhum) sudah wafat');
  const bernama = { ...hasil, graf: { ...hasil.graf, orang: { ...hasil.graf.orang, [ayah]: { ...hasil.graf.orang[ayah]!, nama: 'Umar' } } } };
  expect(cari(bernama, kakek)!.teks).toBe('Apakah Umar punya saudara laki-laki?');
});

test('saudara kakek yang sudah tercatat sebagai paman di kartu pertama tidak ditanya lagi', () => {
  const awal = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_PR', 'sesudah'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']);
  const [anak, ayah] = awal.id as [IdOrang, IdOrang];
  expect(cari(lengkapi(awal.kasus), `saudaraKakek:${ayah}`)).toBeDefined();
  const paman = isi(awal.kasus, 'PEWARIS', 'PAMAN_KANDUNG');
  const hasil = lengkapi(paman.kasus);
  expect(diKartu(hasil, anak)).not.toContain(`saudaraKakek:${ayah}`);
  expect(semua(hasil).filter(p => p.orang.includes(paman.id))).toHaveLength(1);
});

test('paman yang dicatat sebagai saudara kakek di kartu belakangan terlihat tercatat di kartu pertama, tetap satu tempat', () => {
  const awal = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_PR', 'sesudah'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']);
  const [anak, ayah] = awal.id as [IdOrang, IdOrang];
  const id = `saudaraKakek:${ayah}`;
  const dasar = lengkapi(awal.kasus);
  const ada = tambahOrang(dasar, cari(dasar, id)!, 'SAUDARA_KANDUNG');
  const paman = cari(ada, id)!.orang[0]!;
  const hasil = lengkapi(aturKeadaan(ada, cari(ada, id)!, paman, 'hidup'));
  expect(diKartu(hasil, anak)).toContain(id);
  expect(semua(hasil).filter(p => p.orang.includes(paman)).map(p => p.id)).toEqual([id]);
  expect(cari(hasil, 'jauh:PEWARIS')!.keterangan).toContain('sudah dicatat sebagai saudara kakek. Tambahkan hanya yang lain.');
  expect(cari(hasil, 'jauh:PEWARIS')!.ringkas).toBe('Sudah dicatat sebagai saudara kakek');
});

test('"Kamu" yang masih menunggu tidak digambar sebagai dilewati', () => {
  const { kasus } = denganAnak();
  render(<Uji awal={kasus} />);
  klik(/Ubah jawaban: .*punya anak/);
  expect(screen.queryByText('dilewati')).toBeNull();
  expect(screen.getByText(/^Kamu siapanya/).closest('li')!.className).toBe('belum');
});

test.each(['wafat', 'hapus'] as const)('orang yang dipilih sebagai "saya" lalu %s: pertanyaannya muncul lagi', cara => {
  const { kasus, anak } = denganAnak();
  const dipilih = jawabPilihan(kasus, cari(kasus, 'kamu')!, anak);
  const p = cari(dipilih, 'anak:PEWARIS')!;
  const hasil = rapikanOrang(dipilih, cara === 'wafat' ? aturKeadaan(dipilih, p, anak, 'wafat') : hapusOrang(dipilih, p, anak)).kasus;
  expect(hasil.saya).toBeUndefined();
  expect(hasil.jawaban!['kamu']).toBeUndefined();
});

test('khuntsa baru: baligh belum terpilih dan harus dijawab; yang tersimpan dengan nilai tidak ditagih', () => {
  const { kasus, anak } = denganAnakTerjawab();
  const tersimpan = lengkapi(aturKhuntsa(kasus, anak, 'diharapkanJelas'));
  expect(sisa(tersimpan)).toBe(0);
  const baru = tandaiKhuntsa(tersimpan, anak);
  expect(cari(baru, 'anak:PEWARIS')!.kurang).not.toBeNull();
  expect(sisa(baru)).toBe(1);
  expect(sisa(aturKhuntsa(baru, anak, 'diharapkanJelas'))).toBe(0);
  render(<Uji awal={baru} />);
  expect(radio('Belum').getAttribute('aria-checked')).toBe('false');
  fireEvent.click(radio('Belum'));
  expect(sisa(terakhir)).toBe(0);
  expect(radio('Belum').getAttribute('aria-checked')).toBe('true');
});

test('baris yang belum diisi, ditandai khuntsa lalu dibatalkan, kembali belum diisi', () => {
  const { kasus } = denganAnak();
  const ada = tambahOrang(kasus, cari(kasus, 'anak:PEWARIS')!, 'ANAK_PR');
  const id = cari(ada, 'anak:PEWARIS')!.orang.at(-1)!;
  const batal = aturKhuntsa(tandaiKhuntsa(ada, id), id, null);
  expect(batal.belumDiisi).toEqual([id]);
  expect(batal.jawaban).toEqual(ada.jawaban);
});

test('di kartu belakangan, "punya anak" tentang paman menyebut paman milik siapa', () => {
  const awal = susun(kasusBaru('L'), ['PEWARIS', 'ANAK_LK', 'sesudah'], ['PEWARIS', 'AYAH', 'sebelum'], ['PEWARIS', 'IBU', 'sebelum']);
  const anak = awal.id[0]!;
  const paman = isi(lengkapi(awal.kasus), anak, 'PAMAN_KANDUNG', 'sebelum');
  const p = cari(paman.kasus, `anak:${paman.id}`)!;
  expect(p.teks).toMatch(/^Apakah .+ Anak laki-laki \(.+ almarhum\) punya anak\?$/);
});
