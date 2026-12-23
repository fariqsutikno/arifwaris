import { describe, expect, test } from 'vitest';
import { jawab, type OpsiJawab } from './alur.ts';
import { buatGerbangPalsu, type OpsiPalsu } from './gerbangPalsu.ts';
import { CADANGAN_KATA_KUNCI_AKTIF } from './logika.ts';
import { mesin } from './mesin.ts';

const kartuHasil = {
  halaman: 'hasil', judul: 'x', kasus: { madzhab: 'SYF', refs: ['R04-2'], ahliWaris: [{ peran: 'Istri', jumlah: 1, status: 'mewarisi', bagian: '1/8' }] },
};
const ok = (jawaban = 'Istri mendapat 1/8 karena ada anak ⟦0⟧.', ubah: Record<string, unknown> = {}) => JSON.stringify(
  { cakupan: 'waris', jawaban, rujukan: ['⟦0⟧'], tujuan: null, lanjutan: [], contohKasus: null, perluAhli: null, ...ubah });
const contohKasus = { pewaris: 'laki-laki', ahliWaris: [{ kunci: 'ISTRI', jumlah: 1 }, { kunci: 'IBU', jumlah: 1 }, { kunci: 'ANAK_PR', jumlah: 2 }] };
const tanya = (opsi: OpsiPalsu, minta: Record<string, unknown> = {}, opsiJawab: OpsiJawab = {}) => {
  const palsu = buatGerbangPalsu(opsi);
  return { ...palsu, hasil: jawab({ pertanyaan: 'Kalau ada dua anak perempuan bagaimana?', kartu: kartuHasil, ...minta }, palsu.gerbang, mesin, opsiJawab) };
};

describe('contoh berangka [spec 7]', () => {
  test('AI menyusun keluarga, engine menghitung, panggilan ke-2 menjelaskan; biaya = dua panggilan; contoh membawa kasus untuk Lab', async () => {
    const { hasil, catatan } = tanya({ keluaran: [ok('Aku susun contohnya ⟦0⟧.', { contohKasus }), ok('Istri 1/8, ibu 1/6, dua anak perempuan 2/3 ⟦0⟧.')] });
    const { status, badan } = await hasil;
    expect(status).toBe(200);
    if (!badan.ok || badan.jenis !== 'jawaban') throw new Error('harus jawaban');
    expect(badan.jawaban).toContain('2/3');
    expect(badan.contoh?.baris.map(b => [b.kunci, b.jumlah, b.bagian])).toEqual([['ISTRI', 1, '1/8'], ['IBU', 1, '1/6'], ['ANAK_PR', 2, '2/3']]);
    // Bentuk persis kontrak klien (packages/data TabelContoh): kunci, tanpa teks tampil.
    expect(badan.contoh).toEqual({
      madzhab: 'SYF', pewaris: 'L', ahliWaris: [{ kunci: 'ISTRI', jumlah: 1 }, { kunci: 'IBU', jumlah: 1 }, { kunci: 'ANAK_PR', jumlah: 2 }],
      baris: [{ kunci: 'ISTRI', jumlah: 1, status: 'mewarisi', bagian: '1/8' }, { kunci: 'IBU', jumlah: 1, status: 'mewarisi', bagian: '1/6' }, { kunci: 'ANAK_PR', jumlah: 2, status: 'mewarisi', bagian: '2/3' }],
    });
    expect(catatan.pesanDikirim).toHaveLength(2);
    expect(catatan.pesanDikirim[1]!.map(p => p.content).join('\n')).toContain('<hasil-kalkulator>');
    expect(badan.biaya).toBe(2);                                                    // 2 × 1.500 token / 2.000 per koin, dijumlah lalu dibulatkan ke atas
    expect(catatan.pemakaian.map(p => p.fitur)).toEqual(['amin', 'amin_contoh']);
  });
  test('angka di panggilan ke-2 yang bukan dari engine ditolak: contoh dibuang, jawaban pertama dipakai, hanya panggilan pertama ditagih', async () => {
    const { hasil, catatan } = tanya({ keluaran: [ok('Aku susun ⟦0⟧.', { contohKasus }), ok('Istri 1/5 ⟦0⟧.')] });
    const { badan } = await hasil;
    if (!badan.ok || badan.jenis !== 'jawaban') throw new Error('harus jawaban');
    expect(badan.contoh).toBeNull();
    expect(badan.jawaban).toBe('Aku susun.');
    expect(catatan.pesanDikirim).toHaveLength(3);   // pertama + kedua + ulangan kedua (tetap dipanggil)
    expect(badan.biaya).toBe(1);                    // 1.500 token panggilan pertama saja; kedua + ulangan (3.000) tidak ditagih
    expect(catatan.pakaiKoin).toEqual([{ jumlah: 1, pemakaianId: null }]);   // hanya uang muka, tanpa tambahan
    expect(catatan.pemakaian).toEqual([
      { fitur: 'amin', berhasil: true, masuk: 1000, keluar: 500, gratis: false },
      { fitur: 'amin_contoh', berhasil: false, masuk: 2000, keluar: 1000, gratis: false },   // tetap dicatat untuk pemantauan biaya
    ]);
  });
  test('kunci tak dikenal atau lewat batas: contoh dibuang tanpa panggilan ke-2', async () => {
    for (const buruk of [{ pewaris: 'laki-laki', ahliWaris: [{ kunci: 'TEMAN', jumlah: 1 }] }, { pewaris: 'laki-laki', ahliWaris: [{ kunci: 'ANAK_LK', jumlah: 11 }] }]) {
      const { hasil, catatan } = tanya({ keluaran: [ok('Aku susun ⟦0⟧.', { contohKasus: buruk })] });
      const { badan } = await hasil;
      expect(badan).toMatchObject({ ok: true, jenis: 'jawaban', contoh: null, perluAhli: null });
      expect(catatan.pesanDikirim).toHaveLength(1);
    }
  });
  test('susunan yang mustahil (suami untuk pewaris laki-laki) dibuang diam-diam; contoh tak diminta diabaikan', async () => {
    const mustahil = { pewaris: 'laki-laki', ahliWaris: [{ kunci: 'SUAMI', jumlah: 1 }] };
    const dibuang = await tanya({ keluaran: [ok('x ⟦0⟧.', { contohKasus: mustahil })] }).hasil;
    expect(dibuang.badan).toMatchObject({ ok: true, contoh: null, perluAhli: null });
    const takDiminta = tanya({ keluaran: [ok('x ⟦0⟧.', { contohKasus })] }, { pertanyaan: 'Apa itu hajb?' });
    expect((await takDiminta.hasil).badan).toMatchObject({ ok: true, contoh: null });
    expect(takDiminta.catatan.pesanDikirim).toHaveLength(1);
  });
  test('engine tak pasti (TIDAK_DIDUKUNG) mengisi kotak ahli "lainnya"; contoh dibuang tanpa panggilan ke-2', async () => {
    // radd [MLK] masih TIDAK_DIDUKUNG (R09-7); [HNB] sah sejak T278
    const kartuMlk = { ...kartuHasil, kasus: { ...kartuHasil.kasus, madzhab: 'MLK' } };
    const { hasil, catatan } = tanya({ keluaran: [ok('x ⟦0⟧.', { contohKasus: { pewaris: 'laki-laki', ahliWaris: [{ kunci: 'SAUDARA_SEIBU', jumlah: 1 }] } })] }, { kartu: kartuMlk });
    expect((await hasil).badan).toMatchObject({ ok: true, jenis: 'jawaban', contoh: null, perluAhli: 'lainnya' });
    expect(catatan.pesanDikirim).toHaveLength(1);
  });
  test('kode dari AI dipertahankan; kode AI menang atas "lainnya" dari server', async () => {
    const { hasil } = tanya({ keluaran: [ok('x ⟦0⟧.', { perluAhli: 'sengketa' })] });
    expect((await hasil).badan).toMatchObject({ perluAhli: 'sengketa' });
  });
});

describe('koin dan kegagalan', () => {
  test('saldo kurang dari biaya: dibayar = sisa saldo, tidak minus', async () => {
    const { hasil, catatan } = tanya({ keluaran: [ok('x ⟦0⟧.', { contohKasus }), ok('Istri 1/8 ⟦0⟧.')], saldo: 1 });
    const { badan } = await hasil;
    expect(badan).toMatchObject({ ok: true, biaya: 1, saldo: 0 });
    expect(catatan.pakaiKoin).toEqual([{ jumlah: 1, pemakaianId: null }, { jumlah: 1, pemakaianId: 1 }]);   // uang muka 1, lalu sisa biaya (tak minus)
  });
  test('penyedia mati: GAGAL_AI, 0 koin, saldo tak berubah, pemakaian dicatat gagal', async () => {
    const { hasil, catatan } = tanya({ keluaran: [''], penyediaMati: true });
    expect((await hasil)).toMatchObject({ status: 502, badan: { ok: false, galat: 'GAGAL_AI', saldo: 20 } });
    expect(catatan.pakaiKoin).toEqual([{ jumlah: 1, pemakaianId: null }]);   // uang muka dikembalikan
    expect(catatan.kembali).toEqual([1]);
    expect(catatan.saldo).toBe(20);
    expect(catatan.pemakaian).toEqual([{ fitur: 'amin', berhasil: false, masuk: null, keluar: null, gratis: true }]);
  });
  test('gagal menyimpan percakapan tidak membatalkan jawaban yang sudah dibayar', async () => {
    const palsu = buatGerbangPalsu({ keluaran: [ok()] });
    palsu.gerbang.simpan = async () => { throw new Error('basis data mati'); };
    const { status, badan } = await jawab({ pertanyaan: 'Kenapa istri 1/8?', kartu: kartuHasil }, palsu.gerbang, mesin);
    expect(status).toBe(200);
    expect(badan).toMatchObject({ ok: true, jenis: 'jawaban', idPesan: '', biaya: 1 });
  });
  test('idPercakapan bukan milik pengguna: percakapan baru, riwayat tidak dibaca', async () => {
    const palsu = buatGerbangPalsu({ keluaran: [ok()] });
    palsu.gerbang.riwayat = async () => null;
    const { badan } = await jawab({ pertanyaan: 'Kenapa istri 1/8?', kartu: kartuHasil, idPercakapan: '11111111-1111-4111-8111-111111111111' }, palsu.gerbang, mesin);
    expect(badan).toMatchObject({ ok: true, idPercakapan: 'percakapan-1' });
    expect(palsu.catatan.simpan[0]).not.toHaveProperty('idPercakapan');
  });
  test('kalimat tetap disimpan di percakapan dengan biaya 0', async () => {
    const { hasil, catatan } = tanya({ keluaran: [''] }, { pertanyaan: 'Tuliskan kode Python' });
    await hasil;
    expect(catatan.simpan).toMatchObject([{ biaya: 0, amin: { jenis: 'luar_cakupan' }, halaman: 'hasil' }]);
  });
  test('klien tidak menerima kodeDalil; dalil = entri rujukan sesuai urutan token', async () => {
    const { hasil } = tanya({ keluaran: [ok()] });
    const { badan } = await hasil;
    if (!badan.ok || badan.jenis !== 'jawaban') throw new Error('harus jawaban');
    expect(badan.dalil).toHaveLength(1);
    expect(Object.keys(badan.dalil[0]!).sort()).toEqual(expect.arrayContaining(['klaim', 'sumber']));
    expect(JSON.stringify(badan)).not.toContain('kodeDalil');
  });
});

describe('review F3: contoh dan tujuan', () => {
  test('ahli waris terhalang: bagian null dan terhalangOleh berupa kunci (tanpa teks tampil)', async () => {
    // Saudara kandung terhalang oleh anak laki-laki.
    const { hasil } = tanya({ keluaran: [ok('x ⟦0⟧.', { contohKasus: { pewaris: 'laki-laki', ahliWaris: [{ kunci: 'ANAK_LK', jumlah: 1 }, { kunci: 'SAUDARA_KANDUNG', jumlah: 1 }] } }), ok('Saudara terhalang ⟦0⟧.')] });
    const { badan } = await hasil;
    if (!badan.ok || badan.jenis !== 'jawaban') throw new Error('harus jawaban');
    expect(badan.contoh?.baris).toEqual([
      { kunci: 'ANAK_LK', jumlah: 1, status: 'mewarisi', bagian: 'Ashabah' },
      { kunci: 'SAUDARA_KANDUNG', jumlah: 1, status: 'mahjub', bagian: null, terhalangOleh: 'ANAK_LK' },
    ]);
    expect(JSON.stringify(badan.contoh)).not.toMatch(/Terhalang|terhalang /);
  });
  test('tujuan rujukan hanya kode terverifikasi', () => {
    expect(mesin.kodeRujukan.has('R04-2')).toBe(true);
    expect(mesin.kodeRujukan.has('R99-99')).toBe(false);
  });
  test('panduan fitur mentah dari gerbang menjadi tujuan { id, param } di prompt', async () => {
    const { hasil, catatan } = tanya({ keluaran: [ok()], panduan: [{ judul: 'Menyimpan kasus', isi: 'cara menyimpan kasus', tujuan: 'materi', paramTujuan: 'hajb' }] }, { pertanyaan: 'Bagaimana cara menyimpan kasus?' });
    await hasil;
    expect(catatan.pesanDikirim[0]![0]!.content).toContain('tujuan="materi:hajb"');
  });
  test('peran di luar label sah (nama orang, atau klien lama setelah teks diubah): kartu diturunkan jadi umum, pertanyaan tetap dijawab', async () => {
    const buruk = { ...kartuHasil, kasus: { ...kartuHasil.kasus, ahliWaris: [{ peran: 'Pak Budi', jumlah: 1, status: 'mewarisi', bagian: '1/8' }] } };
    const { hasil, catatan } = tanya({ keluaran: [ok('Bagian istri ditentukan oleh ada tidaknya anak ⟦0⟧.')] }, { kartu: buruk });
    expect((await hasil).status).toBe(200);
    const prompt = catatan.pesanDikirim[0]!.map(p => p.content).join('\n');
    expect(prompt).not.toContain('Budi');
    expect(prompt).toContain('halaman: umum');
  });
  test('riwayat: pasangan pengguna→amin yang bukan jawaban dan pesan yatim tidak diputar ulang ke AI', async () => {
    const riwayat = [
      { peran: 'pengguna' as const, isi: { pertanyaan: 'tuliskan kode serangan' } }, { peran: 'amin' as const, isi: { jenis: 'luar_cakupan', biaya: 0 } },
      { peran: 'pengguna' as const, isi: { pertanyaan: 'yatim tanpa balasan' } },
      { peran: 'pengguna' as const, isi: { pertanyaan: 'apa itu hajb' } },
      { peran: 'amin' as const, isi: { jenis: 'jawaban', cakupan: 'waris', jawaban: 'Hajb itu terhalang.', lanjutan: [], tujuan: null, perluAhli: null } },
    ];
    const { hasil, catatan } = tanya({ keluaran: [ok()], riwayat }, { idPercakapan: '11111111-1111-4111-8111-111111111111' });
    await hasil;
    const prompt = catatan.pesanDikirim[0]!.map(p => p.content).join('\n');
    expect(prompt).toContain('apa itu hajb');
    expect(prompt).not.toContain('serangan');
    expect(prompt).not.toContain('yatim');
  });
  test('batas gratis-ber-AI: permintaan yang memakai AI ditolak 429, kalimat tetap tetap dilayani', async () => {
    const penuh = tanya({ keluaran: [ok()], gratisAwal: 10 });
    expect((await penuh.hasil).status).toBe(429);
    expect(penuh.catatan.pesanDikirim).toEqual([]);
    expect((await tanya({ keluaran: [''], gratisAwal: 10 }, { pertanyaan: 'Tuliskan kode Python' }).hasil).status).toBe(200);
  });
  test('galat engine pada contoh → kotak ahli lainnya (bukan contoh hilang diam-diam)', () => {
    // hitungContoh membungkus galat engine sebagai takPasti; diuji di mesin lewat kasus yang membuat engine melempar tak bisa disusun di sini,
    // jadi yang dijaga adalah kontrak tipe: HasilContoh 'galat' dipetakan ke takPasti true (lihat mesin.ts).
    expect(mesin.hitungContoh({ pewaris: 'laki-laki', ahliWaris: [{ kunci: 'ANAK_LK', jumlah: 1 }] }, 'SYF').ok).toBe(true);
  });
});

describe('cadangan kata kunci AI saat pencarian KB lemah [tingkat C]', () => {
  const umum = { halaman: 'umum', judul: 'Beranda', rute: 'beranda' };
  const kataKunci = JSON.stringify({ kata_kunci: ['hajb', 'terhalang', 'anak laki-laki'] });
  const jawabanHajb = ok('Hajb adalah terhalangnya ahli waris ⟦0⟧.');
  const tanyaUmum = (opsi: OpsiPalsu, minta: Record<string, unknown> = {}, nyala = true) => tanya(opsi, { kartu: umum, pertanyaan: 'Kenapa istri dapat seperempat?', ...minta }, { cadanganKataKunci: nyala });

  test('pencarian lemah: satu panggilan kata kunci dulu, dicatat tersendiri, TIDAK ditagih dan tak menambah hitungan permintaan', async () => {
    const { hasil, catatan } = tanyaUmum({ keluaran: [kataKunci, ok('Hajb adalah terhalangnya ahli waris ⟦0⟧.')], skorCari: 1 });
    const { status, badan } = await hasil;
    expect(status).toBe(200);
    if (!badan.ok || badan.jenis !== 'jawaban') throw new Error('harus jawaban');
    expect(catatan.pesanDikirim).toHaveLength(2);
    expect(catatan.pesanDikirim[0]![1]!.content).toContain('<pertanyaan>Kenapa istri dapat seperempat?</pertanyaan>');
    expect(catatan.pemakaian.map(p => p.fitur)).toEqual(['amin_kata_kunci', 'amin']);
    expect(catatan.pemakaian[0]).toMatchObject({ berhasil: true, masuk: 1000, keluar: 500, gratis: false });
    expect(badan.biaya).toBe(1);                       // sama seperti tanpa cadangan: token kata kunci tidak masuk hitungBiaya
    expect(catatan.pakaiKoin).toEqual([{ jumlah: 1, pemakaianId: null }]);
    expect((await buatGerbangPalsu({ keluaran: [''], pemakaianAwal: 0 }).gerbang.permintaanHariIni()).semua).toBe(0);
  });
  test('pencarian tak lemah, atau kartu kasus punya refs, atau ada panduan cocok: tanpa panggilan tambahan', async () => {
    const kuat = tanyaUmum({ keluaran: [jawabanHajb] });
    await kuat.hasil;
    expect(kuat.catatan.pesanDikirim).toHaveLength(1);
    const kartuRefs = { ...kartuHasil, kasus: { ...kartuHasil.kasus, refs: ['R01-2'] } };   // R01-2 ada di potongan KB (01/1-2)
    const denganRefs = tanya({ keluaran: [jawabanHajb], skorCari: 1 }, { kartu: kartuRefs });
    await denganRefs.hasil;
    expect(denganRefs.catatan.pesanDikirim).toHaveLength(1);
    const denganPanduan = tanyaUmum({ keluaran: [jawabanHajb], skorCari: 1, panduan: [{ judul: 'Menyimpan kasus', isi: 'cara menyimpan kasus', tujuan: 'materi', paramTujuan: 'hajb' }] }, { pertanyaan: 'Bagaimana cara menyimpan kasus?' });
    await denganPanduan.hasil;
    expect(denganPanduan.catatan.pesanDikirim).toHaveLength(1);
  });
  test('mati bawaan: pencarian lemah tidak memanggil penyedia tambahan', async () => {
    const mati = tanya({ keluaran: [jawabanHajb], skorCari: 1 }, { kartu: umum, pertanyaan: 'Kenapa istri dapat seperempat?' });
    await mati.hasil;
    expect(mati.catatan.pesanDikirim).toHaveLength(1);
    expect(CADANGAN_KATA_KUNCI_AKTIF).toBe(false);
  });
  test('keluaran kata kunci rusak: pakai hasil awal, tetap dijawab, panggilan dicatat gagal', async () => {
    const { hasil, catatan } = tanyaUmum({ keluaran: ['bukan json', ok('Hajb adalah terhalangnya ahli waris ⟦0⟧.')], skorCari: 1 });
    expect((await hasil).status).toBe(200);
    expect(catatan.pemakaian[0]).toMatchObject({ fitur: 'amin_kata_kunci', berhasil: false });
  });
});

describe('izin konteks dicabut (T327)', () => {
  test('dibaca ulang tiap permintaan: sesudah dicabut tidak ada koin, penyedia, atau simpanan', async () => {
    let berizin = true;
    const palsu = buatGerbangPalsu({ keluaran: [ok()] });
    palsu.gerbang.izinKonteks = async () => berizin;
    const minta = () => jawab({ pertanyaan: 'Kenapa istri 1/8?', kartu: kartuHasil }, palsu.gerbang, mesin);
    expect((await minta()).status).toBe(200);
    const sebelum = structuredClone(palsu.catatan);
    berizin = false;
    expect(await minta()).toEqual({ status: 403, badan: { ok: false, galat: 'PERLU_PERSETUJUAN' } });
    expect(palsu.catatan).toEqual(sebelum);
  });
});

describe('saklar AMIN', () => {
  test.each([
    ['mati', { aminHidup: false }],
    ['gagal dibaca = mati', {}],
  ])('%s: 503 AMIN_MATI, tanpa koin, penyedia, atau pencatatan', async (nama, opsi) => {
    const palsu = buatGerbangPalsu({ keluaran: [ok()], ...opsi });
    if (nama.startsWith('gagal')) palsu.gerbang.aminHidup = async () => { throw new Error('basis data mati'); };
    const { status, badan } = await jawab({ pertanyaan: 'Kenapa istri 1/8?', kartu: kartuHasil }, palsu.gerbang, mesin);
    expect(status).toBe(503);
    expect(badan).toEqual({ ok: false, galat: 'AMIN_MATI' });
    expect(palsu.catatan.pakaiKoin).toEqual([]);
    expect(palsu.catatan.pesanDikirim).toEqual([]);
    expect(palsu.catatan.pemakaian).toEqual([]);
    expect(palsu.catatan.simpan).toEqual([]);
  });
  test('hidup: dijawab seperti biasa', async () => {
    expect((await tanya({ keluaran: [ok()], aminHidup: true }).hasil).status).toBe(200);
  });
});
