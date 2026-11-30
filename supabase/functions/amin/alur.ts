// Alur satu pertanyaan AMIN (spec-amin bagian 2), tanpa I/O langsung: semua yang menyentuh dunia luar (database, penyedia AI,
// jam) masuk lewat `Gerbang` yang dirakit index.ts; hitungan engine lewat `Mesin`. Jadi seluruh alur dites tanpa jaringan.
// Urutan: baca permintaan → isi jatah → penyaring cepat → persetujuan konteks → cek saldo → sumber → panggilan AI (+ulang 1×)
// → contoh berangka (engine, panggilan ke-2) → kotak ahli → potong koin → simpan percakapan.
// Aturan koin: luar_cakupan, soal_latihan, dan GAGAL_AI = 0 koin (hitungBiaya tidak dipanggil); selain itu biaya = jumlah
// yang benar-benar terpotong (pakai_koin), bukan taksiran.
import {
  adalahTitikBlocked, bacaPermintaan, contohDiminta, hitungBiaya, himpunanPecahan, JATAH_HARIAN, kemiripanTerbesar,
  pangkasKartu, periksaContoh, periksaJawaban, perluasPertanyaan, PETUNJUK_CONTOH, pilihPanduan, rakitSumber, RIWAYAT_PESAN_MAKS,
  saringCepat, SUMBER_POTONGAN_MAKS, susunPengingat, susunPrompt, tambahKotakAhli, teksKartuUntukPecahan, awalHariBerikutWib,
  type Dalil, type IdTujuan, type JawabanAmin, type KartuKonteks, type Lanjutan, type Madzhab, type PerluAhli, type PermintaanAmin,
  type PesanChat, type PesanRiwayat, type PotonganKb, type Sumber, type Tujuan,
} from './logika.ts';
import type { Mesin, TabelContoh } from './mesin.ts';
import type { HasilAi } from './penyedia.ts';

// ─── Kontrak ─────────────────────────────────────────────────────────────────

export type BalasanAmin =
  | { ok: true; idPercakapan: string; idPesan: string; jenis: 'jawaban'; jawaban: string; cakupan: 'waris' | 'aplikasi' | 'belajar';
      dalil: Dalil[]; tujuan: Tujuan | null; lanjutan: Lanjutan[]; contoh: TabelContoh | null; perluAhli: PerluAhli | null; biaya: number; saldo: number }
  | { ok: true; jenis: 'luar_cakupan' | 'soal_latihan'; biaya: 0; saldo: number }
  | { ok: false; galat: 'BELUM_MASUK' | 'KOIN_HABIS' | 'TIDAK_SAH' | 'GAGAL_AI'; terisiPada?: string; saldo?: number };
export interface HasilJawab { status: number; badan: BalasanAmin }

export interface PanduanFitur { judul: string; isi: string; tujuan?: Tujuan }
export interface BarisPesan { peran: 'pengguna' | 'amin'; isi: Record<string, unknown> }
export interface ParamDinamis { materi: ReadonlySet<string>; faq: ReadonlySet<string>; tanyaJawab: ReadonlySet<string> }
export interface PemakaianAi { fitur: 'amin' | 'amin_contoh'; berhasil: boolean; masuk: number | null; keluar: number | null }

// Batas ke dunia luar (diisi index.ts dengan Supabase + penyedia; diisi uji dengan data palsu).
export interface Gerbang {
  sekarang(): Date;
  izinKonteks(): Promise<boolean>;
  isiJatah(jatah: number): Promise<number>;
  pakaiKoin(jumlah: number, pemakaianId: number | null): Promise<{ dibayar: number; saldo: number }>;
  catatPemakaian(pemakaian: PemakaianAi): Promise<number | null>;
  kemiripanKuis(teks: string): Promise<number>;
  judulSoalHitung(): Promise<string[]>;
  potonganMenurutRefs(refs: readonly string[], madzhab: Madzhab): Promise<PotonganKb[]>;
  cariKb(kueri: string, batas: number, madzhab: Madzhab): Promise<PotonganKb[]>;
  panduanFitur(): Promise<PanduanFitur[]>;
  paramDinamis(): Promise<ParamDinamis>;
  riwayat(idPercakapan: string): Promise<BarisPesan[] | null>;   // null = bukan percakapan milik pengguna ini
  simpan(masukan: {
    idPercakapan?: string; halaman: string; judul: string;
    pengguna: { pertanyaan: string; kutipan?: string }; amin: Record<string, unknown>; biaya: number;
  }): Promise<{ idPercakapan: string; idPesan: string }>;
  tanyaAi(pesan: readonly PesanChat[], suhu: number): Promise<HasilAi>;
}

const PANDUAN_MAKS = 4;
const KB_CARI_BATAS = SUMBER_POTONGAN_MAKS;
const KOIN_MINIMAL_UNTUK_BERTANYA = 1;

const tolak = (status: number, galat: 'BELUM_MASUK' | 'KOIN_HABIS' | 'TIDAK_SAH' | 'GAGAL_AI', ekstra: { terisiPada?: string; saldo?: number } = {}): HasilJawab =>
  ({ status, badan: { ok: false, galat, ...ekstra } });

// ─── Alur utama ──────────────────────────────────────────────────────────────

export async function jawab(json: unknown, gerbang: Gerbang, mesin: Mesin): Promise<HasilJawab> {
  const baca = bacaPermintaan(json);
  if (!baca.ok) return tolak(400, 'TIDAK_SAH');
  const { permintaan } = baca;
  const saldoAwal = await gerbang.isiJatah(JATAH_HARIAN);

  const saring = await saringPertanyaan(permintaan, gerbang);
  if (!saring.lolos) return kalimatTetap(permintaan, gerbang, saring.jenis, saldoAwal);

  if (saldoAwal < KOIN_MINIMAL_UNTUK_BERTANYA) {
    return tolak(402, 'KOIN_HABIS', { terisiPada: awalHariBerikutWib(gerbang.sekarang()), saldo: saldoAwal });
  }

  // Tanpa persetujuan ai_konteks isi kartu dibuang; halaman dan judul tetap [spec 2 langkah 4].
  const kartu = (await gerbang.izinKonteks()) ? permintaan.kartu : pangkasKartu(permintaan.kartu);
  const madzhab: Madzhab = 'kasus' in kartu ? kartu.kasus.madzhab : 'SYF';
  const kandidat = await kumpulkanKandidat(permintaan, kartu, madzhab, gerbang);
  const sumber = rakitSumber(kandidat, mesin.entriRujukan, madzhab);
  const panduan = pilihPanduan(await gerbang.panduanFitur(), permintaan.pertanyaan, PANDUAN_MAKS);
  const riwayatMentah = permintaan.idPercakapan ? await gerbang.riwayat(permintaan.idPercakapan) : [];
  const idPercakapan = riwayatMentah === null ? undefined : permintaan.idPercakapan;   // id asing/terhapus → percakapan baru
  const riwayat = bacaRiwayat(riwayatMentah ?? []);
  const param = await gerbang.paramDinamis();
  const paramAda = (id: IdTujuan, nilai: string) => paramTujuanAda(id, nilai, param, mesin);

  const permintaanKartu: PermintaanAmin = { ...permintaan, kartu };
  const pemakaian: { masuk: number | null; keluar: number | null }[] = [];
  const pertama = await tanyaDanPeriksa(gerbang, 'amin', susunPrompt({ permintaan: permintaanKartu, sumber, panduan, riwayat }), {
    jumlahDalil: sumber.dalil.length, paramAda,
    pecahanSah: himpunanPecahan(teksKartuUntukPecahan(kartu), ...teksSumber(sumber), ...panduan.map(p => p.isi)),
  }, pemakaian);
  if (pertama.hasil.jenis === 'gagal') return tolak(502, 'GAGAL_AI', { saldo: saldoAwal });
  if (pertama.hasil.jenis === 'luar_cakupan') return kalimatTetap(permintaan, gerbang, 'luar_cakupan', saldoAwal, idPercakapan);

  let akhir = { jawaban: pertama.hasil.jawaban, sumber };
  let contoh: TabelContoh | null = null;
  let engineTakPasti = false;
  const minta = pertama.hasil.jawaban.contohKasus;
  if (minta && contohDiminta(permintaan)) {
    const kasusSah = periksaContoh(minta, mesin.kunciSah);
    const hitung = kasusSah.ok ? mesin.hitungContoh(minta, madzhab) : null;
    if (hitung && !hitung.ok) engineTakPasti = hitung.takPasti;
    if (hitung?.ok) {
      const sumberContoh = rakitSumber([...await gerbang.potonganMenurutRefs(hitung.refs, madzhab), ...kandidat], mesin.entriRujukan, madzhab);
      const prompt = susunPrompt({ permintaan: { ...permintaanKartu, lanjutan: 'beri_contoh' }, sumber: sumberContoh, riwayat, hasilEngine: { baris: hitung.barisUntukAi } });
      prompt.pesan[prompt.pesan.length - 1]!.content += `\n${PETUNJUK_CONTOH}`;
      const kedua = await tanyaDanPeriksa(gerbang, 'amin_contoh', prompt, {
        jumlahDalil: sumberContoh.dalil.length, paramAda,
        pecahanSah: himpunanPecahan(teksKartuUntukPecahan(kartu), ...teksSumber(sumberContoh), ...hitung.teksPecahan),
      }, pemakaian);
      // Panggilan ke-2 gagal: pakai jawaban pertama tanpa contoh (biaya tetap menghitung kedua panggilan) [spec 7.3].
      if (kedua.hasil.jenis === 'jawaban') {
        akhir = { jawaban: { ...kedua.hasil.jawaban, perluAhli: pertama.hasil.jawaban.perluAhli ?? kedua.hasil.jawaban.perluAhli }, sumber: sumberContoh };
        contoh = hitung.tabel;
      }
    }
  }

  // Koin: biaya = yang benar-benar terpotong; jawaban terakhir boleh menghabiskan sisa [spec 9].
  const { dibayar, saldo } = await gerbang.pakaiKoin(hitungBiaya(pemakaian), pertama.pemakaianId);
  const { jawaban: j, sumber: s } = akhir;
  const balasan = {
    jenis: 'jawaban' as const, jawaban: j.jawaban, cakupan: j.cakupan,
    dalil: j.rujukan.map(i => s.dalil[i]!),                       // kodeDalil tidak pernah dikirim ke klien
    tujuan: j.tujuan, lanjutan: j.lanjutan, contoh,
    perluAhli: tambahKotakAhli(j.perluAhli, { engineTakPasti, titikBlocked: adalahTitikBlocked(permintaan.pertanyaan) }),
  };
  const ids = await simpanPercakapan(gerbang, permintaan, idPercakapan, balasan, dibayar);
  return { status: 200, badan: { ok: true, ...ids, ...balasan, biaya: dibayar, saldo } };
}

// ─── Langkah-langkah ─────────────────────────────────────────────────────────

async function saringPertanyaan(permintaan: PermintaanAmin, gerbang: Gerbang) {
  const awal = saringCepat(permintaan);
  if (!awal.lolos) return awal;
  const [kuis, judulHitung] = await Promise.all([gerbang.kemiripanKuis(permintaan.pertanyaan), gerbang.judulSoalHitung()]);
  return saringCepat(permintaan, Math.max(kuis, kemiripanTerbesar(permintaan.pertanyaan, judulHitung)));
}

// luar_cakupan dan soal_latihan: kalimat tetap dari diksi di klien, 0 koin, tanpa AI. Tetap disimpan agar riwayat utuh.
async function kalimatTetap(permintaan: PermintaanAmin, gerbang: Gerbang, jenis: 'luar_cakupan' | 'soal_latihan', saldo: number, idPercakapan?: string): Promise<HasilJawab> {
  await simpanPercakapan(gerbang, permintaan, idPercakapan, { jenis }, 0);
  return { status: 200, badan: { ok: true, jenis, biaya: 0, saldo } };
}

async function kumpulkanKandidat(permintaan: PermintaanAmin, kartu: KartuKonteks, madzhab: Madzhab, gerbang: Gerbang): Promise<PotonganKb[]> {
  const refsKartu = 'kasus' in kartu ? kartu.kasus.refs : [];
  const kueri = perluasPertanyaan(`${permintaan.pertanyaan} ${permintaan.kutipan ?? ''}`.trim());
  const [dariRefs, dariCari] = await Promise.all([
    refsKartu.length ? gerbang.potonganMenurutRefs(refsKartu, madzhab) : Promise.resolve([]),
    gerbang.cariKb(kueri, KB_CARI_BATAS, madzhab),
  ]);
  return [...dariRefs, ...dariCari];
}

const teksSumber = (sumber: Sumber): string[] => [...sumber.potongan.map(p => p.isi), ...sumber.dalil.map(d => d.klaim)];

type HasilTanya = { jenis: 'gagal' } | { jenis: 'luar_cakupan' } | { jenis: 'jawaban'; jawaban: JawabanAmin };

// Satu jawaban = satu panggilan + (bila ditolak pemeriksa) satu ulangan dengan keluaran mentah dan pengingat [spec 2 langkah 8].
async function tanyaDanPeriksa(
  gerbang: Gerbang, fitur: PemakaianAi['fitur'], prompt: ReturnType<typeof susunPrompt>,
  konteks: Parameters<typeof periksaJawaban>[1], pemakaian: { masuk: number | null; keluar: number | null }[],
): Promise<{ hasil: HasilTanya; pemakaianId: number | null }> {
  let pesan = prompt.pesan;
  let hasil: HasilTanya = { jenis: 'gagal' };
  let tokenMasuk: number | null = null;
  let tokenKeluar: number | null = null;
  for (let percobaan = 0; percobaan < 2; percobaan++) {
    const ai = await gerbang.tanyaAi(pesan, prompt.suhu);
    if (!ai.ok) break;
    pemakaian.push({ masuk: ai.masuk, keluar: ai.keluar });
    tokenMasuk = (tokenMasuk ?? 0) + (ai.masuk ?? 0);
    tokenKeluar = (tokenKeluar ?? 0) + (ai.keluar ?? 0);
    const periksa = periksaJawaban(ai.teks, konteks);
    if (periksa.ok) { hasil = periksa; break; }
    pesan = [...pesan, { role: 'assistant', content: ai.teks }, susunPengingat(periksa.alasan)];
  }
  const pemakaianId = await gerbang.catatPemakaian({ fitur, berhasil: hasil.jenis !== 'gagal', masuk: tokenMasuk, keluar: tokenKeluar });
  return { hasil, pemakaianId };
}

function paramTujuanAda(id: IdTujuan, param: string, dinamis: ParamDinamis, mesin: Mesin): boolean {
  switch (id) {
    case 'materi': return dinamis.materi.has(param);
    case 'faq': return dinamis.faq.has(param);
    case 'tanya-jawab': return dinamis.tanyaJawab.has(param);
    case 'glosarium': return mesin.idGlosarium.has(param);
    case 'rujukan': return mesin.kodeRujukan.has(param);
    default: return false;
  }
}

// Hanya jawaban AMIN bentuk 'jawaban' yang dikirim ulang ke AI; kalimat tetap (luar cakupan, soal) tak punya isi untuk dikutip.
function bacaRiwayat(baris: readonly BarisPesan[]): PesanRiwayat[] {
  return baris.slice(-RIWAYAT_PESAN_MAKS).flatMap((b): PesanRiwayat[] => {
    if (b.peran === 'pengguna') return typeof b.isi.pertanyaan === 'string' ? [{ peran: 'pengguna', teks: b.isi.pertanyaan }] : [];
    if (b.isi.jenis !== 'jawaban' || typeof b.isi.jawaban !== 'string') return [];
    const jawaban: JawabanAmin = {
      cakupan: b.isi.cakupan as JawabanAmin['cakupan'], jawaban: b.isi.jawaban, rujukan: [], tujuan: (b.isi.tujuan as Tujuan | null) ?? null,
      lanjutan: (b.isi.lanjutan as Lanjutan[] | undefined) ?? [], contohKasus: null, perluAhli: (b.isi.perluAhli as PerluAhli | null) ?? null,
    };
    return [{ peran: 'amin', jawaban }];
  });
}

// Kegagalan menyimpan tak boleh membatalkan jawaban yang sudah dibayar: id kosong, klien tetap menampilkan jawaban.
async function simpanPercakapan(gerbang: Gerbang, permintaan: PermintaanAmin, idPercakapan: string | undefined, balasan: Record<string, unknown>, biaya: number) {
  try {
    return await gerbang.simpan({
      ...(idPercakapan ? { idPercakapan } : {}), halaman: permintaan.kartu.halaman, judul: permintaan.kartu.judul,
      pengguna: { pertanyaan: permintaan.pertanyaan, ...(permintaan.kutipan ? { kutipan: permintaan.kutipan } : {}) }, amin: balasan, biaya,
    });
  } catch (galat) {
    console.error('amin: gagal menyimpan percakapan', galat instanceof Error ? galat.message : 'galat');
    return { idPercakapan: idPercakapan ?? '', idPesan: '' };
  }
}
