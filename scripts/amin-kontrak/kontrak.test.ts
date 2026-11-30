// Bukti mekanis kontrak server ↔ klien: tipe klien (packages/data/src/amin.ts, tipe saja) menjadi sasaran penugasan keluaran
// ASLI server. Bila bentuk menyimpang, `tsc -p scripts/tsconfig.amin.json` gagal (vitest sendiri tidak memeriksa tipe); uji runtime
// memastikan tiap varian benar-benar tercapai dan nilainya yang diharapkan.
import { expect, test } from 'vitest';
import type { BalasanAmin as BalasanKlien, JawabanAmin as JawabanKlien, TabelContoh as TabelContohKlien } from '../../packages/data/src/amin';
import { jawab, type IsiPesanAmin } from '../../supabase/functions/amin/alur.ts';
import { buatGerbangPalsu, type OpsiPalsu } from '../../supabase/functions/amin/gerbangPalsu.ts';
import { mesin } from '../../supabase/functions/amin/mesin.ts';

// ─── Penugasan tipe (gagal di tsc bila menyimpang) ───────────────────────────
type IsiTersimpanKlien = Omit<JawabanKlien, 'idPercakapan' | 'idPesan'> | { jenis: 'luar_cakupan' | 'soal_latihan' };
type Jamin<T extends true> = T;
export type _IsiTersimpanSesuai = Jamin<IsiPesanAmin extends IsiTersimpanKlien ? true : false>;

const kartu = { halaman: 'hasil', judul: 'x', kasus: { madzhab: 'SYF', refs: ['R04-2'], ahliWaris: [{ peran: 'Istri', jumlah: 1, status: 'mewarisi', bagian: '1/8' }] } };
const ok = (jawaban: string, ubah: Record<string, unknown> = {}) => JSON.stringify(
  { cakupan: 'waris', jawaban, rujukan: ['⟦0⟧'], tujuan: null, lanjutan: ['lebih_rinci'], contohKasus: null, perluAhli: null, ...ubah });
const contohKasus = { pewaris: 'laki-laki', ahliWaris: [{ kunci: 'ANAK_LK', jumlah: 1 }, { kunci: 'SAUDARA_KANDUNG', jumlah: 1 }] };

async function tanya(opsi: OpsiPalsu, minta: Record<string, unknown> = {}) {
  const palsu = buatGerbangPalsu(opsi);
  const { status, badan } = await jawab({ pertanyaan: 'Kalau ada anak laki-laki bagaimana?', kartu, ...minta }, palsu.gerbang, mesin);
  const klien: BalasanKlien = badan;   // ← kontrak: balasan asli server ditugaskan ke tipe klien
  return { status, klien, catatan: palsu.catatan };
}

test('contoh asli mesin.hitungContoh dapat ditugaskan ke TabelContoh klien', () => {
  const hasil = mesin.hitungContoh({ pewaris: 'laki-laki', ahliWaris: [{ kunci: 'ANAK_LK', jumlah: 1 }, { kunci: 'SAUDARA_KANDUNG', jumlah: 1 }] }, 'SYF');
  if (!hasil.ok) throw new Error('contoh harus OK');
  const tabel: TabelContohKlien = hasil.tabel;
  expect(tabel.baris.find(b => b.kunci === 'SAUDARA_KANDUNG')).toMatchObject({ status: 'mahjub', bagian: null });
});

test('varian jawaban (dengan contoh) dan isi pesan tersimpan sesuai tipe klien', async () => {
  const { klien, catatan } = await tanya({ keluaran: [ok('x ⟦0⟧.', { contohKasus }), ok('Anak mendapat sisa ⟦0⟧.')] });
  if (!klien.ok || klien.jenis !== 'jawaban') throw new Error('harus jawaban');
  const jawaban: JawabanKlien = klien;
  expect(jawaban.contoh?.pewaris).toBe('L');
  const tersimpan: IsiPesanAmin = catatan.simpan.at(-1)!.amin;
  expect(tersimpan.jenis).toBe('jawaban');
});

test('varian kalimat tetap luar_cakupan dan soal_latihan', async () => {
  const luar = await tanya({ keluaran: [''] }, { pertanyaan: 'Tuliskan kode Python' });
  expect(luar.klien).toMatchObject({ ok: true, jenis: 'luar_cakupan', biaya: 0 });
  const soal = await tanya({ keluaran: [''], soalKuis: ['Seorang laki-laki wafat meninggalkan istri, ibu, dan dua anak perempuan. Siapa saja yang mewarisi?'] },
    { pertanyaan: 'Seorang laki-laki wafat meninggalkan istri, ibu, dan dua anak perempuan. Siapa saja yang mewarisi?' });
  expect(soal.klien).toMatchObject({ ok: true, jenis: 'soal_latihan', biaya: 0 });
  expect(luar.catatan.simpan.at(-1)!.amin).toMatchObject({ jenis: 'luar_cakupan' });
});

test('varian galat: GAGAL_AI, KOIN_HABIS (saldo 0 dan batas harian), TIDAK_SAH', async () => {
  expect((await tanya({ keluaran: [''], penyediaMati: true })).klien).toMatchObject({ ok: false, galat: 'GAGAL_AI' });
  const habis = await tanya({ keluaran: [ok('x ⟦0⟧.')], saldo: 0 });
  expect(habis.klien).toMatchObject({ ok: false, galat: 'KOIN_HABIS', saldo: 0 });
  expect(typeof (habis.klien as { terisiPada?: string }).terisiPada).toBe('string');
  expect((await tanya({ keluaran: [ok('x ⟦0⟧.')], pemakaianAwal: 1000 })).klien).toMatchObject({ ok: false, galat: 'KOIN_HABIS' });
  expect((await tanya({ keluaran: [''] }, { pertanyaan: '' })).klien).toMatchObject({ ok: false, galat: 'TIDAK_SAH' });
});

test('varian kotak ahli: perluAhli berupa kode klien (KodeAhli)', async () => {
  const { klien } = await tanya({ keluaran: [ok('x ⟦0⟧.', { perluAhli: 'sengketa' })] });
  if (!klien.ok || klien.jenis !== 'jawaban') throw new Error('harus jawaban');
  expect(klien.perluAhli).toBe('sengketa');
});
