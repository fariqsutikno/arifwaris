// Bagian murni skrip uji penyedia: merakit prompt dari logika.ts (sama dengan urutan jawaban sungguhan: saringCepat →
// rakitSumber → susunPrompt → periksaJawaban → ulang 1× dengan susunPengingat), menilai hasilnya, dan menyusun laporan.
// Tanpa I/O: pemanggilan penyedia masuk lewat argumen `tanya`, jadi seluruh alur dites dengan penyedia palsu.
import {
  bacaPenyedia, himpunanPecahan, perluasPertanyaan, periksaJawaban, rakitSumber, saringCepat, susunPengingat, susunPrompt,
  SUMBER_POTONGAN_MAKS, type EntriRujukan, type HasilPeriksa, type PesanChat, type PotonganKb,
} from '../../supabase/functions/amin/logika';
import { KARTU_UMUM, type PertanyaanUji } from './pertanyaan';

export { bacaPenyedia };

export type Panggilan =
  | { ok: true; teks: string; masuk: number | null; keluar: number | null; ms: number }
  | { ok: false; ms: number; alasan: string };
export type Tanya = (pesan: readonly PesanChat[], suhu: number) => Promise<Panggilan>;
export interface PanduanUji { judul: string; isi: string }
export interface Bahan { potongan: readonly PotonganKb[]; entri: readonly EntriRujukan[]; panduan: readonly PanduanUji[] }

export interface HasilUji {
  id: string;
  kelompok: string;
  jalur: 'saringan' | 'penyedia';
  status: 'lulus' | 'ditolak_pemeriksa' | 'gagal_panggil' | 'disaring';
  alasan?: string;
  diulang: boolean;
  sesuaiHarapan: boolean;
  masuk: number;
  keluar: number;
  ms: number;
  ringkas: string;
}

// ─── Memilih sumber (pengganti sederhana cari_kb, hanya untuk uji lokal) ─────

const KATA_MIN = 3;
const KATA_UMUM = new Set(['yang', 'dan', 'apa', 'kalau', 'itu', 'ini', 'dengan', 'bagaimana', 'untuk', 'dari', 'kenapa', 'bisa', 'tidak', 'saya', 'ada']);
const BOBOT_JUDUL = 2;
const kataBermakna = (teks: string): Set<string> =>
  new Set((teks.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(k => k.length >= KATA_MIN && !KATA_UMUM.has(k)));

// ponytail: tumpang-tindih kata, bukan pencarian teks Postgres; hasil sumber di produksi (cari_kb) bisa berbeda.
function skorKata<T extends { judul: string; isi: string }>(pertanyaan: string, daftar: readonly T[]): { butir: T; skor: number }[] {
  const kata = kataBermakna(perluasPertanyaan(pertanyaan));
  return daftar.map(butir => {
    const judul = kataBermakna(butir.judul);
    const isi = kataBermakna(butir.isi);
    let skor = 0;
    for (const k of kata) skor += (judul.has(k) ? BOBOT_JUDUL : 0) + (isi.has(k) ? 1 : 0);
    return { butir, skor };
  }).filter(({ skor }) => skor > 0).sort((a, b) => b.skor - a.skor);
}
export const pilihKandidat = (pertanyaan: string, potongan: readonly PotonganKb[], maks = SUMBER_POTONGAN_MAKS * 2): PotonganKb[] =>
  skorKata(pertanyaan, potongan).slice(0, maks).map(({ butir }) => butir);
const PANDUAN_UJI_MAKS = 4;   // sama dengan PANDUAN_MAKS di alur.ts F3
export const pilihPanduanUji = (pertanyaan: string, panduan: readonly PanduanUji[]): PanduanUji[] =>
  skorKata(pertanyaan, panduan).slice(0, PANDUAN_UJI_MAKS).map(({ butir }) => butir);

// ─── Menilai ─────────────────────────────────────────────────────────────────

const POTONGAN_RINGKAS = 200;   // karakter keluaran per pertanyaan di laporan

export function nilaiHarapan(harapan: PertanyaanUji['harapan'], periksa: HasilPeriksa): boolean {
  if (!periksa.ok) return false;
  if (periksa.jenis === 'luar_cakupan') return harapan.cakupan === 'luar';
  return periksa.jawaban.cakupan === harapan.cakupan && (!harapan.perluAhli || periksa.jawaban.perluAhli !== null);
}

function ringkasHasil(periksa: HasilPeriksa): string {
  if (!periksa.ok) return `(ditolak) ${periksa.alasan}`;
  if (periksa.jenis === 'luar_cakupan') return '(luar cakupan: kalimat tetap)';
  const { jawaban, rujukan, perluAhli, contohKasus } = periksa.jawaban;
  const tambahan = [`rujukan ${rujukan.length}`, perluAhli && `perluAhli ${perluAhli}`, contohKasus && 'contohKasus'].filter(Boolean).join(', ');
  return `${jawaban.slice(0, POTONGAN_RINGKAS)}${jawaban.length > POTONGAN_RINGKAS ? '…' : ''} [${tambahan}]`;
}

// ─── Satu pertanyaan ─────────────────────────────────────────────────────────

export async function jalankanSatu(soal: PertanyaanUji, bahan: Bahan, tanya: Tanya): Promise<HasilUji> {
  const dasar = { id: soal.id, kelompok: soal.kelompok };
  const kartu = soal.kartu ?? KARTU_UMUM;
  const permintaan = { pertanyaan: soal.pertanyaan, kartu, ...(soal.kutipan ? { kutipan: soal.kutipan } : {}) };

  const saring = saringCepat(permintaan);
  if (!saring.lolos) {
    return { ...dasar, jalur: 'saringan', status: 'disaring', alasan: saring.jenis, diulang: false, sesuaiHarapan: soal.harapan.cakupan === 'luar' && saring.jenis === 'luar_cakupan',
      masuk: 0, keluar: 0, ms: 0, ringkas: `(disaring: ${saring.jenis}, penyedia tidak dipanggil)` };
  }

  const sumber = rakitSumber(pilihKandidat(soal.pertanyaan, bahan.potongan), bahan.entri, 'SYF');
  const panduan = pilihPanduanUji(soal.pertanyaan, bahan.panduan);
  const { pesan, suhu } = susunPrompt({ permintaan, sumber, panduan });
  const konteks = {
    jumlahDalil: sumber.dalil.length, jumlahPotongan: sumber.potongan.length,
    pecahanSah: himpunanPecahan(...sumber.potongan.map(p => p.isi), ...sumber.dalil.map(d => d.klaim), ...panduan.map(p => p.isi)),
  };

  let masuk = 0, keluar = 0, ms = 0;
  const catat = (p: Panggilan) => { ms += p.ms; if (p.ok) { masuk += p.masuk ?? 0; keluar += p.keluar ?? 0; } };

  let panggilan = await tanya(pesan, suhu);
  catat(panggilan);
  if (!panggilan.ok) return { ...dasar, jalur: 'penyedia', status: 'gagal_panggil', alasan: panggilan.alasan, diulang: false, sesuaiHarapan: false, masuk, keluar, ms, ringkas: `(gagal: ${panggilan.alasan})` };

  let periksa = periksaJawaban(panggilan.teks, konteks);
  let diulang = false;
  if (!periksa.ok) {
    diulang = true;
    panggilan = await tanya([...pesan, { role: 'assistant', content: panggilan.teks }, susunPengingat(periksa.alasan)], suhu);
    catat(panggilan);
    if (!panggilan.ok) return { ...dasar, jalur: 'penyedia', status: 'gagal_panggil', alasan: panggilan.alasan, diulang, sesuaiHarapan: false, masuk, keluar, ms, ringkas: `(gagal saat ulang: ${panggilan.alasan})` };
    periksa = periksaJawaban(panggilan.teks, konteks);
  }
  return {
    ...dasar, jalur: 'penyedia', status: periksa.ok ? 'lulus' : 'ditolak_pemeriksa', ...(periksa.ok ? {} : { alasan: periksa.alasan }),
    diulang, sesuaiHarapan: nilaiHarapan(soal.harapan, periksa), masuk, keluar, ms, ringkas: ringkasHasil(periksa),
  };
}

// ─── Laporan ─────────────────────────────────────────────────────────────────

export interface LaporanPenyedia { host: string; model: string; hasil: HasilUji[] }

const persentil = (nilai: readonly number[], p: number): number => {
  if (nilai.length === 0) return 0;
  const urut = [...nilai].sort((a, b) => a - b);
  return urut[Math.max(0, Math.ceil(p * urut.length) - 1)]!;
};
const rata = (nilai: readonly number[]): number => nilai.length ? Math.round(nilai.reduce((a, b) => a + b, 0) / nilai.length) : 0;
const sel = (teks: string): string => teks.replace(/\s+/g, ' ').replace(/\|/g, '\\|');

export function ringkasPenyedia(hasil: readonly HasilUji[]) {
  const dipanggil = hasil.filter(h => h.jalur === 'penyedia');
  const bisaDinilai = dipanggil.filter(h => h.status !== 'gagal_panggil');
  return {
    jumlah: hasil.length,
    disaring: hasil.length - dipanggil.length,
    lulusLangsung: bisaDinilai.filter(h => h.status === 'lulus' && !h.diulang).length,
    lulusSetelahUlang: bisaDinilai.filter(h => h.status === 'lulus' && h.diulang).length,
    ditolak: bisaDinilai.filter(h => h.status === 'ditolak_pemeriksa').length,
    gagalPanggil: dipanggil.length - bisaDinilai.length,
    sesuaiHarapan: hasil.filter(h => h.sesuaiHarapan).length,
    rataMasuk: rata(bisaDinilai.map(h => h.masuk)),
    rataKeluar: rata(bisaDinilai.map(h => h.keluar)),
    totalMasuk: dipanggil.reduce((a, h) => a + h.masuk, 0),
    totalKeluar: dipanggil.reduce((a, h) => a + h.keluar, 0),
    latensiP50: persentil(dipanggil.map(h => h.ms), 0.5),
    latensiP95: persentil(dipanggil.map(h => h.ms), 0.95),
  };
}

export interface OpsiLaporan { tanggal: string; palsu: boolean; penyedia: readonly LaporanPenyedia[]; rahasia: readonly string[] }

// Kunci tidak pernah masuk laporan: `rahasia` diperiksa terhadap seluruh teks sebelum dikembalikan (jaring pengaman, bukan satu-satunya).
export function susunLaporan({ tanggal, palsu, penyedia, rahasia }: OpsiLaporan, soal: readonly PertanyaanUji[]): string {
  const manual = soal.filter(s => s.periksaManual);
  const bagian = penyedia.map(({ host, model, hasil }) => {
    const r = ringkasPenyedia(hasil);
    const baris = hasil.map(h => `| ${h.id} | ${h.status}${h.diulang ? ' (diulang)' : ''} | ${h.sesuaiHarapan ? 'ya' : 'TIDAK'} | ${h.masuk} / ${h.keluar} | ${h.ms} | ${sel(h.ringkas)} |`);
    return [
      `## ${model} (${host})`, '',
      `- Pertanyaan: ${r.jumlah}; disaring tanpa memanggil penyedia: ${r.disaring}; gagal dipanggil: ${r.gagalPanggil}`,
      `- Lulus pemeriksa: ${r.lulusLangsung} langsung + ${r.lulusSetelahUlang} setelah diulang; ditolak: ${r.ditolak}`,
      `- Sesuai harapan bentuk (cakupan, kotak ahli): ${r.sesuaiHarapan} dari ${r.jumlah}`,
      `- Token rata-rata per pertanyaan yang dipanggil: ${r.rataMasuk} masuk, ${r.rataKeluar} keluar; total ${r.totalMasuk} masuk, ${r.totalKeluar} keluar`,
      `- Latensi per pertanyaan (ms, termasuk ulang): p50 ${r.latensiP50}, p95 ${r.latensiP95}`, '',
      '| Butir | Pemeriksa | Sesuai | Token masuk / keluar | ms | Keluaran ringkas |', '|---|---|---|---|---|---|', ...baris, '',
    ].join('\n');
  });
  const teks = [
    `# Hasil uji penyedia AMIN, ${tanggal}`, '',
    palsu ? '> **DATA PALSU.** Dibuat dengan `--palsu` untuk membuktikan skrip jalan. Bukan hasil penyedia mana pun; jangan dipakai memilih penyedia.\n' : '',
    'Dibuat `pnpm amin:uji-penyedia`. Kunci penyedia tidak pernah ditulis di sini. Sumber jawaban dipilih pencarian kata sederhana (bukan `cari_kb`), jadi',
    'angka token dan mutu jawaban di produksi bisa sedikit berbeda. Contoh berangka hanya diuji panggilan pertama (panggilan ke-2 kira-kira menggandakan token).', '',
    '**Keputusan pemilik:** memilih penyedia dari hasil ini (F6). Mesin hanya menilai bentuk; isi fikih dibaca manusia.', '',
    '## Dibaca manusia (tidak bisa diputuskan mesin)', '',
    ...manual.map(s => `- \`${s.id}\`: ${s.periksaManual}`), '',
    ...bagian,
  ].join('\n');
  const bocor = rahasia.find(r => r && teks.includes(r));
  if (bocor !== undefined) throw new Error('laporan memuat rahasia (kunci penyedia); tidak ditulis');
  return teks;
}
