// Pendukung uji (bukan kode produksi): Gerbang palsu untuk alur.ts. Penyedia AI palsu memutar keluaran yang sudah ditulis di
// tiap butir uji, jadi tidak ada panggilan jaringan; KB, rujukan, dan engine yang dipakai asli. Mencatat semua yang terjadi.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pilihBerkasKb, potongKb } from '../../../scripts/amin-kb/potong';
import type { BarisPesan, Gerbang } from './alur.ts';
import { kemiripanTeks, type PesanChat } from './logika.ts';

const FOLDER_KB = join(import.meta.dirname, '../../../docs/kb');
export const POTONGAN_KB = pilihBerkasKb(readdirSync(FOLDER_KB)).flatMap(nama => potongKb(nama, readFileSync(join(FOLDER_KB, nama), 'utf8')));

const TOKEN_MASUK_PALSU = 1000;
const TOKEN_KELUAR_PALSU = 500;
const KATA_CARI_MIN = 4;
const SKOR_CARI_PALSU = 100;   // jauh di atas KB_SKOR_RENDAH: pencarian palsu tak memicu cadangan kecuali uji mengisi skorCari
const KATA_HENTI = new Set(['apakah', 'berapa', 'kalau', 'bagaimana', 'kenapa', 'mengapa', 'dapat', 'tidak', 'dimaksud', 'jelaskan', 'tolong']);

export interface OpsiPalsu {
  /** Saklar AMIN; bawaan hidup supaya uji lain tak perlu menyalakannya. */
  aminHidup?: boolean;
  saldo?: number;
  izinKonteks?: boolean;
  riwayat?: BarisPesan[];
  soalKuis?: string[];
  judulSoalHitung?: string[];
  panduan?: Record<string, unknown>[];
  labelPeran?: string[];
  /** Baris pemakaian_ai hari ini yang sudah ada sebelum permintaan ini. */
  pemakaianAwal?: number;
  gratisAwal?: number;
  /** Keluaran mentah penyedia, berurutan; bila habis, keluaran terakhir diulang. */
  keluaran: string[];
  /** true = penyedia palsu gagal total (semua kandidat mati). */
  penyediaMati?: boolean;
  /** Skor tertinggi yang dilaporkan cariKb palsu (bawaan tinggi = pencarian tak lemah); isi rendah untuk memicu cadangan kata kunci. */
  skorCari?: number;
}

export function buatGerbangPalsu(opsi: OpsiPalsu) {
  const catatan = {
    pesanDikirim: [] as PesanChat[][], kembali: [] as number[], pakaiKoin: [] as { jumlah: number; pemakaianId: number | null }[],
    pemakaian: [] as { fitur: string; berhasil: boolean; masuk: number | null; keluar: number | null; gratis: boolean }[], simpan: [] as Parameters<Gerbang['simpan']>[0][], saldo: opsi.saldo ?? 20,
  };
  let urutKeluaran = 0;
  const gerbang: Gerbang = {
    sekarang: () => new Date('2026-11-30T10:00:00Z'),
    aminHidup: async () => opsi.aminHidup ?? true,
    izinKonteks: async () => opsi.izinKonteks ?? true,
    labelPeran: async () => new Set(['Istri', 'Anak laki-laki', 'Ibu', 'Suami', 'Kerabat', ...(opsi.labelPeran ?? [])]),
    isiJatah: async () => catatan.saldo,
    pakaiKoin: async (jumlah, pemakaianId) => {
      catatan.pakaiKoin.push({ jumlah, pemakaianId });
      const dibayar = Math.min(jumlah, catatan.saldo);
      catatan.saldo -= dibayar;
      return { dibayar, saldo: catatan.saldo };
    },
    kembalikanKoin: async jumlah => { catatan.kembali.push(jumlah); catatan.saldo += jumlah; return catatan.saldo; },
    permintaanHariIni: async () => ({
      semua: (opsi.pemakaianAwal ?? 0) + catatan.pemakaian.filter(p => p.fitur === 'amin').length,
      gratisBerAi: (opsi.gratisAwal ?? 0) + catatan.pemakaian.filter(p => p.gratis).length,
    }),
    catatPemakaian: async p => { catatan.pemakaian.push(p); return catatan.pemakaian.length; },
    kemiripanKuis: async teks => Math.max(0, ...(opsi.soalKuis ?? []).map(s => kemiripanTeks(teks, s))),
    judulSoalHitung: async () => opsi.judulSoalHitung ?? [],
    potonganMenurutRefs: async (refs, madzhab) => POTONGAN_KB
      .filter(p => ['SYF', madzhab].includes(p.madzhab) && p.refs.some(r => refs.includes(r)))
      .sort((a, b) => b.refs.filter(r => refs.includes(r)).length - a.refs.filter(r => refs.includes(r)).length || a.id.localeCompare(b.id)).slice(0, 20),
    // TIRUAN kasar cari_kb (kata kunci ATAU, kata henti dibuang, filter madzhab); TIDAK sama dengan RPC asli. Perilaku pencarian yang
    // sebenarnya (OR + IDF) hanya dijamin pnpm db:tes:kb dan pgTAP 29_amin terhadap basis data sungguhan.
    cariKb: async (kueri, batas, madzhab) => {
      const kata = [...new Set(kueri.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])].filter(k => k.length >= KATA_CARI_MIN && !KATA_HENTI.has(k));
      const potongan = POTONGAN_KB.filter(p => ['SYF', madzhab].includes(p.madzhab))
        .map(p => ({ p, skor: kata.filter(k => `${p.judul} ${p.isi}`.toLowerCase().includes(k)).length }))
        .filter(({ skor }) => skor > 0).sort((a, b) => b.skor - a.skor || a.p.id.localeCompare(b.p.id)).slice(0, batas).map(({ p }) => p);
      return { potongan, skorTertinggi: potongan.length ? opsi.skorCari ?? SKOR_CARI_PALSU : 0 };
    },
    panduanFitur: async () => opsi.panduan ?? [],
    paramDinamis: async () => ({ materi: new Set(['hajb']), faq: new Set<string>(), tanyaJawab: new Set<string>() }),
    riwayat: async (_id, batas) => (opsi.riwayat ?? []).slice(-batas),
    simpan: async masukan => { catatan.simpan.push(masukan); return { idPercakapan: masukan.idPercakapan ?? 'percakapan-1', idPesan: `pesan-${catatan.simpan.length}` }; },
    tanyaAi: async pesan => {
      catatan.pesanDikirim.push([...pesan]);
      if (opsi.penyediaMati) return { ok: false };
      const teks = opsi.keluaran[Math.min(urutKeluaran++, opsi.keluaran.length - 1)]!;
      return { ok: true, teks, masuk: TOKEN_MASUK_PALSU, keluar: TOKEN_KELUAR_PALSU };
    },
  };
  return { gerbang, catatan };
}
