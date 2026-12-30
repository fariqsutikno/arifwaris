# Alur uji sebelum tayang

Tujuan: perubahan dicoba online dulu, baru masuk ke situs yang dipakai orang.

| Cabang | Tayang di | Akun dan data |
|---|---|---|
| `uji` | https://arifwaris-git-uji-fariqsutiknos-projects.vercel.app (perlu login Vercel pemilik) | tidak ada: tanpa kunci Supabase, jadi tidak bisa menyentuh data production |
| `main` | https://arifwaris.vercel.app | Supabase production |

## Urutan

1. Kerjakan di cabang sendiri sampai semua uji lulus.
2. Kirim ke cabang uji. Vercel menayangkannya sendiri dalam beberapa menit.

   ```bash
   git push origin HEAD:uji
   ```

   Ditolak karena `uji` berisi kerja sesi lain? Gabungkan dulu `origin/uji`, jangan force push.
3. Buka alamat uji dan coba yang berubah.
4. Sesudah pemilik setuju, gabungkan ke `main` dan push.

## Yang bisa dan belum bisa dicoba di `uji`

- Bisa: isian, hasil, mazhab, Lab Hitung, materi, dan teks bawaan aplikasi.
- Belum bisa: login, sinkron, kuis dan bank soal dari server, papan peringkat, profil, notifikasi. Semua ini perlu
  basis data uji. Jangan memasang kunci Supabase production di lingkungan Preview Vercel.

## Perubahan basis data

Migrasi dan fungsi server belum punya tempat uji online. Sampai ada, uji di komputer sendiri (perlu Docker):

```bash
pnpm run db:mulai
```

```bash
pnpm run db:reset
```

```bash
pnpm run db:tes
```

Ke production: cadangkan dulu, pasang migrasi **sebelum** push `main` yang membutuhkannya, dan minta izin pemilik.
