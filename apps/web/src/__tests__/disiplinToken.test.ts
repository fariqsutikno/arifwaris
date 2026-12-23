// Penjaga sistem desain (GAY-049): token CSS yang dipakai harus terdefinisi, dan hex di luar token.css tidak boleh bertambah.
// Angka batas hex adalah catatan utang; turunkan saat hex diganti var(), jangan dinaikkan.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const FOLDER_GAYA = join(__dirname, '..', 'gaya');
const BATAS_HEX_DI_LUAR_TOKEN = 216;
// Hex di TS/TSX. Palet avatar (hasil/warnaOrang.ts, 11 hex) sengaja tetap: warnanya data per orang, bukan token tema.
const BATAS_HEX_DI_KODE = 29;

const berkasCss = readdirSync(FOLDER_GAYA).filter((nama) => nama.endsWith('.css'));
const isi = (nama: string) => readFileSync(join(FOLDER_GAYA, nama), 'utf8');

describe('disiplin token CSS', () => {
  it('setiap var(--x) tanpa cadangan punya definisi', () => {
    const semua = berkasCss.map(isi).join('\n');
    const terdefinisi = new Set([...semua.matchAll(/(--[\w-]+)\s*:/g)].map((cocok) => cocok[1]));
    // properti kustom yang diisi dari TSX lewat style={{ '--x': … }}
    const sumber = readdirSync(join(__dirname, '..'), { recursive: true, encoding: 'utf8' })
      .filter((nama) => nama.endsWith('.tsx'))
      .map((nama) => readFileSync(join(__dirname, '..', nama), 'utf8')).join('\n');
    for (const cocok of sumber.matchAll(/['"`](--[\w-]+)['"`]/g)) terdefinisi.add(cocok[1]);
    const tak = [...semua.matchAll(/var\((--[\w-]+)\s*\)/g)].map((cocok) => cocok[1]).filter((nama) => !terdefinisi.has(nama));
    expect([...new Set(tak)]).toEqual([]);
  });

  it('latar dialog menutup layar: .konfirmasi dan .modal-latar fixed (aturan ini pernah hilang saat dirapikan)', () => {
    expect(isi('komponen.css')).toMatch(/\.konfirmasi,\s*\.modal-latar\{position:fixed;inset:0;/);
  });

  it('hex di luar token.css tidak melebihi batas', () => {
    const jumlah = berkasCss.filter((nama) => nama !== 'token.css')
      .reduce((total, nama) => total + (isi(nama).match(/#[0-9a-fA-F]{3,8}\b/g)?.length ?? 0), 0);
    expect(jumlah).toBeLessThanOrEqual(BATAS_HEX_DI_LUAR_TOKEN);
  });

  it('hex di berkas TS/TSX tidak melebihi batas (T164d)', () => {
    const akar = join(__dirname, '..');
    const jumlah = readdirSync(akar, { recursive: true, encoding: 'utf8' })
      .filter((nama) => /\.tsx?$/.test(nama) && !/\.test\.tsx?$/.test(nama) && !nama.includes('__tests__'))
      .reduce((total, nama) => total + (readFileSync(join(akar, nama), 'utf8').match(/#[0-9a-fA-F]{3,8}\b/g)?.length ?? 0), 0);
    expect(jumlah).toBeLessThanOrEqual(BATAS_HEX_DI_KODE);
  });
});
