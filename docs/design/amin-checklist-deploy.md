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
- [ ] Konstanta sementara ditetapkan F6: `TOKEN_PER_KOIN`, `JATAH_HARIAN`, `BATAS_PERMINTAAN_HARIAN` (100), `BATAS_GRATIS_BER_AI_HARIAN` (10, keputusan pemilik), `TOKEN_KELUAR_MAKS`.
- [ ] Migrasi pencarian `20261203000001`-`0004` terpasang (BM25, kolom `akar`, `pertanyaan_contoh`, fitur `amin_kata_kunci`), lalu `pnpm amin:kb --upsert --ya` ULANG supaya `akar` dan `pertanyaan_contoh` terisi; `pnpm amin:ukur-kb` melaporkan recall@5 (lihat `amin-pencarian-ukur.md`). Opsional: `pnpm amin:pertanyaan-contoh` (butuh `AMIN_PENYEDIA`) menggantikan draf Claude.
- [ ] Migrasi `20261202000001_amin_perbaikan_review.sql` terpasang (cari_kb OR+IDF, kolom `pemakaian_ai.gratis`); `pnpm db:tes:kb` lulus terhadap KB nyata sesudah `pnpm amin:kb --upsert`.

## Uji curl sesudah deploy (token pengguna uji)
- [ ] Tanpa token → 401. Badannya bisa dari gateway Supabase (bukan JSON fungsi); klien memetakan status 401 ke `BELUM_MASUK`.
- [ ] `idPercakapan` milik orang lain → percakapan baru, riwayat orang lain tidak muncul di prompt.
- [ ] Dua permintaan serentak dengan saldo 1 → satu jawaban, satu `KOIN_HABIS` (402).
- [ ] Badan > 32 KB → 400 `TIDAK_SAH` (juga bila tanpa header content-length).
- [ ] Kartu dengan `peran` nama orang → 400; pertanyaan "tulis kode python" → `luar_cakupan` tanpa memotong koin.
- [ ] Penyedia dimatikan (secret salah) → 502 `GAGAL_AI`, saldo tak berkurang.
- [ ] Setelah 100 permintaan sehari → 429.

## Urutan konten
- [ ] Konten `teks_edukasi` `ahli_waris.*` SUDAH TERBIT sebelum AMIN dipakai. Server memakai label itu (ditambah "Kerabat") sebagai himpunan `peran` sah di kartu kasus; bila belum terbit, semua kartu kasus ditolak 400 `TIDAK_SAH`.

## Uji curl tambahan dari review
- [ ] Preflight: `curl -i -X OPTIONS <url>/functions/v1/amin -H 'Origin: <AMIN_ORIGIN>' -H 'Access-Control-Request-Method: POST'` → 204 dengan `Access-Control-Allow-Origin` = `AMIN_ORIGIN` (bukan `*`).
- [ ] Pertanyaan alami ("Berapa bagian istri kalau ada anak?") di luar layar Hasil → jawaban dengan dalil (bukan "belum ada di materi kami"). SQL: `select count(*) from cari_kb('Berapa bagian istri kalau ada anak?', 6, 'SYF')` > 0.
- [ ] Dua permintaan serentak dengan saldo 1 → satu jawaban, satu `KOIN_HABIS` (402).
- [ ] Badan besar tanpa content-length (chunked, > 32 KB) → 400 `TIDAK_SAH`.
- [ ] Kunci penyedia sengaja salah → 502 `GAGAL_AI` dan saldo kembali (mutasi `pakai` −1 lalu `koreksi` +1).
- [ ] `select count(*) from entri_konten e where e.jenis = 'teks_edukasi' and e.slug like 'ahli_waris.%' and e.revisi_terbit_id is not null` ≥ 23.
- [ ] Log fungsi (dasbor Supabase) tidak memuat isi pertanyaan/jawaban atau kunci penyedia; hanya nama model, status HTTP, dan pesan galat umum.
- [ ] Setelah 10 permintaan gratis-ber-AI sehari (mis. "luar" berulang), permintaan berikutnya yang memakai AI → 429; kalimat tetap (penyaring) tetap dilayani.
