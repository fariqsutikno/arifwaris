import { describe, expect, it } from 'vitest';
import { amatiHasil, bandingkanBagian, kasusSebelumnya, type PotretBagian } from '../hasil/perubahan';
import { kasusBaru } from '../kasus';

const potret = (penerima: PotretBagian['penerima'], terhalang: PotretBagian['terhalang'] = []): PotretBagian => ({ penerima, terhalang });
const orang = (id: string, nama: string, bagian: string, nominal: bigint) => ({ id, nama, bagian, nominal });

describe('bandingkanBagian (W-02): apa yang berubah antara dua hasil', () => {
  const sebelum = potret([orang('i', 'Ibu', '1/6', 100n), orang('sa', 'Saudara', '5/9', 500n), orang('si', 'Saudari', '5/18', 250n)]);

  it('ayah ditambahkan: ibu berubah, kedua saudara terhalang, ayah baru', () => {
    const sesudah = potret([orang('i', 'Ibu', '1/6', 100n), orang('a', 'Ayah', '5/6', 850n)],
      [{ id: 'sa', nama: 'Saudara', alasan: 'Terhalang oleh Ayah' }, { id: 'si', nama: 'Saudari', alasan: 'Terhalang oleh Ayah' }]);
    expect(bandingkanBagian(sebelum, sesudah)).toEqual([
      { jenis: 'terhalang', nama: 'Saudara', lama: '5/9', alasan: 'Terhalang oleh Ayah' },
      { jenis: 'terhalang', nama: 'Saudari', lama: '5/18', alasan: 'Terhalang oleh Ayah' },
      { jenis: 'baru', nama: 'Ayah', baru: '5/6', nominal: 850n },
    ]);
  });

  it('bagian atau nominal berbeda = berubah dengan selisih; sama persis = tidak dilaporkan', () => {
    const sesudah = potret([orang('i', 'Ibu', '1/3', 200n), orang('sa', 'Saudara', '5/9', 500n), orang('si', 'Saudari', '5/18', 250n)]);
    expect(bandingkanBagian(sebelum, sesudah)).toEqual([{ jenis: 'berubah', nama: 'Ibu', lama: '1/6', baru: '1/3', selisih: 100n }]);
    expect(bandingkanBagian(sebelum, sebelum)).toEqual([]);
  });

  it('orang yang dihapus dari susunan dilaporkan sebagai dihapus', () => {
    expect(bandingkanBagian(sebelum, potret([orang('i', 'Ibu', '1/6', 100n)])))
      .toEqual([{ jenis: 'dihapus', nama: 'Saudara', lama: '5/9' }, { jenis: 'dihapus', nama: 'Saudari', lama: '5/18' }]);
  });
});

describe('amatiHasil: perubahan bertahan selama kasus sama, hilang untuk kasus lain', () => {
  it('hasil pertama tanpa perubahan; hasil berbeda memunculkan perubahan; render ulang tidak menghapusnya', () => {
    const a = potret([orang('i', 'Ibu', '1/6', 100n)]);
    const b = potret([orang('i', 'Ibu', '1/3', 200n)]);
    expect(amatiHasil('kasus-1', a)).toEqual([]);
    expect(amatiHasil('kasus-1', b)).toHaveLength(1);
    expect(amatiHasil('kasus-1', b)).toHaveLength(1);
    expect(amatiHasil('kasus-2', b)).toEqual([]);
  });
});

describe('kasusSebelumnya: jalan kembali ke susunan sebelum perubahan', () => {
  it('menyerahkan kasus sebelum perubahan hanya selama ada perubahan', () => {
    const lama = kasusBaru('L');
    const baru = kasusBaru('P');
    amatiHasil('kasus-undo', potret([orang('i', 'Ibu', '1/6', 100n)]), lama);
    expect(kasusSebelumnya()).toBeUndefined();
    amatiHasil('kasus-undo', potret([orang('i', 'Ibu', '1/3', 200n)]), baru);
    expect(kasusSebelumnya()).toBe(lama);
  });
});
