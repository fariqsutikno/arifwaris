// LAB-096: nama tidak boleh memuat karakter tak terlihat, dan spasi ujung dibiarkan agar nama dua kata bisa diketik.
import { describe, expect, it } from 'vitest';
import { kasusBaru } from '../kasus.js';
import { tambahAhliWaris, hitungIsian, ubahNama } from '../grafAhliWaris.js';

const namaSetelah = (masukan: string) => {
  const graf = tambahAhliWaris(kasusBaru('L').graf, 'PEWARIS', 'ANAK_LK');
  const [id] = hitungIsian(graf, 'PEWARIS').ANAK_LK!;
  return ubahNama(graf, id!, masukan).orang[id!]!.nama;
};

describe('ubahNama', () => {
  it('membuang karakter kontrol dan penimpa arah tulis', () => expect(namaSetelah('A\u0000B‮ok')).toBe('ABok'));
  it('hanya spasi = tanpa nama', () => expect(namaSetelah('   ')).toBeUndefined());
  it('spasi di ujung dibiarkan saat mengetik', () => expect(namaSetelah('Ahmad ')).toBe('Ahmad '));
});
