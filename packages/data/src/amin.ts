// Kontrak klien ↔ Edge Function `amin` dan batas data AMIN (spec AMIN bagian 3.2, 4, 10). Komponen hanya mengenal
// RepositoriAmin; implementasinya supabase/amin.ts (sungguhan) dan memori/amin.ts (palsu untuk pengembangan lokal).
import type { IdTujuan } from '@waris/content';

export type MadzhabKartu = 'SYF' | 'HNB' | 'HNF' | 'MLK';

export interface AhliWarisKartu {
  /** Label sebutan bahasa sehari-hari ("Istri"), bukan nama orang. */
  peran: string; jumlah: number; status: 'mewarisi' | 'mahjub' | 'mamnu'; bagian?: string;
}
export interface RingkasKasus {
  madzhab: MadzhabKartu; ahliWaris: AhliWarisKartu[];
  /** Dari LangkahJejak.refs seluruh jejak, unik. Nominal harta tidak pernah dikirim (versi pertama). */
  refs: string[];
}
export type KartuKonteks =
  | { halaman: 'hasil' | 'contoh' | 'dibagikan'; judul: string; kasus: RingkasKasus; langkahTerbuka?: number }
  | { halaman: 'materi'; judul: string; slug: string; bagian?: string }
  | { halaman: 'glosarium' | 'rujukan' | 'faq' | 'tanya-jawab'; judul: string; id?: string }
  | { halaman: 'umum'; judul: string; rute: string };

export type Lanjutan = 'lebih_rinci' | 'beri_contoh' | 'contoh_lain';
export interface PermintaanAmin {
  pertanyaan: string; kutipan?: string; kartu: KartuKonteks; idPercakapan?: string; lanjutan?: Lanjutan;
}
export const BATAS_PERTANYAAN = 1000;
export const BATAS_KUTIPAN = 500;

export type KodeAhli = 'sengketa' | 'harta_sudah_dibagi' | 'wasiat_hibah' | 'utang' | 'luar_negeri' | 'beda_agama' | 'lainnya';
export interface DalilAmin { klaim: string; kutipan?: string; sumber: string }
export interface TujuanAmin { id: IdTujuan; param?: string }
/** Contoh berangka, bentuk yang sama dengan keluaran `mesin.hitungContoh` di server (satu baris = satu kunci ahli waris + status).
 * `ahliWaris` dipakai tautan "Buka di Lab" (kasus baru milik pengguna). `bagian`: pecahan/teks untuk yang mewarisi; teks bebas (diabaikan klien) untuk yang terhalang. */
export interface TabelContoh {
  madzhab: MadzhabKartu; pewaris: 'L' | 'P';
  ahliWaris: { kunci: string; jumlah: number }[];
  baris: { kunci: string; jumlah: number; status: 'mewarisi' | 'mahjub' | 'mamnu'; bagian: string | null }[];
}
export type JawabanAmin = {
  jenis: 'jawaban'; idPercakapan: string; idPesan: string; jawaban: string; cakupan: 'waris' | 'aplikasi' | 'belajar';
  dalil: DalilAmin[]; tujuan: TujuanAmin | null; lanjutan: Lanjutan[]; contoh: TabelContoh | null;
  /** Kode, bukan boolean (catatan serah-terima F2): teks kotak ahli dipetakan klien lewat diksi. */
  perluAhli: KodeAhli | null; biaya: number;
};
export type BalasanAmin =
  | ({ ok: true; saldo: number } & JawabanAmin)
  | { ok: true; jenis: 'luar_cakupan' | 'soal_latihan'; biaya: 0; saldo: number; idPercakapan?: string }
  | { ok: false; galat: 'BELUM_MASUK' | 'KOIN_HABIS' | 'TIDAK_SAH' | 'GAGAL_AI' | 'AMIN_MATI' | 'PERLU_PERSETUJUAN'; terisiPada?: string; saldo?: number };

export interface PesanAmin {
  id: string; peran: 'pengguna' | 'amin'; pada: string; biaya: number; nilai: 1 | -1 | null;
  /** peran 'pengguna': pertanyaan (+ kutipan); peran 'amin': JawabanAmin, atau kalimat tetap luar_cakupan/soal_latihan. */
  isi: { pertanyaan: string; kutipan?: string } | JawabanAmin | { jenis: 'luar_cakupan' | 'soal_latihan' };
}
export interface RingkasPercakapan {
  id: string; halaman: string; judulHalaman: string; dibuatPada: string; diperbaruiPada: string;
  /** Pertanyaan pertama, untuk judul baris di daftar. */
  pertanyaanPertama: string; jumlahPertanyaan: number; adaContoh: boolean;
}
export interface PercakapanAmin extends RingkasPercakapan { pesan: PesanAmin[] }
export interface MutasiKoin { id: string; jumlah: number; jenis: 'jatah' | 'pakai' | 'koreksi'; pada: string }
/** `jatah` = isi ulang harian; saldo yang sudah sebesar itu tidak perlu dijanjikan "terisi lagi". */
export interface SaldoKoin { saldo: number | null; jatah: number | null; mutasi: MutasiKoin[] }

/** Saklar fitur `pengaturan_fitur.amin` (mati bawaan): dibaca siapa saja, diubah hanya admin (RLS). */
export interface SaklarAmin {
  /** Melempar bila gagal (pemanggil menganggapnya mati). */
  aminAktif(): Promise<boolean>;
  aturAminAktif(aktif: boolean): Promise<void>;
}

export interface RepositoriAmin extends SaklarAmin {
  /** Tidak melempar: kegagalan jaringan menjadi `{ ok: false, galat: 'GAGAL_AI' }`. */
  tanyaAmin(permintaan: PermintaanAmin): Promise<BalasanAmin>;
  bacaDaftarPercakapanAmin(): Promise<RingkasPercakapan[]>;
  bacaPercakapanAmin(id: string): Promise<PercakapanAmin | null>;
  /** Tanpa `id` = hapus semua percakapan milik pengguna. */
  hapusPercakapanAmin(id?: string): Promise<void>;
  nilaiPesanAmin(idPesan: string, nilai: 1 | -1 | null): Promise<void>;
  bacaSaldoKoin(): Promise<SaldoKoin>;
}
