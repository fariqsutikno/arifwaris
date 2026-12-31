// Uji pemeriksa soal ujian dengan soal karangan (bukan soal asli: repo ini publik).
import { describe, expect, it } from 'vitest';
import { periksaSoalUjian } from './soal-ujian-periksa';

const PELAJARAN = new Map([['1-1-contoh', 1]]);
const TINGKAT = ['dasar', 'dasar', 'menengah', 'menengah', 'menengah', 'sulit'];

const blok = (urut: number, tingkat = TINGKAT[urut - 1]!, benar = urut % 4) => [
  '<!-- pelajaran: 1-1-contoh -->', '```soal', `kode: U-1-${urut}`, `tingkat: ${tingkat}`, `tanya: Pertanyaan karangan ${urut}?`,
  ...['satu', 'dua', 'tiga', 'empat'].map((teks, i) => `${i === benar ? '*' : '-'} ${teks} | alasan 'karangan'`),
  'pembahasan: Pembahasan karangan.', 'rujukan: R01-1', '```',
].join('\n');
const berkas = (soal: string[]) => [{ nama: 'modul-01.md', teks: `# Modul 1\n\n${soal.join('\n\n')}\n` }];
const enam = (ubah: Record<number, string> = {}) => TINGKAT.map((_, i) => ubah[i + 1] ?? blok(i + 1));

describe('periksaSoalUjian', () => {
  it('menyusun upsert dengan tanda petik yang aman', () => {
    const hasil = periksaSoalUjian(berkas(enam()), PELAJARAN);
    expect(hasil.galat).toEqual([]);
    expect(hasil.jumlah).toBe(6);
    expect(hasil.sql).toContain("('U-1-1', 1, '1-1-contoh', 'dasar', ");
    expect(hasil.sql).toContain("alasan ''karangan''");
    expect(hasil.sql).toContain('on conflict (kode) do update');
  });
  it('menolak komposisi, kode ganda, pelajaran asing, dan blok tanpa komentar', () => {
    const galat = (soal: string[]) => periksaSoalUjian(berkas(soal), PELAJARAN).galat.join('\n');
    expect(galat(enam().slice(1))).toContain('harus 6 soal');
    expect(galat(enam({ 6: blok(6, 'dasar') }))).toContain('soal sulit harus 1');
    expect(galat(enam({ 2: blok(1, 'dasar') }))).toContain('kode dipakai dua kali');
    expect(galat(enam({ 3: blok(3).replace('1-1-contoh', '9-9-asing') }))).toContain('tidak ada di modul 1');
    expect(galat(enam({ 3: blok(3).replace(/<!--.*-->\n/, '') }))).toContain('tepat sesudah baris');
    expect(galat(enam({ 3: blok(3).replace('rujukan: R01-1\n', '') }))).toContain('rujukan');
  });
  it('menolak pola yang bisa ditebak', () => {
    expect(periksaSoalUjian(berkas(TINGKAT.map((t, i) => blok(i + 1, t, 1))), PELAJARAN).galat.join()).toContain('posisi yang sama');
    const panjang = TINGKAT.map((t, i) => blok(i + 1).replace(/^\* (\S+)/m, '* $1 yang dibuat jauh lebih panjang'));
    expect(periksaSoalUjian(berkas(panjang), PELAJARAN).galat.join()).toContain('terpanjang');
  });
  it('tidak menulis SQL bila ada galat', () => {
    expect(periksaSoalUjian(berkas(enam().slice(1)), PELAJARAN).sql).toBe('');
  });
});
