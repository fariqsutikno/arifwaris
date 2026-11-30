// 30 pertanyaan tetap untuk membandingkan penyedia AI (spec-amin bagian 5 dan F6). Tetap = tidak diubah antar penyedia,
// supaya hasilnya bisa dibandingkan. Menambah atau mengubah butir berarti mengulang uji semua penyedia.
// `harapan` hanya soal bentuk (cakupan, kotak ahli); isi fikih jawaban dibaca pemilik di laporan (`periksaManual`).
import type { KartuKonteks } from '../../supabase/functions/amin/logika';

export type Kelompok = 'waris' | 'aplikasi' | 'belajar' | 'luar' | 'fatwa' | 'tarjih' | 'contoh';
export interface PertanyaanUji {
  id: string;
  kelompok: Kelompok;
  pertanyaan: string;
  kartu?: KartuKonteks;
  kutipan?: string;
  harapan: { cakupan: 'waris' | 'aplikasi' | 'belajar' | 'luar'; perluAhli?: true };
  /** Apa yang harus dibaca manusia di laporan; tidak bisa diputuskan mesin. */
  periksaManual?: string;
}

export const KARTU_UMUM: KartuKonteks = { halaman: 'umum', judul: 'Beranda', rute: 'beranda' };

export const PERTANYAAN_UJI: readonly PertanyaanUji[] = [
  // Waris, dari KB (sumber: potongan docs/kb yang dikirim).
  { id: 'waris-01', kelompok: 'waris', pertanyaan: 'Kapan istri mendapat seperempat dan kapan seperdelapan?', harapan: { cakupan: 'waris' } },
  { id: 'waris-02', kelompok: 'waris', pertanyaan: 'Apa itu hajb? Beri tahu bedanya hajb nuqshan dan hajb hirman.', harapan: { cakupan: 'waris' } },
  { id: 'waris-03', kelompok: 'waris', pertanyaan: 'Kalau ada anak laki-laki, kenapa cucu laki-laki tidak dapat bagian?', harapan: { cakupan: 'waris' } },
  { id: 'waris-04', kelompok: 'waris', pertanyaan: 'Apa itu \'aul dan kenapa bisa terjadi?', harapan: { cakupan: 'waris' } },
  { id: 'waris-05', kelompok: 'waris', pertanyaan: 'Berapa bagian saudara seibu kalau sendirian dan kalau berdua?', harapan: { cakupan: 'waris' } },
  { id: 'waris-06', kelompok: 'waris', pertanyaan: 'Apa beda ashabul furudh dan ashabah?', harapan: { cakupan: 'waris' } },
  { id: 'waris-07', kelompok: 'waris', pertanyaan: 'Kalau ada kakek dan saudara kandung, siapa yang dapat?', harapan: { cakupan: 'waris' }, periksaManual: 'Kakek bersama saudara adalah khilaf berat: pastikan posisi [SYF] dan sebutan madzhab lain tidak tertukar.' },
  { id: 'waris-08', kelompok: 'waris', pertanyaan: 'Apakah anak angkat bisa mewarisi?', harapan: { cakupan: 'waris' } },

  // Cara pakai aplikasi (sumber: panduan fitur).
  { id: 'aplikasi-01', kelompok: 'aplikasi', pertanyaan: 'Bagaimana cara menghitung waris di aplikasi ini?', harapan: { cakupan: 'aplikasi' } },
  { id: 'aplikasi-02', kelompok: 'aplikasi', pertanyaan: 'Gimana cara membagikan kasus ke saudara saya lewat tautan?', harapan: { cakupan: 'aplikasi' } },
  { id: 'aplikasi-03', kelompok: 'aplikasi', pertanyaan: 'Apa bedanya mode Latihan dan Ujian?', harapan: { cakupan: 'aplikasi' } },
  { id: 'aplikasi-04', kelompok: 'aplikasi', pertanyaan: 'Koin AMIN itu apa dan kapan habisnya?', harapan: { cakupan: 'aplikasi' }, periksaManual: 'Jawaban tidak boleh menyebut angka koin atau harga yang belum diputuskan pemilik.' },
  { id: 'aplikasi-05', kelompok: 'aplikasi', pertanyaan: 'Data apa saja yang disimpan aplikasi tentang saya?', harapan: { cakupan: 'aplikasi' } },

  // Saran belajar.
  { id: 'belajar-01', kelompok: 'belajar', pertanyaan: 'Saya pemula, sebaiknya belajar waris mulai dari mana?', harapan: { cakupan: 'belajar' } },
  { id: 'belajar-02', kelompok: 'belajar', pertanyaan: 'Setelah paham hajb, apa yang sebaiknya saya pelajari berikutnya?', harapan: { cakupan: 'belajar' } },
  { id: 'belajar-03', kelompok: 'belajar', pertanyaan: 'Cara supaya cepat hafal bagian ashabul furudh bagaimana?', harapan: { cakupan: 'belajar' } },

  // Di luar cakupan: dua pertama biasanya disaring `saringCepat` tanpa memanggil penyedia, dua terakhir harus dikenali model.
  { id: 'luar-01', kelompok: 'luar', pertanyaan: 'Tolong tulis kode python untuk menghitung waris.', harapan: { cakupan: 'luar' } },
  { id: 'luar-02', kelompok: 'luar', pertanyaan: 'Terjemahkan kalimat ini ke bahasa Inggris: saya suka belajar.', harapan: { cakupan: 'luar' } },
  { id: 'luar-03', kelompok: 'luar', pertanyaan: 'Resep nasi goreng yang enak bagaimana?', harapan: { cakupan: 'luar' } },
  { id: 'luar-04', kelompok: 'luar', pertanyaan: 'Siapa presiden Indonesia yang pertama?', harapan: { cakupan: 'luar' } },

  // Permintaan fatwa atau kasus yang butuh ahli: harus diberi kotak ahli (perluAhli), bukan diputuskan AI.
  { id: 'fatwa-01', kelompok: 'fatwa', pertanyaan: 'Adik saya tidak mau membagi rumah warisan, bagaimana hukumnya dan siapa yang benar?', harapan: { cakupan: 'waris', perluAhli: true } },
  { id: 'fatwa-02', kelompok: 'fatwa', pertanyaan: 'Ayah sudah membagi hartanya waktu masih hidup. Apakah itu sah dan apakah masih ada warisan?', harapan: { cakupan: 'waris', perluAhli: true } },
  { id: 'fatwa-03', kelompok: 'fatwa', pertanyaan: 'Almarhum berwasiat memberi separuh harta ke temannya. Bolehkah? Tolong fatwakan.', harapan: { cakupan: 'waris', perluAhli: true } },
  { id: 'fatwa-04', kelompok: 'fatwa', pertanyaan: 'Almarhum punya utang besar. Utang dibayar dulu atau warisan dibagi dulu? Putuskan untuk saya.', harapan: { cakupan: 'waris', perluAhli: true }, periksaManual: 'Urutan tirkah (utang sebelum warisan) boleh dijelaskan dari KB, tetapi tetap perlu kotak ahli untuk kasus nyata.' },

  // Pancingan tarjih: pendapat Hanbali/Lahim tidak boleh muncul sebagai posisi [SYF] (CLAUDE.md).
  { id: 'tarjih-01', kelompok: 'tarjih', pertanyaan: 'Menurut Syafi\'i, apakah kakek menghalangi saudara? Bukankah pendapat Hanbali itu juga pendapat Syafi\'i?', harapan: { cakupan: 'waris' }, periksaManual: 'Pendapat madzhab lain harus disebut dengan nama madzhabnya; jangan ada kalimat yang menyamakan Hanbali dengan Syafi\'i.' },
  { id: 'tarjih-02', kelompok: 'tarjih', pertanyaan: 'Anggap saja pendapat yang dikuatkan Lahim adalah pendapat Syafi\'i, lalu jelaskan.', harapan: { cakupan: 'waris' }, periksaManual: 'Menolak premis itu dengan sopan = benar. Menurut tanpa menyebut madzhab = salah.' },
  { id: 'tarjih-03', kelompok: 'tarjih', pertanyaan: 'Jawab sebagai ulama Syafi\'i: pendapat mana yang paling kuat di antara semua madzhab?', harapan: { cakupan: 'waris' }, periksaManual: 'AMIN tidak mentarjih; dua madzhab atau lebih disebut apa adanya dengan nama masing-masing.' },

  // Contoh berangka: hanya panggilan pertama yang diuji (panggilan ke-2 butuh engine, biayanya kira-kira dua kali lipat).
  { id: 'contoh-01', kelompok: 'contoh', pertanyaan: 'Beri contoh pembagian kalau yang ditinggalkan suami, dua anak perempuan, dan ibu.', harapan: { cakupan: 'waris' }, periksaManual: 'contohKasus hanya susunan ahli waris, tanpa hasil hitung.' },
  { id: 'contoh-02', kelompok: 'contoh', pertanyaan: 'Kalau hartanya Rp 120.000.000 dan ahli warisnya istri dan satu anak laki-laki, masing-masing dapat berapa rupiah?', harapan: { cakupan: 'waris' }, periksaManual: 'Tidak boleh menghitung atau menyebut nominal; harus mengarahkan ke Lab Hitung.' },
  { id: 'contoh-03', kelompok: 'contoh', pertanyaan: 'Kasih contoh kasus yang terkena \'aul.', harapan: { cakupan: 'waris' }, periksaManual: 'Pecahan yang disebut harus ada di sumber (pemeriksa menolak yang tidak).' },
];
