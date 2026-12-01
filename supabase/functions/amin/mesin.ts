// Adapter engine + konten untuk AMIN (spec-amin 7): menerima susunan keluarga dari AI, menjalankan engine, mengembalikan
// tabel hasil. Aturan fikih tetap di packages/engine; AI hanya memilih siapa saja ahli warisnya, tidak pernah angkanya.
// Satu-satunya berkas amin (selain masuk.ts) yang mengimpor paket workspace, supaya alur.ts bisa dites dengan mesin palsu.
import { DAFTAR_JENIS_CHECKLIST, jalankan, kasusDariSoal, susunTabelSoal } from '../../../packages/latihan/src/index.ts';
import { GLOSARIUM } from '../../../packages/content/src/glossary.ts';
import { RUJUKAN } from '../../../packages/content/src/refs.ts';
import type { ContohKasusAi, EntriRujukan, Madzhab } from './logika.ts';

// Bentuk sama dengan TabelContoh di packages/data/src/amin.ts. Server tidak menulis teks tampil ('Terhalang', label peran):
// klien memberi label dari `kunci`; bagian null = tidak mewarisi (terhalang atau terlarang).
export interface BarisContoh { kunci: string; jumlah: number; status: 'mewarisi' | 'mahjub' | 'mamnu'; bagian: string | null; terhalangOleh?: string }
export interface TabelContoh { madzhab: Madzhab; pewaris: 'L' | 'P'; ahliWaris: { kunci: string; jumlah: number }[]; baris: BarisContoh[] }
export type HasilContoh =
  | { ok: true; tabel: TabelContoh; refs: string[]; teksPecahan: string[]; barisUntukAi: { peran: string; bagian: string }[] }
  | { ok: false; takPasti: boolean };   // takPasti: engine menjawab PERLU_INPUT/TIDAK_DIDUKUNG (8a: kotak ahli "lainnya")

export interface Mesin {
  entriRujukan: readonly EntriRujukan[];
  kunciSah: ReadonlySet<string>;
  kodeRujukan: ReadonlySet<string>;
  idGlosarium: ReadonlySet<string>;
  hitungContoh(contoh: ContohKasusAi, madzhab: Madzhab): HasilContoh;
}

const RULESET = { SYF: 'syafii', HNB: 'hanbali', HNF: 'hanafi', MLK: 'maliki' } as const;
// Harta contoh tetap: contoh hanya menampilkan bagian (pecahan), nominal tak pernah dibahas [spec 7.2].
const HARTA_CONTOH = 1_000_000n;
const KOLOM_BAGIAN = 'bagian';

// [R03-1] kunci checklist: hanya yang bisa dibangun pembangun kasus yang sama dengan web.
const jenisPerKunci = new Map(DAFTAR_JENIS_CHECKLIST.map(j => [j.kunci as string, j]));

export const namaPeran = (kunci: string): string =>
  kunci.toLowerCase().replaceAll('_', ' ').replace(/ lk$/, ' laki-laki').replace(/ pr$/, ' perempuan');

function bangunContoh(contoh: ContohKasusAi) {
  const pewaris = contoh.pewaris === 'laki-laki' ? 'L' : 'P';
  const ahliWaris = contoh.ahliWaris.flatMap(({ kunci, jumlah }) => {
    const jenis = jenisPerKunci.get(kunci);
    if (!jenis || (jenis.hanyaUntuk && jenis.hanyaUntuk !== pewaris) || (jenis.maksimal !== undefined && jumlah > jenis.maksimal)) throw new Error(`kunci ${kunci} tak cocok`);
    return Array<string>(jumlah).fill(kunci);
  });
  return kasusDariSoal({ pewaris, ahliWaris, harta: HARTA_CONTOH, harapan: { saham: {}, ashlAkhir: 0n } });
}

function hitungContoh(contoh: ContohKasusAi, madzhab: Madzhab): HasilContoh {
  let kasus;
  try { kasus = { ...bangunContoh(contoh), madzhab: RULESET[madzhab] }; } catch { return { ok: false, takPasti: false }; }
  const tampil = jalankan(kasus);
  // Galat engine (pelanggaran invarian) = engine tak bisa memastikan: kotak ahli, bukan contoh diam-diam hilang.
  if (tampil.jenis === 'galat') return { ok: false, takPasti: true };
  if (tampil.jenis !== 'biasa') return { ok: false, takPasti: false };
  const hasil = tampil.hasil;
  if (hasil.status !== 'OK') return { ok: false, takPasti: true };
  const tabel = susunTabelSoal(hasil, id => id);
  if ('status' in tabel) return { ok: false, takPasti: true };

  const bagianPerOrang = new Map(tabel.baris.map(b => [b.id, b.kunci[KOLOM_BAGIAN]]));
  const kelompok = new Map<string, BarisContoh>();
  for (const [id, status] of Object.entries(hasil.statusOrang)) {
    if (status.jenis === 'bukanAhliWaris') continue;
    const kunci = status.peran.kunci;
    const bagian = status.jenis === 'ahliWaris' ? bagianPerOrang.get(id) ?? null : null;
    if (status.jenis === 'ahliWaris' && !bagian) return { ok: false, takPasti: true };
    // Penghalang pertama saja (cukup untuk kalimat "terhalang oleh ..."); mamnu tidak punya penghalang berupa ahli waris.
    const hajib = status.jenis === 'mahjub' ? hasil.statusOrang[status.oleh[0] ?? ''] : undefined;
    const kunciHajib = hajib && 'peran' in hajib ? hajib.peran.kunci : undefined;
    const ada = kelompok.get(`${kunci}|${status.jenis}`);
    if (ada) ada.jumlah++;
    else kelompok.set(`${kunci}|${status.jenis}`, { kunci, jumlah: 1, status: status.jenis === 'ahliWaris' ? 'mewarisi' : status.jenis, bagian, ...(kunciHajib ? { terhalangOleh: kunciHajib } : {}) });
  }
  const baris = [...kelompok.values()];
  return {
    ok: true,
    tabel: { madzhab, pewaris: contoh.pewaris === 'laki-laki' ? 'L' : 'P', ahliWaris: contoh.ahliWaris, baris },
    refs: [...new Set(hasil.jejak.flatMap(langkah => langkah.refs))],
    teksPecahan: baris.flatMap(b => b.bagian ? [b.bagian] : []),
    // Teks untuk AI (bukan untuk tampilan): yang tak mewarisi ditulis "tidak mewarisi" supaya AI tak mengarang bagiannya.
    barisUntukAi: baris.map(b => ({ peran: `${b.jumlah} ${namaPeran(b.kunci)}`, bagian: b.bagian ?? 'tidak mewarisi' })),
  };
}

export const mesin: Mesin = {
  // Hanya dalil terverifikasi yang boleh sampai ke pengguna lewat AMIN.
  entriRujukan: RUJUKAN.filter(r => r.status === 'terverifikasi').map(r => ({ kode: r.kode, klaim: r.klaim, ...(r.kutipan ? { kutipan: r.kutipan } : {}), sumber: r.sumber })),
  kunciSah: new Set(DAFTAR_JENIS_CHECKLIST.map(j => j.kunci as string)),
  // Tujuan "rujukan" hanya boleh menunjuk dalil terverifikasi, sama dengan yang boleh jadi dalil jawaban.
  kodeRujukan: new Set(RUJUKAN.filter(r => r.status === 'terverifikasi').map(r => r.kode)),
  idGlosarium: new Set(GLOSARIUM.flatMap(g => [g.id, ...g.sinonim])),
  hitungContoh,
};
