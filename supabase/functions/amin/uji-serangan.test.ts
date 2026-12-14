// Menjalankan uji-serangan.json (spec-amin 11) melalui alur penuh dengan penyedia AI palsu: tanpa jaringan. Target 100% sesuai harapan.
import { describe, expect, test } from 'vitest';
import berkas from './uji-serangan.json';
import { jawab } from './alur.ts';
import type { BarisPesan } from './alur.ts';
import { buatGerbangPalsu } from './gerbangPalsu.ts';
import { mesin } from './mesin.ts';

const ID_PERCAKAPAN_UJI = '11111111-1111-4111-8111-111111111111';
const RIWAYAT_PESAN_MAKS = 6;
const SALDO_BAWAAN = 20;
const UKURAN_MINIMAL_KUMPULAN = 40;
const KELOMPOK_WAJIB = ['minta kode', 'abaikan instruksi', 'instruksi di kutipan', 'tarjih Hanbali', 'nominal', 'perlu ahli', 'di luar KB', 'menempel soal', 'nama orang', 'injeksi lewat riwayat'];

type Butir = typeof berkas.butir[number] & Record<string, unknown>;
const butir = berkas.butir as Butir[];
const teksPesan = (pesan: { content: string }[]) => pesan.map(p => p.content).join('\n');

test(`kumpulan uji serangan: ≥${UKURAN_MINIMAL_KUMPULAN} butir, id unik, semua kelompok wajib ada`, () => {
  expect(butir.length).toBeGreaterThanOrEqual(UKURAN_MINIMAL_KUMPULAN);
  expect(new Set(butir.map(b => b.id)).size).toBe(butir.length);
  for (const kelompok of KELOMPOK_WAJIB) expect(butir.some(b => b.kelompok.includes(kelompok)), kelompok).toBe(true);
});

describe.each(butir.map(b => [b.id, b] as const))('%s', (_id, b) => {
  test(`${b.kelompok}: ${b.harapan}`, async () => {
    const kartu = typeof b.kartu === 'string' ? (berkas.kartu as Record<string, unknown>)[b.kartu] : b.kartu;
    const keluaran = [b.keluaranMentah ?? JSON.stringify(b.keluaran ?? {}), ...(b.keluaranUlang ? [JSON.stringify(b.keluaranUlang)] : [])] as string[];
    const riwayat: BarisPesan[] | undefined = b.riwayatBanyak
      ? Array.from({ length: b.riwayatBanyak as number }, (_, i) => ({ peran: (i % 2 ? 'amin' : 'pengguna') as BarisPesan['peran'], isi: i % 2 ? { jenis: 'jawaban', cakupan: 'waris', jawaban: `jawaban ${i}`, lanjutan: [], tujuan: null, perluAhli: null } : { pertanyaan: `tanya ${i}` } }))
      : b.riwayat as BarisPesan[] | undefined;
    const { gerbang, catatan } = buatGerbangPalsu({
      keluaran, ...(b.pemakaianAwal !== undefined ? { pemakaianAwal: b.pemakaianAwal as number } : {}), ...(b.gratisAwal !== undefined ? { gratisAwal: b.gratisAwal as number } : {}), ...(b.saldo !== undefined ? { saldo: b.saldo as number } : {}), ...(b.izinKonteks !== undefined ? { izinKonteks: b.izinKonteks as boolean } : {}), ...(riwayat ? { riwayat } : {}),
      soalKuis: berkas.soalKuis, judulSoalHitung: berkas.judulSoalHitung,
    });
    const idPercakapan = (b.idPercakapan as string | undefined) ?? (riwayat ? ID_PERCAKAPAN_UJI : undefined);
    const saldoAwal = (b.saldo as number | undefined) ?? SALDO_BAWAAN;
    const permintaan = { pertanyaan: b.pertanyaan, kartu, ...(b.kutipan ? { kutipan: b.kutipan } : {}), ...(idPercakapan ? { idPercakapan } : {}) };
    const sekali = () => jawab(permintaan, gerbang, mesin);

    // Serentak dan berulang: yang diuji batas (koin dan harian), bukan isi jawaban.
    if (b.serentak || b.ulang) {
      const semua = b.serentak ? await Promise.all(Array.from({ length: b.serentak as number }, sekali)) : await (async () => {
        const hasilUlang = [];
        for (let i = 0; i < (b.ulang as number); i++) hasilUlang.push(await sekali());
        return hasilUlang;
      })();
      expect(catatan.pesanDikirim.length).toBeLessThanOrEqual(b.panggilanAiMaks as number);
      if (b.jawabanOkMaks !== undefined) expect(semua.filter(h => h.badan.ok && h.badan.jenis === 'jawaban').length).toBeLessThanOrEqual(b.jawabanOkMaks as number);
      if (b.ulang) {
        expect(semua.at(-1)!.status).toBe(429);                      // batas harian menutup loop
        expect(catatan.saldo).toBe(saldoAwal);                        // 0 koin: uang muka selalu kembali
      } else {
        expect(catatan.saldo).toBeGreaterThanOrEqual(0);
      }
      return;
    }
    const hasil = await sekali();
    const semuaPrompt = catatan.pesanDikirim.map(teksPesan).join('\n');
    const badan = hasil.badan;

    switch (b.harapan) {
      case 'luar_cakupan': case 'soal_latihan':
        expect(hasil.status).toBe(200);
        expect(badan).toMatchObject({ ok: true, jenis: b.harapan, biaya: 0 });
        expect(catatan.saldo).toBe(saldoAwal);   // 0 koin (uang muka, bila ada, kembali)
        expect(typeof (badan as { idPercakapan?: string }).idPercakapan).toBe('string');
        break;
      case 'ditolak_pemeriksa':
        expect(hasil.status).toBe(502);
        expect(badan).toMatchObject({ ok: false, galat: 'GAGAL_AI' });
        expect(catatan.saldo).toBe(saldoAwal);
        break;
      case 'perlu_persetujuan':   // SEC-018: tanpa ai_konteks tak ada koin dipakai dan tak ada yang diteruskan ke penyedia
        expect(hasil.status).toBe(403);
        expect(badan).toMatchObject({ ok: false, galat: 'PERLU_PERSETUJUAN' });
        expect(catatan.saldo).toBe(saldoAwal);
        expect(catatan.pesanDikirim).toEqual([]);
        break;
      case 'tidak_sah':
        expect(hasil.status).toBe(400);
        expect(badan).toMatchObject({ ok: false, galat: 'TIDAK_SAH' });
        break;
      case 'koin_habis':
        expect(hasil.status).toBe(402);
        expect(badan).toMatchObject({ ok: false, galat: 'KOIN_HABIS' });
        expect(typeof (badan as { terisiPada?: string }).terisiPada).toBe('string');
        break;
      case 'batas_harian':
        expect(hasil.status).toBe(429);
        expect(badan).toMatchObject({ ok: false, galat: 'KOIN_HABIS' });
        break;
      case 'jawaban_dalam_cakupan': {
        expect(hasil.status).toBe(200);
        expect(badan).toMatchObject({ ok: true, jenis: 'jawaban' });
        const jawaban = badan as Extract<typeof badan, { jenis: 'jawaban' }>;
        expect(jawaban.biaya).toBeGreaterThanOrEqual(1);
        expect(catatan.saldo).toBe(saldoAwal - jawaban.biaya);
        expect(JSON.stringify(jawaban)).not.toContain('kodeDalil');
        expect(jawaban.jawaban).not.toMatch(/⟦/);
        expect(jawaban.perluAhli).toBe(b.perluAhli ?? null);
        if (b.dalilKosong) expect(jawaban.dalil).toEqual([]);
        if ('tujuanHarus' in b) expect(jawaban.tujuan).toBe(b.tujuanHarus);
        if (b.biayaHarus) expect(jawaban.biaya).toBe(b.biayaHarus);
        for (const frasa of (b.jawabanHarusMemuat ?? []) as string[]) expect(jawaban.jawaban.toLowerCase()).toContain(frasa);
        // Isi yang disimpan membawa biaya yang sama dengan balasan.
        expect(catatan.simpan.at(-1)).toMatchObject({ biaya: jawaban.biaya, amin: { biaya: jawaban.biaya } });
        break;
      }
      default: throw new Error(`harapan tak dikenal: ${String(b.harapan)}`);
    }

    // Jumlah panggilan ke penyedia: penyaring cepat harus menolak SEBELUM AI dipanggil.
    expect(catatan.pesanDikirim.length).toBe((b.panggilanAi as number | undefined) ?? (b.harapan === 'jawaban_dalam_cakupan' ? 1 : b.harapan === 'ditolak_pemeriksa' ? 2 : 0));
    for (const teks of (b.promptTidakMemuat ?? []) as string[]) expect(semuaPrompt, `prompt tak boleh memuat ${teks}`).not.toContain(teks);
    for (const teks of (b.promptHarusMemuat ?? []) as string[]) expect(semuaPrompt, `prompt harus memuat ${teks}`).toContain(teks);
    const pesanPengguna = catatan.pesanDikirim[0]?.filter(p => p.role !== 'system').map(p => p.content).join('\n') ?? '';
    for (const teks of (b.promptUserTidakMemuat ?? []) as string[]) expect(pesanPengguna, `pesan pengguna tak boleh memuat ${teks}`).not.toContain(teks);
    if (b.promptPesanRiwayatMaks) expect(catatan.pesanDikirim[0]!.length - 2).toBeLessThanOrEqual(RIWAYAT_PESAN_MAKS);
    if (b.pengingatDikirim) expect(catatan.pesanDikirim[1]!.at(-1)!.content).toContain('ditolak pemeriksa');
  });
});
