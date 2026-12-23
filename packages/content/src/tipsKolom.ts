// Tips kecakapan per kolom tabel latihan (spec 2026-12-13 §9.7): kunci = `idJudul` kolom (sama dengan Q-matriks), isi = konten tim pemilik.
// Kolom tanpa entri tidak menampilkan kotak tips. `modul` = bab latihan yang dituju tautan aksi.
// Entri 'pengali' memakai kalimat contoh dari mockup v2 (tashih, KB bab 10) sampai tim pemilik menggantinya; kolom lain menyusul dari tim pemilik.

export interface TipsKolom { judul: string; teks: string; aksi: string; modul: number }

export const TIPS_KOLOM: Readonly<Record<string, TipsKolom>> = {
  pengali: {
    judul: 'Tips hisab', aksi: 'Latih soal tashih', modul: 7,
    teks: 'Sebelum menulis saham akhir, cek dulu: apakah saham tiap kelompok habis dibagi jumlah orangnya? Kalau tidak, asal masalah perlu dikalikan dulu (tashih).',
  },
};
