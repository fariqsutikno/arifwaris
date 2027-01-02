# Rancangan: soal ujian teori hanya di server

Lanjutan `2026-12-31-ujian-dijaga-server-design.md`. Tabel `soal_ujian` memakai rancangan 2026-12-24 bagian 6.3 dan 7.
Berlaku untuk **kuis sifat `ujian`**. Tryout dan latihan tetap memakai kuis biasa yang kuncinya terbuka.

**Soal hitung tidak termasuk.** Kasusnya harus terlihat, dan Lab Hitung menghitung kasus apa pun, jadi menyembunyikan tabel kuncinya
tidak menambah keamanan. Penilaiannya sudah di server.

## Aturan
| Hal | Nilai |
|---|---|
| Isi bank | 90 soal, 6 per modul: 2 dasar, 3 menengah, 1 sulit; empat pilihan |
| Satu ujian modul | 5 soal dari modul itu |
| Ujian campuran | jumlah yang dipilih (5/10/20) dari modul yang dipilih, terbagi serata mungkin |
| Yang memilih soal | server; mendahulukan yang paling jarang keluar untuk orang itu, lalu acak |
| Waktu | 60 detik per soal |
| Urutan pilihan | diacak per sesi, tetap sama saat dimuat ulang |
| Hasil | jumlah benar, predikat, dan pelajaran yang perlu diulang dengan tautannya. Soal mana yang salah, jawaban tepat, dan pembahasan TIDAK ditampilkan |
| Mengulang | satu bab sekali sehari, dan ujian campuran sekali sehari apa pun pilihan babnya; ditolak `BARU_BESOK` 409. Hari berganti pukul 00.00 WIB untuk semua orang, bukan menurut zona profil. Tryout bebas |
| Soal kurang | `SOAL_BELUM_CUKUP` 409; layar menawarkan tryout |
| Soal dinonaktifkan | tidak dipilih lagi; sesi yang sudah berjalan tetap dinilai |

## Data
`soal_ujian (kode text pk, modul 1–15, pelajaran text slug, tingkat, isi jsonb SoalKuis, aktif boolean, diubah_pada)`. RLS nyala tanpa kebijakan,
semua hak anon dan authenticated dicabut; hanya service role. Bentuk `isi` = `SoalKuis` di `packages/content` (diperiksa `bacaIsi('soal_kuis')`).
Kode: `U-<modul>-<urut>`.

`sesi_ujian` + kolom `rahasia boolean not null default false`. Karena `hasil` per soal bisa dipakai menebak kunci, pengguna tidak lagi membaca
tabel `sesi_ujian` langsung (kebijakan dan hak select dicabut; aplikasi sudah lewat fungsi). `unduh_data_saya` memuat sesi tanpa `hasil` per soal
bila `rahasia`, diganti jumlah benar. Tidak ada baris `jawaban_kuis` atau `log_kegiatan` yang memuat benar/salah per soal rahasia.

## Kontrak `ujian-latihan`
`mulai` untuk kuis sifat `ujian`: `{aksi:'mulai', id, sifat:'ujian', jenis:'kuis', kodePaket, modul: number[], jumlah: number}` (tanpa `soal`). Kuis sifat
`ujian` dengan `soal` ditolak `BENTUK_TIDAK_SAH`. `modul` 1–15 unik; `jumlah` 5, 10, atau 20.

Tambahan di `SesiUjian`:
```ts
rahasia: boolean;
/** Hanya sesi rahasia yang masih terbuka. */
soalTampil: Array<{ kode: string; pertanyaan: Potongan[]; pilihan: Array<{ kode: string; isi: Potongan[] }> }> | null;
/** Hanya sesi rahasia yang sudah dinilai; `hasil` selalu null untuk sesi rahasia. */
ringkasanHasil: { benar: number; total: number; pelajaranUlang: string[] } | null;
```
Balasan mana pun tidak boleh memuat kunci, pembahasan, alasan pilihan, atau benar/salah per soal, termasuk pesan galat dan log.

## Soal
Berkas asli di `.ujian/modul-01.md` sampai `.ujian/modul-15.md` (diabaikan git karena repo publik), memakai blok ```` ```soal ```` yang sama dengan
`konten/materi`. Tepat sebelum tiap blok ada baris `<!-- pelajaran: <nama berkas pelajaran tanpa .md> -->`. Impor: `scripts/impor-soal-ujian.ts` memeriksa bentuk dan membuat SQL.
Contoh format yang boleh masuk repo hanya soal karangan yang tidak dipakai. Soal sementara; ditinjau tim lewat berkas tabel.
