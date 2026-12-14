// Soal kuis mesin diambil dari bank (hanya aturan yang disetujui keilmuan), dibangun ulang
// dari kode lewat kamus diksi web, tampil di kartu kuis pilihan ganda dengan pembahasan setelah menjawab, tanpa XP/rekor.
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buatMemoriBank } from '@waris/data';
import { aturAkunLokal, bacaAntrean } from '../akun/antrean';
import { buatBankSampel } from '../bank/sampelDev';
import { cariSoalKuisBank } from '../bank/cariSoalKuisBank';
import { bacaProgresLatihan } from '../progres';

const KODE = 'K1-0000000000004J402G';
const baris = { kode: KODE, versiGenerator: 1, keluarga: 'biasa', tingkat: 'menengah', modul: [5, 6], label: [], jumlahMayit: 1, jumlahAhliWaris: 0, bentuk: 'kuis', aturan: ['lupaAul', 'pasanganTertukar'] } as const;

beforeEach(() => { localStorage.clear(); aturAkunLokal(null); });
afterEach(cleanup);

describe('cariSoalKuisBank', () => {
  it('hanya soal yang semua aturannya disetujui; hasil dibangun dari kode dengan diksi web', async () => {
    const bank = buatMemoriBank();
    await bank.simpan([{ ...baris, aturan: [...baris.aturan], modul: [...baris.modul], label: [] }]);
    expect(await cariSoalKuisBank(bank, {}, 'b')).toBeUndefined();
    await bank.setujui('lupaAul');
    expect(await cariSoalKuisBank(bank, {}, 'b')).toBeUndefined();
    await bank.setujui('pasanganTertukar');
    const soal = (await cariSoalKuisBank(bank, { tingkat: 'menengah', modul: 5 }, 'b'))!;
    expect(soal.kode).toBe(KODE);
    expect(soal.pilihan.length).toBeGreaterThanOrEqual(3);
    expect(soal.alasanPilihan).toHaveLength(soal.pilihan.length);
    expect(await cariSoalKuisBank(bank, { tingkat: 'sulit' }, 'b')).toBeUndefined();
  });
});
