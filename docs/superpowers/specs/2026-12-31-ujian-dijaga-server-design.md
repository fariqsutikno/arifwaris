# Rancangan: ujian latihan dijaga server

Berlaku untuk ujian soal hitung (`#/latihan/ujian`) dan kuis teori mode `akhir`. Bukan ujian akhir/sertifikat
(spec 2026-12-24; nama `ujian` dan `soal_ujian` milik spec itu, jadi di sini dipakai `sesi_ujian`).

## Dua sifat: tryout dan ujian (keputusan pemilik 2026-12-31)
| | Tryout | Ujian |
|---|---|---|
| Waktu, satu Kirim, nilai di akhir | ya | ya |
| Layar penuh, deteksi pindah tab, cegah salin | ya | ya |
| Meninggalkan layar lebih dari 3 detik | peringatan saja, jumlahnya tampil di hasil | pelanggaran |
| Penghentian dan penangguhan | tidak | ya |
| Tamu | harus masuk akun | harus masuk akun |
| Saat akun ditangguhkan | tetap bisa | tidak bisa |

Tamu hanya punya Latihan; jalur ujian yang disimpan di perangkat dihapus. Tryout memakai sesi server yang sama (tenggat server), hanya tanpa pelanggaran.
Peringatan tryout dihitung di perangkat dan tidak dikirim ke server (`langgar` tetap khusus ujian). Aturan pelanggaran di bawah hanya untuk ujian.
Pilihan bawaan di dialog: tryout.

## Aturan
| Hal | Nilai |
|---|---|
| Pemegang waktu | server (`now()`), jam perangkat hanya untuk tampilan |
| Sesi terbuka | satu per akun, hitung atau kuis |
| Batas soal | hitung 1–10, 5/10/15 menit per soal; kuis 1–100, durasi dihitung server: 36 dtk/soal, dibulatkan ke 30 dtk, min 30 |
| Tambah 1 menit | hanya saat sisa ≤ 60 dtk, maksimal 10 kali |
| Kelonggaran jaringan | `KELONGGARAN_DETIK` = 15. Kirim lewat dari itu: jawaban kiriman diabaikan, yang dinilai draf terakhir di server |
| Pelanggaran | meninggalkan ujian (tab tersembunyi, jendela kehilangan fokus, keluar layar penuh) lebih dari 3 detik |
| Pelanggaran 1 sampai 4 | peringatan yang menyebut sisa kesempatan, soal tertutup sampai pelajar menekan "Kembali ke ujian" |
| Pelanggaran 5 | ujian dihentikan server, dinilai dari draf terakhir |
| Penangguhan | ujian dihentikan → tidak bisa memulai ujian baru: pertama 12 jam, kedua 1 hari, ketiga 3 hari, keempat dan seterusnya 7 hari, dihitung dari penghentian dalam 30 hari terakhir. Hanya mode ujian; belajar, latihan, dan Lab tetap terbuka |
| Keluar halaman / tutup tab, lalu kembali | lebih dari 10 detik = satu pelanggaran, dihitung saat kembali. Muat ulang cepat dan perangkat mati mendadak tidak dihitung; waktunya jalan terus |

Menyalin, klik kanan, dan mencetak dicegah di layar ujian. Medan isian tetap bisa dipakai papan ketik dan pembaca layar.
Browser tanpa Fullscreen API (iPhone): layar penuh dilewati, deteksi tab tetap jalan.
Pelanggaran hanya dihitung kalau pelajar sudah menyetujui aturan di layar pembuka. Dialog milik aplikasi sendiri dan papan ketik HP bukan pelanggaran.

## Batas yang diakui
HP kedua dan orang di sebelah tidak terdeteksi. Klien yang dimodifikasi bisa tidak melaporkan pelanggaran. Mesin hitung dan kunci kuis
ada di aplikasi, jadi ini penjaga untuk latihan, bukan untuk sertifikat.

## Kontrak edge function `ujian-latihan` (POST, wajib masuk)
Badan: `{aksi, ...}`. Galat: `{galat: KODE}` seperti `catat-percobaan`.

```ts
type SoalSesi = { kode: string; idSesiSoal: string; revisiSoal: string | null }   // hitung
type SesiUjian = {
  id: string; sifat: 'tryout' | 'ujian'; jenis: 'hitung' | 'kuis'; kodePaket: string | null; modulTerkunci: number | null;
  soal: SoalSesi[];                 // kuis: idSesiSoal = '' dan revisiSoal = null
  jawaban: Record<string, unknown>; // kode → draf (hitung: {isian, jangkar} | {gharqa}; kuis: kode pilihan)
  mulaiPada: string; batasPada: string; kaliTambah: number; pelanggaran: number;
  selesaiPada: string | null; alasanSelesai: 'dikirim' | 'waktu' | 'dihentikan' | null;
  hasil: Record<string, { benarSemua: boolean; benar: number; total: number }> | null;
};
type Balasan = { sekarang: string; sesi: SesiUjian | null; ditangguhkanSampai: string | null };
```

| aksi | masukan | perilaku |
|---|---|---|
| `keadaan` | – | sesi terbuka, atau sesi terakhir yang selesai ≤ 24 jam. Sesi terbuka yang lewat batas + kelonggaran ditutup dan dinilai dulu |
| `mulai` | `id, sifat, jenis, soal, menitPerSoal?, kodePaket?, modulTerkunci?` | idempoten per `id`. `DITANGGUHKAN` 403, hanya sifat ujian (badan juga memuat `ditangguhkanSampai`), `SESI_MASIH_BERJALAN` 409, `SOAL_TIDAK_DIDUKUNG` 400 |
| `simpan` | `id, jawaban` | mengganti draf sebagian (digabung per kode), hanya sebelum batas + kelonggaran. Soal gharqa: keputusan yang sudah tersimpan tidak bisa diganti (`KEPUTUSAN_TERKUNCI` 409) |
| `tambah` | `id, urutan` | `urutan` = kaliTambah yang diharapkan sesudahnya; pengulangan tidak menambah dua kali |
| `langgar` | `id, idKejadian, jenis: 'tab'\|'fokus'\|'layar', detik` | idempoten per `idKejadian`; yang kelima menutup, menilai, dan menangguhkan. Sesi tryout: `BUKAN_UJIAN` 400 |
| `kirim` | `id, jawaban` | menutup dan menilai sekali; ulangan membalas hasil yang sama |

Penilaian memakai penilai yang ada (`nilaiKiriman`, `nilaiKuis`). Menutup sesi hitung mencatat `buka` dan `kirim` mode `ujian` per soal lewat
`catat_percobaan`; kuis mengisi `sesi_kuis`, `jawaban_kuis`, `log_kegiatan`; lalu capaian diperbarui. Karena itu klien TIDAK lagi mengirim
kejadian ujian lewat `catat-percobaan`, dan fungsi itu menolak mode `ujian` dan sesi kuis `akhir` (`UJIAN_LEWAT_SESI` 400).
Pencatatan yang gagal tidak boleh membuat nilai hilang: penutupan ditandai lebih dulu dengan kunci baris, pencatatan aman diulang (id kejadian
diturunkan tetap dari id sesi + kode).

## Basis data
`sesi_ujian` dan `pelanggaran_ujian`: RLS nyala, pengguna hanya membaca miliknya, ditulis hanya service role. Aturan waktu, pelanggaran, dan
penangguhan hidup di fungsi SQL `security definer` yang mengunci baris (`for update`), execute dicabut dari anon dan authenticated.
Ikut hapus akun (cascade), unduh data, dan pembersihan retensi yang ada.

## Sesudah ini
Pemilik meminta celah kunci jawaban ditutup berikutnya: soal dan kunci hanya di server (dasarnya spec 2026-12-24 bagian 6 dan 7).
