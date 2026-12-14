// Alur satu pertanyaan AMIN (spec-amin bagian 2), tanpa I/O langsung: semua yang menyentuh dunia luar (database, penyedia AI,
// jam) masuk lewat `Gerbang` yang dirakit index.ts; hitungan engine lewat `Mesin`. Jadi seluruh alur dites tanpa jaringan.
// Urutan: baca permintaan → isi jatah → penyaring cepat → persetujuan konteks → cek saldo → sumber → panggilan AI (+ulang 1×)
// → contoh berangka (engine, panggilan ke-2) → kotak ahli → potong koin → simpan percakapan.
// Aturan koin: luar_cakupan, soal_latihan, dan GAGAL_AI = 0 koin (hitungBiaya tidak dipanggil); selain itu biaya = jumlah
// yang benar-benar terpotong (pakai_koin), bukan taksiran.
import {
  adalahTitikBlocked, bacaKataKunci, CADANGAN_KATA_KUNCI_AKTIF, bacaPanduan, bacaPermintaan, BATAS_GRATIS_BER_AI_HARIAN, BATAS_PERMINTAAN_HARIAN, UANG_MUKA_KOIN, contohDiminta, FITUR_KATA_KUNCI, gabungHasilCadangan, hitungBiaya, himpunanPecahan, JATAH_HARIAN, kemiripanTerbesar,
  pangkasKartu, pencarianLemah, periksaContoh, periksaJawaban, perluasPertanyaan, PETUNJUK_CONTOH, pilihPanduan, rakitSumber, RIWAYAT_PESAN_MAKS,
  saringCepat, SUHU_KATA_KUNCI, SUMBER_POTONGAN_MAKS, susunPengingat, susunPesanKataKunci, susunPrompt, tambahKotakAhli, teksKartuUntukPecahan, awalHariBerikutWib,
  type Dalil, type IdTujuan, type JawabanAmin, type KartuKonteks, type Lanjutan, type Madzhab, type PerluAhli, type PermintaanAmin,
  type PesanChat, type PesanRiwayat, type PotonganKb, type Sumber, type Tujuan,
} from './logika.ts';
import type { Mesin, TabelContoh } from './mesin.ts';
import type { HasilAi } from './penyedia.ts';

// ─── Kontrak ─────────────────────────────────────────────────────────────────

export type BalasanAmin =
  | { ok: true; idPercakapan: string; idPesan: string; jenis: 'jawaban'; jawaban: string; cakupan: 'waris' | 'aplikasi' | 'belajar';
      dalil: Dalil[]; tujuan: Tujuan | null; lanjutan: Lanjutan[]; contoh: TabelContoh | null; perluAhli: PerluAhli | null; biaya: number; saldo: number }
  | { ok: true; idPercakapan: string; idPesan: string; jenis: 'luar_cakupan' | 'soal_latihan'; biaya: 0; saldo: number }
  | { ok: false; galat: GalatAmin; terisiPada?: string; saldo?: number };
/** Isi `pesan_amin.isi` peran 'amin' yang disimpan (tanpa id dan saldo; id dari kolom). Dijaga scripts/amin-kontrak terhadap tipe klien. */
export type IsiPesanAmin =
  | { jenis: 'jawaban'; jawaban: string; cakupan: 'waris' | 'aplikasi' | 'belajar'; dalil: Dalil[]; tujuan: Tujuan | null; lanjutan: Lanjutan[];
      contoh: TabelContoh | null; perluAhli: PerluAhli | null; biaya: number }
  | { jenis: 'luar_cakupan' | 'soal_latihan'; biaya: 0 };
/** AMIN_MATI = saklar `pengaturan_fitur.amin` mati (atau tak terbaca). PERLU_PERSETUJUAN = `ai_konteks` belum disetujui (atau tak terbaca). */
export type GalatAmin = 'BELUM_MASUK' | 'KOIN_HABIS' | 'TIDAK_SAH' | 'GAGAL_AI' | 'AMIN_MATI' | 'PERLU_PERSETUJUAN';
export interface HasilJawab { status: number; badan: BalasanAmin }

export interface PanduanFitur { judul: string; isi: string; tujuan?: Tujuan }
export interface BarisPesan { peran: 'pengguna' | 'amin'; isi: Record<string, unknown> }
export interface ParamDinamis { materi: ReadonlySet<string>; faq: ReadonlySet<string>; tanyaJawab: ReadonlySet<string> }
export interface PemakaianAi { fitur: 'amin' | 'amin_contoh' | typeof FITUR_KATA_KUNCI; berhasil: boolean; masuk: number | null; keluar: number | null; gratis: boolean }

// Batas ke dunia luar (diisi index.ts dengan Supabase + penyedia; diisi uji dengan data palsu).
export interface Gerbang {
  sekarang(): Date;
  /** Saklar `pengaturan_fitur.amin`. Melempar atau false = AMIN mati. */
  aminHidup(): Promise<boolean>;
  izinKonteks(): Promise<boolean>;
  /** Label sebutan ahli waris yang sah di kartu (konten teks_edukasi ahli_waris.*); selain itu kartu ditolak (bukan nama orang). */
  labelPeran(): Promise<ReadonlySet<string>>;
  isiJatah(jatah: number): Promise<number>;
  pakaiKoin(jumlah: number, pemakaianId: number | null): Promise<{ dibayar: number; saldo: number }>;
  kembalikanKoin(jumlah: number): Promise<number>;
  /** Permintaan hari ini (WIB) = baris pemakaian_ai fitur 'amin' (satu per permintaan; baris 'amin_contoh' tak dihitung), termasuk yang gagal dan
   * kalimat tetap; `gratisBerAi` = yang memanggil AI tetapi berakhir 0 koin. */
  permintaanHariIni(): Promise<{ semua: number; gratisBerAi: number }>;
  catatPemakaian(pemakaian: PemakaianAi): Promise<number | null>;
  kemiripanKuis(teks: string): Promise<number>;
  judulSoalHitung(): Promise<string[]>;
  potonganMenurutRefs(refs: readonly string[], madzhab: Madzhab): Promise<PotonganKb[]>;
  /** `skorTertinggi` = skor BM25 teratas (0 bila tak ada hasil); dipakai menilai apakah pencarian lemah (tingkat C). */
  cariKb(kueri: string, batas: number, madzhab: Madzhab): Promise<{ potongan: PotonganKb[]; skorTertinggi: number }>;
  /** Isi mentah entri panduan_fitur terbit; dibaca lewat bacaPanduan. */
  panduanFitur(): Promise<Record<string, unknown>[]>;
  paramDinamis(): Promise<ParamDinamis>;
  riwayat(idPercakapan: string, batas: number): Promise<BarisPesan[] | null>;   // null = bukan percakapan milik pengguna ini
  simpan(masukan: {
    idPercakapan?: string; halaman: string; judul: string;
    pengguna: { pertanyaan: string; kutipan?: string }; amin: IsiPesanAmin; biaya: number;
  }): Promise<{ idPercakapan: string; idPesan: string }>;
  tanyaAi(pesan: readonly PesanChat[], suhu: number): Promise<HasilAi>;
}

const PANDUAN_MAKS = 4;
const KB_CARI_BATAS = SUMBER_POTONGAN_MAKS;

const tolak = (status: number, galat: GalatAmin, ekstra: { terisiPada?: string; saldo?: number } = {}): HasilJawab =>
  ({ status, badan: { ok: false, galat, ...ekstra } });

// ─── Alur utama ──────────────────────────────────────────────────────────────

export interface OpsiJawab { cadanganKataKunci?: boolean }

export async function jawab(json: unknown, gerbang: Gerbang, mesin: Mesin, { cadanganKataKunci = CADANGAN_KATA_KUNCI_AKTIF }: OpsiJawab = {}): Promise<HasilJawab> {
  // Paling awal: saklar mati (atau gagal dibaca) menolak sebelum menyentuh koin, penyedia, atau pencatatan pemakaian.
  if (!(await gerbang.aminHidup().catch(() => false))) return tolak(503, 'AMIN_MATI');
  const baca = bacaPermintaan(json);
  if (!baca.ok) return tolak(400, 'TIDAK_SAH');
  // SEC-018: pertanyaan dan kutipan bebas ikut ke penyedia AI luar negeri, jadi tanpa persetujuan tak ada yang diteruskan.
  // Dibaca server dari tabel persetujuan (bukan klaim klien); gagal baca = tolak.
  if (!(await gerbang.izinKonteks().catch(() => false))) return tolak(403, 'PERLU_PERSETUJUAN');
  const [param, labelSah] = await Promise.all([gerbang.paramDinamis(), gerbang.labelPeran()]);
  const { permintaan: diminta } = baca;
  // Slug materi tak dikenal atau label peran di luar himpunan sah (klien lama setelah teks diubah admin; atau nama orang): kartu
  // diturunkan jadi umum (isinya tak pernah sampai ke AI), pertanyaannya tetap dijawab.
  const kartuAsing = (diminta.kartu.halaman === 'materi' && !param.materi.has(diminta.kartu.slug))
    || ('kasus' in diminta.kartu && diminta.kartu.kasus.ahliWaris.some(a => !labelSah.has(a.peran)));
  const permintaan = kartuAsing ? { ...diminta, kartu: pangkasKartu(diminta.kartu) } : diminta;

  // Kepemilikan percakapan diperiksa lebih dulu: semua jalur (juga kalimat tetap) menyimpan ke percakapan yang sama.
  const riwayatMentah = permintaan.idPercakapan ? await gerbang.riwayat(permintaan.idPercakapan, RIWAYAT_PESAN_MAKS) : [];
  const idPercakapan = riwayatMentah === null ? undefined : permintaan.idPercakapan;   // id asing/terhapus → percakapan baru
  const saldoAwal = await gerbang.isiJatah(JATAH_HARIAN);
  const terisiPada = awalHariBerikutWib(gerbang.sekarang());
  const hariIni = await gerbang.permintaanHariIni();
  if (hariIni.semua >= BATAS_PERMINTAAN_HARIAN) return tolak(429, 'KOIN_HABIS', { terisiPada, saldo: saldoAwal });

  const saring = await saringPertanyaan(permintaan, gerbang);
  if (!saring.lolos) {
    await gerbang.catatPemakaian({ fitur: 'amin', berhasil: true, masuk: null, keluar: null, gratis: false });   // ikut hitungan batas harian
    return kalimatTetap(permintaan, gerbang, saring.jenis, saldoAwal, idPercakapan);
  }

  // Hasil 0 koin yang tetap memakai AI (di luar cakupan, GAGAL_AI) dibatasi lebih ketat: loop yang tak pernah membayar tak boleh tak terbatas.
  if (hariIni.gratisBerAi >= BATAS_GRATIS_BER_AI_HARIAN) return tolak(429, 'KOIN_HABIS', { terisiPada, saldo: saldoAwal });

  // Uang muka 1 koin SEBELUM AI dipanggil: pakai_koin mengunci baris saldo, jadi permintaan serentak tak bisa melewati saldo.
  const muka = await gerbang.pakaiKoin(UANG_MUKA_KOIN, null);
  if (muka.dibayar < UANG_MUKA_KOIN) return tolak(402, 'KOIN_HABIS', { terisiPada, saldo: muka.saldo });
  const bebasBiaya = () => gerbang.kembalikanKoin(muka.dibayar);
  try {
    return await jawabDenganAi({ permintaan, idPercakapan, riwayatMentah: riwayatMentah ?? [], param, gerbang, mesin, sisaSaldo: muka.saldo, bebasBiaya, cadanganKataKunci });
  } catch (galat) {
    await bebasBiaya().catch(() => undefined);
    throw galat;
  }
}

interface Konteks {
  permintaan: PermintaanAmin; idPercakapan: string | undefined; riwayatMentah: readonly BarisPesan[]; param: ParamDinamis;
  gerbang: Gerbang; mesin: Mesin; sisaSaldo: number; bebasBiaya: () => Promise<number>; cadanganKataKunci: boolean;
}

async function jawabDenganAi({ permintaan, idPercakapan, riwayatMentah, param, gerbang, mesin, sisaSaldo, bebasBiaya, cadanganKataKunci }: Konteks): Promise<HasilJawab> {
  const kartu = permintaan.kartu;
  const madzhab: Madzhab = 'kasus' in kartu ? kartu.kasus.madzhab : 'SYF';
  const panduan = pilihPanduan((await gerbang.panduanFitur()).flatMap(isi => bacaPanduan(isi) ?? []), permintaan.pertanyaan, PANDUAN_MAKS);
  // Ada panduan yang cocok = pertanyaan cara pakai aplikasi: pencarian KB lemah itu wajar, cadangan kata kunci (berbayar token) dilewati.
  const kandidat = await kumpulkanKandidat(permintaan, kartu, madzhab, gerbang, cadanganKataKunci && panduan.length === 0);
  const sumber = rakitSumber(kandidat, mesin.entriRujukan, madzhab);
  const riwayat = bacaRiwayat(riwayatMentah);
  const paramAda = (id: IdTujuan, nilai: string) => paramTujuanAda(id, nilai, param, mesin);

  const permintaanKartu: PermintaanAmin = { ...permintaan, kartu };
  const pemakaian: { masuk: number | null; keluar: number | null }[] = [];
  const pertama = await tanyaDanPeriksa(gerbang, 'amin', susunPrompt({ permintaan: permintaanKartu, sumber, panduan, riwayat }), {
    jumlahDalil: sumber.dalil.length, jumlahPotongan: sumber.potongan.length, paramAda,
    pecahanSah: himpunanPecahan(teksKartuUntukPecahan(kartu), ...teksSumber(sumber), ...panduan.map(p => p.isi)),
  }, pemakaian);
  if (pertama.hasil.jenis === 'gagal') return tolak(502, 'GAGAL_AI', { saldo: await bebasBiaya() });
  if (pertama.hasil.jenis === 'luar_cakupan') return kalimatTetap(permintaan, gerbang, 'luar_cakupan', await bebasBiaya(), idPercakapan);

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
      const pemakaianContoh: { masuk: number | null; keluar: number | null }[] = [];
      const kedua = await tanyaDanPeriksa(gerbang, 'amin_contoh', prompt, {
        jumlahDalil: sumberContoh.dalil.length, jumlahPotongan: sumberContoh.potongan.length, paramAda,
        pecahanSah: himpunanPecahan(teksKartuUntukPecahan(kartu), ...teksSumber(sumberContoh), ...hitung.teksPecahan),
      }, pemakaianContoh);
      // Keputusan pemilik 2026-12-02: contoh yang gagal/ditolak TIDAK ditagih (pengguna tak menerimanya); jawaban pertama dipakai tanpa contoh
      // dan biaya hanya panggilan pertama. Pemakaian contoh tetap tercatat di pemakaian_ai (berhasil=false) untuk pemantauan biaya sendiri.
      if (kedua.hasil.jenis === 'jawaban') {
        pemakaian.push(...pemakaianContoh);
        akhir = { jawaban: { ...kedua.hasil.jawaban, perluAhli: pertama.hasil.jawaban.perluAhli ?? kedua.hasil.jawaban.perluAhli }, sumber: sumberContoh };
        contoh = hitung.tabel;
      }
    }
  }

  // Koin: 1 sudah diambil di muka; sisanya (biaya − 1) dipotong sekarang, tak pernah minus [spec 9].
  const biaya = hitungBiaya(pemakaian);
  let dibayar = UANG_MUKA_KOIN;
  let saldo = sisaSaldo;
  if (biaya > UANG_MUKA_KOIN) {
    const tambahan = await gerbang.pakaiKoin(biaya - UANG_MUKA_KOIN, pertama.pemakaianId);
    dibayar += tambahan.dibayar;
    saldo = tambahan.saldo;
  }
  const { jawaban: j, sumber: s } = akhir;
  const balasan = {
    jenis: 'jawaban' as const, jawaban: j.jawaban, cakupan: j.cakupan,
    dalil: j.rujukan.map(i => s.dalil[i]!),                       // kodeDalil tidak pernah dikirim ke klien
    tujuan: j.tujuan, lanjutan: j.lanjutan, contoh,
    perluAhli: tambahKotakAhli(j.perluAhli, { engineTakPasti, titikBlocked: adalahTitikBlocked(permintaan.pertanyaan) }),
  };
  const ids = await simpanPercakapan(gerbang, permintaan, idPercakapan, { ...balasan, biaya: dibayar }, dibayar);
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
  const ids = await simpanPercakapan(gerbang, permintaan, idPercakapan, { jenis, biaya: 0 }, 0);
  return { status: 200, badan: { ok: true, ...ids, jenis, biaya: 0, saldo } };
}

async function kumpulkanKandidat(permintaan: PermintaanAmin, kartu: KartuKonteks, madzhab: Madzhab, gerbang: Gerbang, bolehCadangan: boolean): Promise<PotonganKb[]> {
  const refsKartu = 'kasus' in kartu ? kartu.kasus.refs : [];
  const kueri = perluasPertanyaan(`${permintaan.pertanyaan} ${permintaan.kutipan ?? ''}`.trim());
  const [dariRefs, cari] = await Promise.all([
    refsKartu.length ? gerbang.potonganMenurutRefs(refsKartu, madzhab) : Promise.resolve([]),
    gerbang.cariKb(kueri, KB_CARI_BATAS, madzhab),
  ]);
  const lemah = pencarianLemah({ jumlah: cari.potongan.length, skorTertinggi: cari.skorTertinggi });
  const dariCari = bolehCadangan && lemah && dariRefs.length === 0 ? await cariDenganKataKunci(permintaan.pertanyaan, cari.potongan, madzhab, gerbang) : cari.potongan;
  return [...dariRefs, ...dariCari];
}

// Cadangan tingkat C: satu panggilan murah mengubah pertanyaan jadi kata kunci, lalu cari ulang. Biayanya dicatat di pemakaian_ai
// (fitur amin_kata_kunci) dan TIDAK masuk hitungBiaya: pengguna tak ditagih koin, dan baris ini tak dihitung batas permintaan harian.
// Terikat pada satu permintaan 'amin' yang sudah dihitung (maks 1 panggilan per permintaan), jadi batas harian dan batas gratis-ber-AI
// otomatis membatasinya. Kegagalan apa pun = pakai hasil pencarian awal.
async function cariDenganKataKunci(pertanyaan: string, awal: PotonganKb[], madzhab: Madzhab, gerbang: Gerbang): Promise<PotonganKb[]> {
  const ai = await gerbang.tanyaAi(susunPesanKataKunci(pertanyaan), SUHU_KATA_KUNCI);
  const kata = ai.ok ? bacaKataKunci(ai.teks) : null;
  await gerbang.catatPemakaian({ fitur: FITUR_KATA_KUNCI, berhasil: kata !== null, masuk: ai.ok ? ai.masuk : null, keluar: ai.ok ? ai.keluar : null, gratis: false });
  if (!kata) return awal;
  const ulang = await gerbang.cariKb(perluasPertanyaan(kata.join(' ')), KB_CARI_BATAS, madzhab);
  return gabungHasilCadangan(ulang.potongan, awal, KB_CARI_BATAS);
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
  // Hanya panggilan pertama menentukan "gratis": panggilan ke-2 (contoh) selalu bagian dari jawaban yang dibayar.
  const gratis = fitur === 'amin' && hasil.jenis !== 'jawaban';
  const pemakaianId = await gerbang.catatPemakaian({ fitur, berhasil: hasil.jenis !== 'gagal', masuk: tokenMasuk, keluar: tokenKeluar, gratis });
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

// Hanya pasangan pengguna→amin yang dijawab dengan bentuk 'jawaban' yang diputar ulang ke AI. Pertanyaan yang ditolak penyaring (luar
// cakupan, soal latihan, serangan) tersimpan di percakapan tetapi tak boleh masuk lagi ke prompt; pesan yatim dibuang.
function bacaRiwayat(baris: readonly BarisPesan[]): PesanRiwayat[] {
  const hasil: PesanRiwayat[] = [];
  for (let i = 0; i + 1 < baris.length; i++) {
    const tanya = baris[i]!;
    const jawab = baris[i + 1]!;
    if (tanya.peran !== 'pengguna' || jawab.peran !== 'amin' || typeof tanya.isi.pertanyaan !== 'string') continue;
    if (jawab.isi.jenis !== 'jawaban' || typeof jawab.isi.jawaban !== 'string') continue;
    hasil.push({ peran: 'pengguna', teks: tanya.isi.pertanyaan }, { peran: 'amin', jawaban: {
      cakupan: jawab.isi.cakupan as JawabanAmin['cakupan'], jawaban: jawab.isi.jawaban, rujukan: [], tujuan: (jawab.isi.tujuan as Tujuan | null) ?? null,
      lanjutan: (jawab.isi.lanjutan as Lanjutan[] | undefined) ?? [], contohKasus: null, perluAhli: (jawab.isi.perluAhli as PerluAhli | null) ?? null } });
    i++;
  }
  return hasil.slice(-RIWAYAT_PESAN_MAKS);
}

// Kegagalan menyimpan tak boleh membatalkan jawaban yang sudah dibayar: id kosong, klien tetap menampilkan jawaban.
async function simpanPercakapan(gerbang: Gerbang, permintaan: PermintaanAmin, idPercakapan: string | undefined, balasan: IsiPesanAmin, biaya: number) {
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
