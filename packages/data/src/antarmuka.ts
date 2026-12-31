// Antarmuka repository (spec "Arsitektur"). App hanya mengenal antarmuka ini; implementasinya memori/ (tes & snapshot)
// dan supabase/ (sekarang), nanti http/ (VPS). Pesan galat dari semua implementasi = Error berpesan Indonesia.
import type { IsiKonten, JenisKonten, Peran, Potongan, StatusRevisi } from '@waris/content';

/** `nama` & `avatar` dari metadata Google, hanya untuk nilai bawaan profil (spec tahap 5). */
export interface Sesi { userId: string; email: string; nama?: string | null; avatar?: string | null; /** Waktu akun dibuat (ISO), untuk "Bergabung …" di profil. */ dibuatPada?: string | null }
export interface KontenTerbit<J extends JenisKonten = JenisKonten> {
  entriId: string; jenis: J; slug: string; urutan: number; revisiId: string; isi: IsiKonten[J]; refs: string[]; versiTerbit: number;
}
/** `diabaikan` = revisi dikembalikan yang dibuang pembuatnya: tetap di riwayat, tidak lagi dianggap revisi terbaru.
 * `hapus` = revisi penghapusan: isinya salinan revisi terbit; bila disetujui, entri hilang dari web. */
export interface RingkasanRevisi {
  id: string; entriId: string; status: StatusRevisi; hapus: boolean; diabaikan: boolean; refs: string[]; isi: unknown; dibuatOleh: string;
  diperiksaOleh: string | null; catatanReview: string | null; dibuatPada: string; diperiksaPada: string | null;
}
export interface DiksiTerbit { kunci: string; halaman: string; id: string; ar: string | null; versiTerbit: number }
export interface RingkasanRevisiDiksi {
  id: string; kunci: string; idTeks: string; arTeks: string | null; catatan: string | null; status: StatusRevisi; diabaikan: boolean;
  dibuatOleh: string; diperiksaOleh: string | null; catatanReview: string | null; dibuatPada: string; diperiksaPada: string | null;
}
/** Revisi konten milik pengguna yang sedang masuk, beserta entrinya (menu Ajuan saya). */
export interface AjuanKonten extends RingkasanRevisi { jenis: JenisKonten; slug: string }
/** Entri di Sampah bila `dihapus` (revisi terbitnya revisi penghapusan; tidak tampil di web walau revisiTerbitId
 * terisi) atau `dibuang` (belum pernah terbit, dibuang langsung). */
export interface RingkasanEntri {
  entriId: string; jenis: JenisKonten; slug: string; urutan: number;
  revisiTerbitId: string | null; dihapus: boolean; dibuang: boolean; revisiTerakhir: RingkasanRevisi | null;
  /** Ditarik dari web tanpa dibuang; isi & revisi tetap. */
  diarsipkan: boolean;
  /** Isi revisi tayang, hanya terisi bila revisiTerakhir sudah dibuang (`diabaikan`): isinya bukan lagi yang berlaku. */
  isiTerbit?: unknown;
}
/** Kejadian Sampah & Arsip satu entri (tabel jejak_entri); suntingan & review tercatat di revisinya sendiri. */
export interface JejakEntri {
  id: string; entriId: string; aksi: 'dibuang' | 'buang_diajukan' | 'dipulihkan' | 'diarsipkan' | 'dikeluarkan_arsip'; pelaku: string; pada: string; catatan: string | null;
}
export interface RingkasanKunciDiksi {
  kunci: string; halaman: string; terbit: DiksiTerbit | null; revisiTerakhir: RingkasanRevisiDiksi | null;
}
export interface PeranPengguna { userId: string; email: string; nama: string | null; peran: Peran }

export interface RepositoriKonten {
  versiSekarang(): Promise<number>;
  /** Hanya revisi terbit, tanpa entri yang dihapus/diarsipkan; isi tidak valid dibuang (console.warn), tidak melempar. */
  bacaTerbit(saring?: { jenis?: JenisKonten; sejakVersi?: number }): Promise<KontenTerbit[]>;
  /** entriId yang penghapusan/pengarsipannya terbit sejak `sejakVersi`, supaya cache web membuangnya. */
  bacaDihapus(sejakVersi: number): Promise<string[]>;
  daftarRevisi(entriId: string): Promise<RingkasanRevisi[]>;
  daftarJejak(entriId: string): Promise<JejakEntri[]>;
  /** Untuk portal admin: entri satu jenis (tanpa jenis = semua jenis, satu kueri), urut `urutan` lalu slug,
   * dengan revisi terakhir & terbit. */
  daftarEntri(jenis?: JenisKonten): Promise<RingkasanEntri[]>;
  daftarRefs(): Promise<{ kode: string; bab: number }[]>;
}
/** Baris antrean review: revisi beserta jenis entrinya (soal kuis lewat dua tahap, jenis lain satu tahap). */
export interface RevisiAntrean extends RingkasanRevisi { jenis: JenisKonten }

export interface RepositoriEditorial {
  buatEntri(jenis: JenisKonten, slug: string, urutan: number): Promise<string>;
  /** Seret di portal: urutan = posisi * 10, tanpa revisi; semua id satu jenis. admin/penulis. */
  aturUrutan(entriIds: string[]): Promise<void>;
  /** Validasi isi (Zod) & refs sebelum simpan; melempar Error berpesan Indonesia bila tidak sah. */
  buatDraf<J extends JenisKonten>(entriId: string, jenis: J, isi: IsiKonten[J], refs: string[]): Promise<string>;
  ubahDraf<J extends JenisKonten>(revisiId: string, jenis: J, isi: IsiKonten[J], refs: string[]): Promise<void>;
  ajukan(revisiId: string): Promise<void>;
  /** Tahap 1 soal kuis (diajukan → diperiksa): admin/reviewer, semua butir checklist harus sudah dicentang. */
  periksa(revisiId: string): Promise<void>;
  /** Centang atau cabut satu butir checklist (nomor 1..JUMLAH_BUTIR_CEKLIS) selagi revisi masih diajukan. */
  aturCeklis(revisiId: string, butir: number, dicentang: boolean): Promise<void>;
  /** Nomor butir yang sudah dicentang untuk revisi ini. */
  daftarCeklis(revisiId: string): Promise<number[]>;
  setujui(revisiId: string): Promise<void>;
  kembalikan(revisiId: string, catatan: string): Promise<void>;
  terbitkanUlang(revisiId: string): Promise<void>;
  /** Revisi berstatus diajukan atau diperiksa; terlama dulu. Status terlihat di tiap baris. */
  antreanReview(): Promise<RevisiAntrean[]>;
  /** Revisi buatan `userId` yang sudah dikirim (bukan draf), terbaru dulu, paling banyak BATAS_AJUAN_SAYA. */
  revisiSaya(userId: string): Promise<AjuanKonten[]>;
  /** Pembuat (atau admin) menarik kembali pengajuannya: diajukan → draf (pengajuan ke Sampah: ditutup). */
  tarik(revisiId: string): Promise<void>;
  /** Pembuat (atau admin) membuang revisi yang dikembalikan tanpa menyuntingnya; riwayat tetap. */
  abaikan(revisiId: string): Promise<void>;
  /** Admin: draf langsung terbit tanpa antrean. */
  terbitkanLangsung(revisiId: string): Promise<void>;
  /** Pembuat (atau admin) mengganti isi ajuannya yang masih menunggu; tetap di antrean. */
  perbaruiAjuan<J extends JenisKonten>(revisiId: string, jenis: J, isi: IsiKonten[J], refs: string[]): Promise<void>;
  /** Pindah ke Sampah (tidak ada hapus permanen). 'diajukan' = penulis pada entri terbit, menunggu review;
   * 'dibuang' = langsung masuk Sampah. */
  buangEntri(entriId: string, alasan?: string): Promise<'dibuang' | 'diajukan'>;
  pulihkanEntri(entriId: string): Promise<void>;
  /** Semua peran, langsung tanpa review: tarik dari web (arsipkan) / tayangkan lagi (keluarkan). */
  arsipkanEntri(entriId: string, alasan?: string): Promise<void>;
  keluarkanArsipEntri(entriId: string): Promise<void>;
}
export interface RepositoriDiksi {
  bacaTerbit(sejakVersi?: number): Promise<DiksiTerbit[]>;
  buatKunci(kunci: string, halaman: string): Promise<void>;
  buatDraf(kunci: string, idTeks: string, arTeks: string | null, catatan: string | null): Promise<string>;
  ajukan(revisiId: string): Promise<void>;
  setujui(revisiId: string): Promise<void>;
  kembalikan(revisiId: string, catatan: string): Promise<void>;
  terbitkanUlang(revisiId: string): Promise<void>;
  /** Pembuat (atau admin) membuang revisi teks yang dikembalikan; teks tayang & riwayat tetap. */
  abaikan(revisiId: string): Promise<void>;
  /** Admin: draf langsung terbit tanpa antrean. */
  terbitkanLangsung(revisiId: string): Promise<void>;
  /** Pembuat (atau admin) mengganti teks ajuannya yang masih menunggu; tetap di antrean. */
  perbaruiAjuan(revisiId: string, idTeks: string, arTeks: string | null): Promise<void>;
  daftarRevisi(kunci: string): Promise<RingkasanRevisiDiksi[]>;
  /** Untuk portal admin: semua kunci, urut halaman lalu kunci, dengan revisi terakhir & terbit. */
  daftarKunci(): Promise<RingkasanKunciDiksi[]>;
  antreanReview(): Promise<RingkasanRevisiDiksi[]>;
  /** Revisi teks buatan `userId` yang sudah dikirim (bukan draf), terbaru dulu, paling banyak BATAS_AJUAN_SAYA. */
  revisiSaya(userId: string): Promise<RingkasanRevisiDiksi[]>;
}

// ponytail: batas jumlah, bukan rentang waktu; cukup untuk kabar terbaru. Tambah paging bila ada yang mencari ajuan lama.
export const BATAS_AJUAN_SAYA = 100;

export interface RiwayatTersimpan { id: string; kasus: unknown; judul: string; disimpanPada: string }
export interface ProgresBelajar { pelajaranSlug: string; selesai: boolean; diubahPada: string }
export interface ProgresLatihan {
  soalSlug: string; jenis: 'kuis' | 'hitung'; jawabanTerakhir: unknown; benar: boolean; jumlahCoba: number; diubahPada: string;
}
export interface Preferensi { isi: Record<string, unknown>; diubahPada: string }
/** Satu kegiatan belajar selesai (spec akun: dasar streak tahap 5). `id` dibuat klien supaya kirim ulang tidak dobel. */
export interface Kegiatan {
  id: string; jenis: 'pelajaran' | 'soal' | 'kuis'; slug: string; benar: boolean | null;
  /** Pilihan pelajar pada kuis; server yang menilai benar/salahnya (spec 2.6). Tanpa ini kuis tidak dikirim. */
  kodePilihan?: string;
  /** Hanya entri antrean lama yang belum bisa dikonversi ke kode. */
  indeksPilihan?: number;
  /** Sesi kuis tempat jawaban ini (kejadian kuis server, spec latihan per bab 10.3). `tutup` = sesi selesai. */
  sesi?: { id: string; kodePaket: string; modulTerkunci: number | null; jumlahSoal: number; mode: 'langsung' | 'akhir'; tutup: boolean };
}

/** Yang dikirim klien ke `catat-percobaan` (spec 2.6): hanya isian dan klik pelajar; benar, XP, waktu, versi milik server. */
export interface KirimanPercobaan {
  id: string; idSesiSoal: string; soalId: string; /** null = soal bank (tak punya baris `revisi`). */ revisiSoal: string | null; mode: 'latihan' | 'ujian';
  aksi: 'buka' | 'periksa' | 'kirim' | 'lihatJawaban' | 'petunjuk' | 'bukaKolom'; isian: unknown; jangkar: unknown; /** Soal gharqa saja (menggantikan isian/jangkar). */ gharqa?: unknown; /** Petunjuk dan bukaKolom saja. */ bantuan?: unknown; dimulaiPada: string; /** Detik aktif perangkat; server hanya menyimpannya untuk rekor. */ detikAktif?: number;
}
export interface HasilPercobaanServer { duplikat: boolean; diterimaPada: string; hasilKolom: unknown; benarSemua: boolean | null }
/** `status` 0 = jaringan/fungsi tak terjangkau; 400/409 = kiriman ditolak (tidak akan pernah lolos); 401/429/5xx = coba lagi nanti. */
export class GalatPercobaan extends Error {
  constructor(readonly status: number, readonly kode: string, readonly ditangguhkanSampai?: string) { super(kode); }
  /** Kiriman yang bentuk/urutannya salah: dicoba ulang pun tetap ditolak. */
  get racun(): boolean { return this.status === 400 || this.status === 409; }
}
/** Ujian latihan yang dijaga server: kontrak edge function `ujian-latihan` (spec 2026-12-31). */
export type JenisUjian = 'hitung' | 'kuis';
/** Tryout: diawasi di perangkat, tanpa pelanggaran dan penangguhan. */
export type SifatUjian = 'tryout' | 'ujian';
/** Kuis: idSesiSoal = '' dan revisiSoal = null. */
export interface SoalSesi { kode: string; idSesiSoal: string; revisiSoal: string | null }
export interface NilaiSoalSesi { benarSemua: boolean; benar: number; total: number }
/** Soal ujian rahasia tanpa kunci dan pembahasan; `kode` pilihan = kodePilihan(isi), urutannya diacak server per sesi. */
export interface SoalTampil { kode: string; pertanyaan: Potongan[]; pilihan: Array<{ kode: string; isi: Potongan[] }> }
export interface RingkasanUjianRahasia { benar: number; total: number; pelajaranUlang: string[] }
export interface SesiUjian {
  id: string; sifat: SifatUjian; jenis: JenisUjian; kodePaket: string | null; modulTerkunci: number | null; soal: SoalSesi[];
  /** kode → draf (hitung: {isian, jangkar} | {gharqa}; kuis: kode pilihan). */
  jawaban: Record<string, unknown>;
  mulaiPada: string; batasPada: string; kaliTambah: number; pelanggaran: number;
  selesaiPada: string | null; alasanSelesai: 'dikirim' | 'waktu' | 'dihentikan' | null;
  /** Sesi `rahasia`: selalu null. */
  hasil: Record<string, NilaiSoalSesi> | null;
  /** Ujian kuis: soal dan kunci hanya di server (spec 2026-12-31 soal-ujian-rahasia). */
  rahasia: boolean;
  /** Hanya sesi rahasia yang masih terbuka. */
  soalTampil: SoalTampil[] | null;
  /** Hanya sesi rahasia yang sudah dinilai. */
  ringkasanHasil: RingkasanUjianRahasia | null;
}
export interface BalasanUjian { sekarang: string; sesi: SesiUjian | null; ditangguhkanSampai: string | null }
export type JenisPelanggaran = 'tab' | 'fokus' | 'layar';
export type PermintaanUjian =
  | { aksi: 'keadaan' }
  /** Ujian kuis: `modul` + `jumlah` tanpa `soal` (server yang memilih); selain itu `soal`. */
  | { aksi: 'mulai'; id: string; sifat: SifatUjian; jenis: JenisUjian; soal?: SoalSesi[]; modul?: number[]; jumlah?: number; menitPerSoal?: number; kodePaket?: string; modulTerkunci?: number }
  | { aksi: 'simpan' | 'kirim'; id: string; jawaban: Record<string, unknown> }
  | { aksi: 'tambah'; id: string; urutan: number }
  | { aksi: 'langgar'; id: string; idKejadian: string; jenis: JenisPelanggaran; detik: number };

/** Baris percobaan_soal milik pengguna, apa adanya dari server (camelCase). */
export interface BarisPercobaanServer {
  id: string; idSesiSoal: string; soalId: string; revisiSoal: string | null; jenisSoal: string; mode: 'latihan' | 'ujian'; aksi: string;
  isian: unknown; jangkar: unknown; hasilKolom: unknown; benarSemua: boolean | null; dimulaiPadaKlien: string | null; diterimaPada: string; versi: unknown;
}

/** Baca `rekap_latihan_saya` (spec latihan per bab §10.1): angka per bab dihitung server dari kejadian yang ditulisnya sendiri. */
export type TingkatSoalServer = 'dasar' | 'menengah' | 'sulit';
/** Jawaban edge function `soal-hari-ini` (spec latihan per bab 4.3). `pekan` = Senin–Minggu minggu ini menurut zona profil. */
export interface SoalHariIniServer {
  tanggal: string; soalId: string; urutan: number;
  alasan: 'pulihkan' | 'menujuMahir' | 'lanjutan'; kemarin: boolean;
  modul: number; tingkat: TingkatSoalServer; selesai: boolean; predikat: 'mandiri' | 'petunjuk' | 'dibuka' | null;
  pekan: Array<{ tanggal: string; ada: boolean; selesai: boolean }>;
}

export interface RekapLatihanServer {
  perModul: Array<{
    modul: number; selesai: number; mandiri: Record<TingkatSoalServer, number>; dicoba: Record<TingkatSoalServer, number>;
    /** Persen sesi kuis bab terbaik; null = belum pernah. */
    kuisTerbaik: number | null; kuisJumlah: number; terakhirPada: string | null;
  }>;
  rekor: Array<{ modul: number; tingkat: TingkatSoalServer; rekor: number; rata: number; dari: number }>;
  /** Soal hitung selesai per tingkat menurut predikat (bukan per bab: soal berlabel dua bab dihitung sekali). */
  perTingkat: Array<{ tingkat: TingkatSoalServer; mandiri: number; petunjuk: number; dibuka: number }>;
  /** Soal selesai per tanggal (zona profil), 12 minggu terakhir; `tanggal` = YYYY-MM-DD. */
  perHari: Array<{ tanggal: string; jumlah: number }>;
  /** Tingkat tertinggi yang pernah dicapai per bab (`capaian_bab`); tidak pernah turun. */
  capaianBab: Array<{ modul: number; tingkat: 1 | 2 | 3 | 4; dicapaiPada: string }>;
}
/** Lencana pengguna (`lencana_pengguna`): yang sudah didapat per tingkat dan nilai kemajuan terakhir tiap lencana yang sudah dimulai. */
export interface LencanaServer {
  didapat: Array<{ kunci: string; tingkat: 1 | 2 | 3; didapatPada: string }>;
  kemajuan: Array<{ kunci: string; nilai: number }>;
}
/** `porsi_lencana`: persen pelajar per lencana dan tingkat; `pelajar` = penyebutnya (layar menyembunyikan porsi bila terlalu sedikit). */
export interface PorsiLencanaServer { pelajar: number; porsi: Array<{ kunci: string; tingkat: number; persen: number }> }
export type DimensiKecakapanServer = 'kaidah' | 'hisab' | 'prosedur' | 'kelancaran';
/** `rekap_profil_saya` (spec §9.1): rekap latihan + kecakapan + Minggu ini + rekor pribadi, khusus pemilik. */
export interface RekapProfilSaya {
  rekap: RekapLatihanServer;
  kecakapan: Array<{ dimensi: DimensiKecakapanServer; status: 0 | 1 | 2 | 3; jumlahSoal: number }>;
  /** Tujuh hari terakhir termasuk hari ini (zona profil) dan pembandingnya; persen null = belum ada soal. */
  mingguIni: {
    soal: number; soalLalu: number; persenMandiri: number | null; persenMandiriLalu: number | null; xp: number; xpLalu: number;
    /** Tanggal (YYYY-MM-DD) hari berlatih di jendela; `hariIni` = tanggal hari ini menurut zona profil. */
    hari: string[]; hariLalu: number; hariIni: string;
  };
  /** `idJudul` kolom dengan sel salah terbanyak (30 hari terakhir), untuk tips; null = tidak ada. */
  kolomTersulit: string | null;
  rekorPribadi: { streakTerpanjang: number; sulitTercepat: { detik: number; modul: number } | null; kuisPenuh: number };
  lencana: LencanaServer;
}
/** `profil_publik` (spec §9.5): hanya yang boleh dilihat pengunjung. Tanpa Minggu ini, tips kecakapan, zona waktu, dan riwayat. */
export interface ProfilPublik {
  namaLengkap: string | null; namaPengguna: string; peran: PeranProfil | null; institusi: string | null; bio: string | null;
  /** URL foto Google; null bila pemilik tidak menampilkannya. */
  foto: string | null; bergabung: string;
  rekap: RekapLatihanServer; kecakapan: RekapProfilSaya['kecakapan']; rekorPribadi: RekapProfilSaya['rekorPribadi'];
  lencana: LencanaServer;
}
/** Satu baris `sekitar_saya`: peringkat pekan ini di sekitar pemanggil (2 di atas, saya, 2 di bawah). */
export interface BarisSekitar { peringkat: number; namaTampilan: string; xp: number; saya: boolean }

/** Satu baris `riwayat_latihan_saya`: soal hitung (predikat null = belum selesai) atau sesi kuis (`soalId` = id sesi). */
export interface BarisRiwayatServer {
  jenis: 'hitung' | 'kuis'; soalId: string; modul: number[]; tingkat: TingkatSoalServer | null; predikat: 'mandiri' | 'petunjuk' | 'dibuka' | null;
  detikAktif: number | null; waktu: string; jumlahSoal: number | null; persen: number | null;
}

/** Persetujuan terekam (UU PDP): append-only di server; keadaan efektif = pilihan terakhir per jenis. */
export type JenisPersetujuan = 'kebijakan_privasi' | 'papan_peringkat' | 'push' | 'ai_konteks' | 'usia_18' | 'kelas_berbagi_nilai' | 'profil_publik';
/** Satu sesi masuk milik pengguna (perangkat). `agenPengguna` mentah dari peramban; tampilan menamainya. Tanpa alamat IP. */
export interface PerangkatMasuk { idSesi: string; agenPengguna: string | null; masukPada: string; aktifTerakhir: string; perangkatIni: boolean }
export interface PersetujuanSaya { jenis: JenisPersetujuan; versi: number; setuju: boolean }
/** Kode galat dari hapus-akun: akun penulis/pemeriksa konten tidak bisa dihapus sendiri (jejak editorial). */
export const GALAT_AKUN_PENULIS = 'AKUN_PENULIS';

/** Profil untuk papan peringkat (spec tahap 5). Tanpa baris = tidak ikut papan, zona Asia/Jakarta. */
export const PERAN_PROFIL = ['pelajar', 'mahasiswa', 'dosen', 'praktisi_hukum', 'karyawan', 'lainnya'] as const;
export type PeranProfil = (typeof PERAN_PROFIL)[number];
export interface Profil {
  /** Identitas profil (spec §9.3); kosong = belum diisi. `publik` hanya diterima server bila persetujuan 'profil_publik' terakhir = setuju (P7). */
  publik?: boolean;
  namaLengkap?: string | null; namaPengguna?: string | null; peran?: PeranProfil | null; institusi?: string | null; bio?: string | null;
  namaTampilan: string; ikutPapanPeringkat: boolean; tampilkanAvatar: boolean; zonaWaktu: string;
  /** Sakelar push per jenis (bawaan menyala di server); tidak ada = tidak diubah. */
  pushStreak?: boolean; pushPeringkat?: boolean;
  /** Jeda push sampai waktu ini (ISO); null = dilanjutkan; tidak ada = tidak diubah (BRD-041). */
  pushJedaSampai?: string | null;
}
/** Langganan Web Push satu perangkat; endpoint rahasia, hanya pemiliknya yang boleh membaca. */
export interface LanggananPush { endpoint: string; p256dh: string; auth: string; bahasa: 'id' | 'ar' }
/** Kabar yang sudah dikirim server lewat push (log kirim_push), untuk dimasukkan ke kotak masuk saat aplikasi dibuka. */
export interface KabarPush { kunci: string; jenis: 'streak_terancam' | 'peringkat_pekan'; judul: string; isi: string; tautan: string | null; mendesak: boolean; dikirimPada: string }
export interface RingkasanPeringkat {
  xpTotal: number; xpMingguIni: number; streakSekarang: number; streakTerpanjang: number; aktifHariIni: boolean;
}
export type PeriodePeringkat = 'minggu' | 'semua';
export interface BarisPeringkat {
  peringkat: number; namaTampilan: string; avatar: string | null; xp: number; streakSekarang: number; saya: boolean;
}
/** Pekan ini milik pemanggil (layar Peringkat K1). Peringkat null = tidak tampil di papan pekan itu. */
export interface PekanSaya {
  peringkat: number | null; peringkatPekanLalu: number | null; jumlahPeserta: number; xp: number; xpPekanLalu: number;
  /** Berjumlah sama dengan `xp`. */
  asalXp: { pelajaran: number; soal: number; kuis: number; hariAktif: number };
  /** Hari ISO (Senin = 1) yang terhitung hari belajar pekan ini. */
  hariBelajar: number[];
  /** Jumlah hari belajar pekan lalu (bahan kabar Senin). */
  hariPekanLalu: number;
}

/** Semua operasi milik pengguna yang sedang masuk; melempar 'belum masuk' bila tanpa sesi. */
export interface RepositoriPengguna {
  bacaRiwayat(): Promise<RiwayatTersimpan[]>;
  simpanRiwayat(riwayat: RiwayatTersimpan): Promise<void>;
  hapusRiwayat(id: string): Promise<void>;
  bacaProgresBelajar(): Promise<ProgresBelajar[]>;
  simpanProgresBelajar(progres: ProgresBelajar): Promise<void>;
  bacaProgresLatihan(): Promise<ProgresLatihan[]>;
  simpanProgresLatihan(progres: ProgresLatihan): Promise<void>;
  /** Reset progres: hapus semua progres latihan milik pengguna. */
  hapusSemuaProgresLatihan(): Promise<void>;
  bacaPreferensi(): Promise<Preferensi | null>;
  simpanPreferensi(preferensi: Preferensi): Promise<void>;
  /** Kuis dan pelajaran lewat edge function (log_kegiatan tidak bisa ditulis klien); soal tabel lewat kirimPercobaan. */
  catatKegiatan(kegiatan: Kegiatan): Promise<void>;
  /** Melempar GalatPercobaan. Idempoten per id. */
  kirimPercobaan(kiriman: KirimanPercobaan): Promise<HasilPercobaanServer>;
  bacaPercobaan(): Promise<BarisPercobaanServer[]>;
  /** Melempar GalatPercobaan (status 0 = tak terjangkau; DITANGGUHKAN memuat `ditangguhkanSampai`). */
  ujian(permintaan: PermintaanUjian): Promise<BalasanUjian>;
  /** Melempar 'belum masuk' bila tanpa sesi. */
  bacaRekapLatihan(): Promise<RekapLatihanServer>;
  /** Soal hari ini (tetap sepanjang hari); `bab` = bab yang sedang dipelajari. Melempar bila tanpa sesi atau tak ada soal cocok. */
  bacaSoalHariIni(bab: number): Promise<SoalHariIniServer>;
  /** Terbaru dulu; halaman berikutnya = `sebelum` diisi `waktu` baris terakhir. Melempar 'belum masuk' bila tanpa sesi. */
  bacaRiwayatLatihan(sebelum?: string, batas?: number): Promise<BarisRiwayatServer[]>;
  /** Melempar 'belum masuk' bila tanpa sesi. */
  bacaRekapProfil(): Promise<RekapProfilSaya>;
  /** Kosong bila bukan peserta papan atau belum ber-XP pekan ini. */
  bacaSekitarSaya(): Promise<BarisSekitar[]>;
  /** Nama yang sah, tidak terlarang, dan tidak dipakai orang lain (nama milik sendiri tetap tersedia). */
  namaPenggunaTersedia(nama: string): Promise<boolean>;
  /** Jawaban satu sesi kuis (untuk membuka hasilnya dari Riwayat di perangkat lain). `pilihan`: kode pilihan, nomor urut (baris lama), atau null = tidak dijawab. */
  bacaJawabanKuis(idSesi: string): Promise<Array<{ soalKode: string; pilihan: string | number | null }>>;
  /** `versi` = versi kebijakan yang dibaca saat memilih. Menarik persetujuan (setuju = false) langsung berlaku di server. */
  aturPersetujuan(jenis: JenisPersetujuan, setuju: boolean, versi: number): Promise<void>;
  bacaPersetujuan(): Promise<PersetujuanSaya[]>;
  /** Perangkat yang sedang masuk ke akun ini (akun boleh masuk di banyak perangkat), terbaru dipakai dulu. */
  bacaPerangkat(): Promise<PerangkatMasuk[]>;
  /** Mengeluarkan satu perangkat; true bila sesinya ada dan milik pengguna. Token akses yang sudah terbit hidup sampai kedaluwarsa. */
  keluarkanPerangkat(idSesi: string): Promise<boolean>;
  /** Mengeluarkan semua perangkat selain yang dipakai; mengembalikan jumlahnya. */
  keluarkanPerangkatLain(): Promise<number>;
  /** Salinan semua data milik pengguna (JSON siap simpan ke berkas). */
  unduhDataSaya(): Promise<unknown>;
  /** Menghapus akun beserta semua datanya di server. Melempar Error(GALAT_AKUN_PENULIS) untuk akun penulis. */
  hapusAkun(): Promise<void>;
  bacaProfil(): Promise<Profil | null>;
  /** Langsung ke server, tidak lewat antrean: profil hanya dipakai di halaman yang butuh jaringan. */
  simpanProfil(profil: Profil): Promise<void>;
  /** Idempoten per endpoint: memperbarui kunci bila perangkat berlangganan ulang. */
  simpanLangganan(langganan: LanggananPush): Promise<void>;
  hapusLangganan(endpoint: string): Promise<void>;
  /** Kabar push milik pengguna yang dikirim setelah `sejak` (ISO), terbaru dulu. */
  bacaKabarPush(sejak: string): Promise<KabarPush[]>;
}
/** Bagikan kasus lewat tautan pendek (supabase/migrations/20261003000001_bagikan_kasus.sql). Penerima hanya membaca. */
export type AksesBagikan = 'privat' | 'tautan' | 'email';
export interface PengaturanBagikan { slug: string; akses: AksesBagikan; email: string[] }
/** Satu tautan milik pengguna yang sedang aktif dibagikan (akses bukan privat). */
export interface TautanDibagikanSaya { slug: string; akses: AksesBagikan; idRiwayat: string; diubahPada: string }
export type BacaBagikan =
  | { status: 'ok'; kasus: unknown; akses: AksesBagikan; milikSendiri: boolean }
  | { status: 'perlu_masuk' | 'tidak_boleh' | 'tidak_ada' };
export const GALAT_TAUTAN_DIPAKAI = 'Tautan itu sudah dipakai kasus lain.';
/** Maksimal tautan bagikan per akun (sama dengan trigger batasi_kasus_dibagikan); yang ke-51 ditolak. */
export const BATAS_TAUTAN_BAGIKAN = 50;
export const GALAT_BATAS_TAUTAN = 'batas_tautan_bagikan';
export interface RepositoriBagikan {
  /** Pengaturan kasus milik pengguna dengan id riwayat itu; null = belum pernah dibagikan. */
  bacaPengaturan(idRiwayat: string): Promise<PengaturanBagikan | null>;
  /** Semua kasus milik pengguna yang sedang dibagikan, terbaru dulu; untuk menghentikan tautan dari perangkat mana pun. */
  daftarMilikSaya(): Promise<TautanDibagikanSaya[]>;
  /** Buat atau ubah (termasuk ganti slug). Melempar GALAT_TAUTAN_DIPAKAI bila slug dipakai kasus lain. */
  simpan(idRiwayat: string, pengaturan: PengaturanBagikan, kasus: unknown): Promise<void>;
  /** Isi yang dibagikan mengikuti kasus pemilik; tidak berbuat apa-apa bila kasus belum dibagikan. */
  perbaruiKasus(idRiwayat: string, kasus: unknown): Promise<void>;
  /** Hapus tautan; slug bebas dipakai lagi. */
  berhenti(idRiwayat: string): Promise<void>;
  /** Untuk umpan balik saat mengetik; kasus `idRiwayat` milik sendiri tidak dihitung bentrok. */
  tautanTersedia(slug: string, idRiwayat: string): Promise<boolean>;
  /** Tanpa login pun bisa; hasilnya bergantung akses dan email pengguna. */
  baca(slug: string): Promise<BacaBagikan>;
  /** Tanpa login pun bisa. null = profil pribadi atau nama tidak ada (keduanya tak dapat dibedakan, supaya nama tidak bisa ditebak). */
  bacaProfilPublik(namaPengguna: string): Promise<ProfilPublik | null>;
  /** Tanpa login pun bisa; tanpa data per orang. */
  bacaPorsiLencana(): Promise<PorsiLencanaServer>;
}

/** Streak, XP & papan dihitung server dari log_kegiatan (supabase/migrations/20260927000006_peringkat.sql). */
export interface RepositoriPeringkat {
  /** Melempar 'belum masuk' bila tanpa sesi. */
  ringkasanSaya(): Promise<RingkasanPeringkat>;
  /** Tanpa login pun bisa; hanya pengguna yang ikut. Baris pemanggil ditambahkan bila di luar `batas`. */
  papan(periode: PeriodePeringkat, batas?: number): Promise<BarisPeringkat[]>;
  /** Melempar 'belum masuk' bila tanpa sesi. */
  pekanSaya(): Promise<PekanSaya>;
}
// Bantuan AI lewat Edge Function ai-bantu (supabase/functions/ai-bantu/logika.ts memegang aturan & validasinya).
export interface RujukanKonteksAi { kode: string; klaim: string; sumber: string; kutipan: string }
export type PermintaanAi =
  | { fitur: 'rapikan'; teks: string }
  | { fitur: 'drafKuis'; bab: number; judulBab: string; rujukan: RujukanKonteksAi[]; pertanyaan: string }
  | { fitur: 'saran'; jenis: 'materi' | 'faq'; judul: string; tujuan?: string | undefined; teks: string };
export interface DrafKuisAi {
  pertanyaan: string; pilihan: string[]; indeksBenar: number; alasanPilihan: string[]; pembahasan: string; rujukan: string[];
}
export type HasilAi =
  | { fitur: 'rapikan'; teks: string }
  | { fitur: 'drafKuis'; draf: DrafKuisAi }
  | { fitur: 'saran'; saran: string[] };
export interface RepositoriAi {
  /** Melempar Error berpesan Indonesia (kuota habis, AI belum aktif, jawaban ditolak pemeriksa). */
  bantu(permintaan: PermintaanAi): Promise<{ hasil: HasilAi; sisaKuota: number }>;
}

export interface RepositoriAkun {
  sesi(): Promise<Sesi | null>;
  /** Mengarahkan ke Google; kembali ke `alamatKembali`. */
  masukGoogle(alamatKembali: string): Promise<void>;
  keluar(): Promise<void>;
  peranSaya(): Promise<Peran | null>;
  /** Admin saja. `null` = cabut peran. Melempar 'akun belum pernah masuk' bila email tak dikenal. */
  aturPeran(email: string, peran: Peran | null): Promise<void>;
  /** Admin saja. */
  daftarPeran(): Promise<PeranPengguna[]>;
  /** Nama anggota tim (tanpa email) untuk riwayat; semua pengguna berperan. */
  daftarNamaTim(): Promise<{ userId: string; nama: string }[]>;
}
