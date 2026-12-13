# Spec singkat: mode sesi penelitian (T022 · RIS-001)

Tujuan: peneliti bisa menjalankan uji kegunaan 1-on-1 (P1–P6) di satu perangkat tanpa membuka DevTools. Data peserta sebelumnya tidak terbawa, dan log waktu bisa diunduh. Tanpa server, tanpa akun.

## Pintu masuk
- Rute tersembunyi `#/sesi?p=P3`. Tidak ditautkan dari menu mana pun.
- `p` divalidasi `^P\d{1,2}$`. Selain itu, tampilkan halaman kecil "Kode peserta tidak sah" dan jangan hapus apa pun.

## Saat dibuka
1. Tampilkan konfirmasi: "Mulai sesi P3? Semua data di perangkat ini akan dihapus." Ada tombol Mulai dan Batal. Penghapusan wajib dikonfirmasi karena tak bisa dibatalkan.
2. Mulai menjalankan:
   - keluar akun bila sedang masuk (`repo.akun.keluar()`, tanpa sinkron kirim);
   - `localStorage.clear()`, `sessionStorage.clear()`;
   - hapus semua IndexedDB: `indexedDB.databases?.()`, dengan fallback daftar nama DB yang dipakai app (ambil dari kode, satu konstanta);
   - **cache service worker tidak dihapus** supaya offline tetap jalan.
3. Simpan `arif-waris:sesi = { peserta: 'P3', mulai: Date.now() }` (setelah clear), lalu arahkan ke beranda.

## Selama sesi
- Penanda kecil di pojok bawah, berisi "P3" dan waktu berjalan. Tidak menutupi bar bawah atau kontrol. `aria-hidden`.
- Log ditambahkan ke `arif-waris:sesi-log` (array): `{ t: ms sejak mulai, rute: location.hash, aksi }`. `aksi` ∈ `rute` (hashchange) | `klik` (teks atau aria-label elemen yang diklik, dipangkas 60 karakter). Catat juga pengenal bila ada, tapi **tanpa nilai isian** (nama/nominal yang diketik peserta tidak masuk log).
- Satu pendengar `click` di `document` (capture) dan satu `hashchange`. Keduanya hanya dipasang bila `arif-waris:sesi` ada.

## Mengakhiri
- Ketuk penanda → menu kecil: "Unduh log (CSV)", "Unduh log (JSON)", "Akhiri sesi".
- Unduh memakai Blob + `<a download>`, nama berkas `sesi-P3-YYYYMMDD-HHmm.csv`. Waktu diambil dari perangkat; ini fitur peneliti, bukan engine.
- "Akhiri sesi" melakukan penghapusan yang sama seperti saat mulai, sehingga peserta berikutnya mulai bersih. Ada konfirmasi bila log belum diunduh.

## Batas
- Kira-kira 40–60 baris dalam satu modul `apps/web/src/sesiPenelitian.ts` ditambah satu komponen penanda. Tanpa dependensi baru.
- Momen bingung (catatan manual peneliti) tidak dikerjakan: peneliti mencatatnya dari rekaman.

## Cek selesai
- Uji unit: kode `P3` sah, `x` ditolak; log tidak memuat isi `<input>`; selesai sesi mengosongkan penyimpanan.
- Manual: buka `#/sesi?p=P1`, isi kasus, unduh CSV, akhiri, buka `#/sesi?p=P2` → riwayat kosong.
