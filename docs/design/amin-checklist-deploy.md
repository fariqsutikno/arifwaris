# Checklist pra-deploy fungsi `amin` (dari review Opus PR #72)

Deploy produksi hanya oleh pemilik, per langkah, sesudah F6 dan syarat spec bagian 12 (kebijakan privasi menyebut penyedia AI).

## Berkas dan migrasi
- [ ] `pnpm fungsi:bundel` dijalankan sesudah perubahan terakhir (membangun `supabase/functions/amin/amin.js`, di-gitignore).
- [ ] `deno check supabase/functions/amin/index.ts` bersih (Deno tidak ada di mesin pengembangan agen; `index.ts` baru dicek sintaksnya).
- [ ] Migrasi `20261130000001_amin.sql` terpasang (termasuk `kembalikan_koin` dan `pesan_amin.pada default clock_timestamp()`); `pnpm db:reset && pnpm db:tes` lulus; `pnpm db:tes:serentak` lulus.
  Bila migrasi sudah telanjur diterapkan di sebuah database sebelum perubahan ini, buat migrasi baru untuk dua perubahan itu.
- [ ] `pnpm amin:kb --upsert` (tujuan produksi dengan `--ya`) mengisi `kb_potongan`; ulangi tiap KB berubah.

## Secret dan konfigurasi
- [ ] `supabase secrets set AMIN_PENYEDIA='[...]'` (bentuk di `supabase/functions/amin/.env.example`; Gemini gratis ditolak).
- [ ] `AMIN_ORIGIN` = asal web produksi (bukan `*`).
- [ ] `config.toml`: JANGAN `verify_jwt = false` untuk `amin` (sesi diperiksa fungsi dan gateway).
- [ ] Konten `teks_edukasi` `ahli_waris.*` terbit (dipakai sebagai himpunan label `peran` kartu; kosong = semua kartu kasus ditolak 400).
- [ ] Konstanta sementara ditetapkan F6: `TOKEN_PER_KOIN`, `JATAH_HARIAN`, `BATAS_PERMINTAAN_HARIAN`, `TOKEN_KELUAR_MAKS`.

## Uji curl sesudah deploy (token pengguna uji)
- [ ] Tanpa token → 401 `BELUM_MASUK`.
- [ ] `idPercakapan` milik orang lain → percakapan baru, riwayat orang lain tidak muncul di prompt.
- [ ] Dua permintaan serentak dengan saldo 1 → satu jawaban, satu `KOIN_HABIS` (402).
- [ ] Badan > 32 KB → 400 `TIDAK_SAH` (juga bila tanpa header content-length).
- [ ] Kartu dengan `peran` nama orang → 400; pertanyaan "tulis kode python" → `luar_cakupan` tanpa memotong koin.
- [ ] Penyedia dimatikan (secret salah) → 502 `GAGAL_AI`, saldo tak berkurang.
- [ ] Setelah 100 permintaan sehari → 429.

## Urutan konten
- [ ] Konten `teks_edukasi` `ahli_waris.*` SUDAH TERBIT sebelum AMIN dipakai. Server memakai label itu (ditambah "Kerabat") sebagai himpunan `peran` sah di kartu kasus; bila belum terbit, semua kartu kasus ditolak 400 `TIDAK_SAH`.
