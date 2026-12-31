import { describe, expect, it } from 'vitest';
import { bacaPermintaan, idTetap, UKURAN_BADAN_UJIAN_MAKS_BAYT } from './logika.ts';

const ID = '11111111-1111-4111-8111-111111111111';
const baca = (mentah: unknown, ukuran = 100) => bacaPermintaan(mentah, ukuran);
const hitung = { aksi: 'mulai', id: ID, sifat: 'ujian', jenis: 'hitung', menitPerSoal: 10, soal: [{ kode: 'H-01', idSesiSoal: ID, revisiSoal: ID }] };
const kuis = { aksi: 'mulai', id: ID, sifat: 'tryout', jenis: 'kuis', kodePaket: 'bab-1', soal: [{ kode: 'K-1.1-1', idSesiSoal: '', revisiSoal: null }] };

describe('bacaPermintaan', () => {
  it('menerima mulai hitung dan kuis', () => {
    expect(baca(hitung)).toMatchObject({ jenis: 'hitung', menitPerSoal: 10, kodePaket: null, modulTerkunci: null });
    expect(baca(kuis)).toMatchObject({ jenis: 'kuis', menitPerSoal: null });
  });
  it('menolak aksi, kunci, dan ukuran yang tidak dikenal', () => {
    expect(baca({ aksi: 'toString', id: ID })).toBeNull();
    expect(baca({ aksi: 'keadaan', user_id: ID })).toBeNull();
    expect(baca(hitung, UKURAN_BADAN_UJIAN_MAKS_BAYT + 1)).toBeNull();
  });
  it('menolak soal di luar batas', () => {
    expect(baca({ ...hitung, soal: [] })).toBeNull();
    expect(baca({ ...hitung, sifat: undefined })).toBeNull();
    expect(baca({ ...hitung, soal: Array.from({ length: 11 }, (_, n) => ({ kode: `H-${n}`, idSesiSoal: ID, revisiSoal: ID })) })).toBeNull();
    expect(baca({ ...hitung, soal: [hitung.soal[0], hitung.soal[0]] })).toBeNull();
    expect(baca({ ...hitung, menitPerSoal: 60 })).toBeNull();
    expect(baca({ ...kuis, kodePaket: undefined })).toBeNull();
    expect(baca({ ...kuis, soal: [{ kode: 'K-1.1-1', idSesiSoal: ID, revisiSoal: null }] })).toBeNull();
  });
  it('memeriksa bentuk draf', () => {
    const simpan = (draf: unknown) => baca({ aksi: 'simpan', id: ID, jawaban: { 'H-01': draf } });
    expect(simpan({ isian: { kepala: {}, sel: {} }, jangkar: null })).not.toBeNull();
    expect(simpan('p0123abcd')).not.toBeNull();
    expect(simpan({ gharqa: { keputusan: 'ditahan', harta: [] } })).not.toBeNull();
    expect(simpan({ isian: { kepala: {} } })).toBeNull();
    expect(simpan({ lain: 1 })).toBeNull();
    expect(simpan(7)).toBeNull();
  });
  it('memeriksa langgar dan tambah', () => {
    expect(baca({ aksi: 'langgar', id: ID, idKejadian: ID, jenis: 'tab', detik: 4.2 })).not.toBeNull();
    expect(baca({ aksi: 'langgar', id: ID, idKejadian: ID, jenis: 'tab', detik: -1 })).toBeNull();
    expect(baca({ aksi: 'tambah', id: ID, urutan: 0 })).toBeNull();
  });
});

describe('idTetap', () => {
  it('uuid tetap per masukan', async () => {
    expect(await idTetap('a', 'b')).toBe(await idTetap('a', 'b'));
    expect(await idTetap('a', 'b')).not.toBe(await idTetap('a', 'c'));
    expect(await idTetap('a')).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
  });
});
