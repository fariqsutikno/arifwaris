# Spec singkat: persetujuan PDP (T019 · SEC-012, SEC-013, SEC-018)

Tujuan: tidak ada data pribadi yang keluar dari perangkat sebelum ada catatan persetujuan yang sesuai. Tanpa akun, semua tetap jalan seperti sekarang.

## 1. Dialog persetujuan + gerbang usia (SEC-012)
- `DialogPersetujuan.tsx`: tambah satu centang wajib "Saya berusia 18 tahun ke atas, atau mendapat izin orang tua/wali." (pilihan pemilik 2026-12-13). Tombol Setuju tetap aktif; kalau belum dicentang, tekan Setuju menampilkan pesan di bawah centang (audit UX: tombol tidak dinonaktifkan).
- Setuju menulis dua catatan: `kebijakan_privasi` (versi berlaku) dan `usia_18` (true, versi yang sama).
- `perluSetujuKebijakan` juga mengembalikan true bila `usia_18` belum ada, sehingga akun lama ikut ditanya sekali.
- Teks lewat `t()`/diksi, tidak hardcode.

## 2. Tidak ada sinkron sebelum setuju (SEC-013)
- `Aplikasi.tsx`: urutannya jadi sesi → baca persetujuan → **baru** `mulaiSinkron`. Pisahkan `mulaiSinkron` menjadi `bacaSesi()` dan `sinkronkan()` di `sinkron.ts`, atau beri `mulaiSinkron` argumen `bolehKirim`. Pilih yang diff-nya paling kecil.
- Galat baca persetujuan **tidak boleh ditelan menjadi "boleh"**. Galat berarti jangan sinkron dulu, data tetap di perangkat, lalu coba lagi saat muat berikutnya.
- Sampai setuju, antrean kirim tidak dikirim; `pasangPengirim` belum dipasang.
- Menolak (keluar) membiarkan data lokal tetap utuh.
- Di Profil: sakelar "Simpan riwayat kasus di akun" (bawaan nyala, karena sudah disetujui lewat kebijakan). Kalau dimatikan, `riwayat_hitung` tidak diantrekan. Bagikan kasus tetap jalan karena itu aksi eksplisit pengguna.
- Satu kalimat anjuran di form nama orang (wizard), cukup sekali: "Boleh pakai nama samaran."

## 3. Push tercatat (SEC-012)
- Saat izin push diberikan atau dicabut, tulis `aturPersetujuan('push', bolehPush, versi)` sebelum langganan disimpan atau dihapus.
- `kelas_berbagi_nilai`: belum ada fitur kelas. Biarkan, dan tulis komentar di tempat jenis persetujuan didefinisikan (lihat memori kebijakan Kelas).

## 4. AMIN tidak mengirim teks sebelum setuju (SEC-018)
- Sebelum pertanyaan pertama, kalau `ai_konteks` belum disetujui, tampilkan dialog persetujuan AMIN yang menyebut penyedia di luar negeri dan "Jangan tulis nama asli atau nominal sungguhan." Tanpa setuju, kotak pertanyaan tetap tampil tetapi kirim tidak terjadi (pesan menjelaskan alasannya).
- Persetujuan AMIN yang sudah ada sekarang hanya menahan isi kartu (`pangkasKartu`); perluas ke `pertanyaan` dan `kutipan` (alur.ts:128, logika.ts:104-107). Satu pintu: fungsi yang membangun payload menolak kirim tanpa persetujuan. Ini dicek di klien **dan** di edge function (header atau kolom persetujuan dibaca server dari tabel, bukan dari klaim klien).
- Peringatan statis di bawah kotak pertanyaan: "Jangan tulis nama asli atau nominal sungguhan."
- Penyamaran otomatis (deteksi nama) tidak dikerjakan sekarang; catat sebagai tugas lanjut kalau dibutuhkan.

## Di luar spec ini
- Retensi data dan teks Kebijakan Privasi adalah milik pemilik. Kalau teks kebijakan perlu menyebut sakelar riwayat dan usia, buat tugas 👤.
- Migrasi DB tidak diperlukan: `usia_18` dan `push` sudah ada di CHECK `persetujuan_jenis_check`.

## Cek selesai
- Uji: tamu mengisi kasus → masuk → sebelum Setuju, tidak ada request ke `riwayat_hitung`/`kasus_dibagikan` (tiru repo, hitung panggilan).
- Uji: galat baca persetujuan → tidak sinkron.
- Uji: AMIN tanpa `ai_konteks` → payload tidak dibangun.
- Uji: centang usia kosong → tidak ada catatan yang ditulis.
