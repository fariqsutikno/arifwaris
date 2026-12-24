# Langkah deploy branch qa-v2-perbaikan

Disusun 2026-12-23 dari isi repo; keadaan produksi **tidak dibaca**. Semua langkah dijalankan pemilik atau atas izin pemilik.
👤 = hanya pemilik (rahasia, dasbor, keputusan isi).

**Urutan: cadangan → 14 migrasi → edge function → pelajaran 5-1b → web dan admin → diksi → materi → jadwal.**
Setiap tahap punya pemeriksaan. Bila gagal, berhenti di situ dan pakai "Mundur" tahap itu.

## Jangan `supabase db push`

Sebagian migrasi lama tercatat di produksi dengan nomor lain (contoh `xp_soal_bank`: 20261213235421 di produksi, 20261213000006 di repo).
Bagi CLI, migrasi itu tampak belum diterapkan, jadi `db push` (juga dengan `--include-all`) bisa menjalankannya ulang.
Jangan pula memakai alat `apply_migration` (MCP/dasbor) untuk 14 berkas ini: alat itu memberi nomor versi baru dan menambah selisih yang sama.
Di bawah, tiap berkas dijalankan langsung lalu nomornya dicatat dengan `migration repair`, yang hanya menulis riwayat dan tidak menjalankan SQL.

## 0. Persiapan

1. 👤 Setel `TANGGAL_BERLAKU_KEBIJAKAN` di `apps/web/src/akun/identitasKebijakan.ts` ke tanggal deploy (T321).
2. 👤 Gabungkan branch ke `main` di lokal, **jangan push dulu**. Bila Vercel memasang otomatis dari `main`, push berarti web terpasang sebelum databasenya siap.
3. Pilih waktu sepi, bukan Senin 08.00–10.00 (kabar pekan) atau 15.30–20.00 (pengingat streak).
4. 👤 Siapkan alamat database (Dashboard > Connect, sambungan langsung atau *session pooler* port 5432). Ketik tanpa tersimpan di riwayat shell:

```bash
cd "<folder repo>"
read -rs DB_URL && export DB_URL
psql "$DB_URL" -Atc "select current_user, version()"
```

5. Cadangan di luar repo (berisi data pribadi; hapus bila sudah tidak perlu). `bank_soal` dikecualikan karena besar dan tidak disentuh.

```bash
export CAD="$HOME/cadangan-waris-$(date +%Y%m%d-%H%M)"; mkdir -m 700 "$CAD"
npx supabase db dump --db-url "$DB_URL" -s public -f "$CAD/skema.sql"
npx supabase db dump --db-url "$DB_URL" -s public --data-only --use-copy -x public.bank_soal -f "$CAD/data.sql"
psql "$DB_URL" -At -o "$CAD/fungsi-lama.sql" -c "select pg_get_functiondef(p.oid) || ';' from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('atur_persetujuan','hari_aktif','kandidat_push','pekan_saya','pekan_saya_pada','baca_kasus_dibagikan','tolak_data_lebih_lama')"
ls -l "$CAD"; grep -c 'CREATE OR REPLACE FUNCTION' "$CAD/fungsi-lama.sql"
```

Harus: tiga berkas tidak kosong, angka terakhir **7**. Cek juga cadangan harian di dasbor.

6. Pemeriksaan awal, hanya membaca:

```bash
psql "$DB_URL" -c "select version, name from supabase_migrations.schema_migrations order by version desc limit 30"
psql "$DB_URL" -x -c "select
  to_regclass('public.jawaban_kuis') is not null as ada_kuis_server,
  to_regclass('public.lencana_didapat') is not null as ada_lencana,
  to_regprocedure('public.pekan_saya()') is not null as ada_pekan_saya,
  exists (select 1 from information_schema.columns where table_schema='public' and table_name='profil' and column_name='publik') as ada_profil_publik,
  to_regclass('public.versi_kebijakan_terbit') is null as v10_belum,
  to_regprocedure('public.daftar_perangkat_saya()') is null as v09_belum,
  to_regprocedure('public.hapus_data_kedaluwarsa()') is null as v08_belum,
  to_regprocedure('public.cegah_admin_cabut_diri()') is null as v02_belum,
  not exists (select 1 from information_schema.columns where table_schema='public' and table_name='jawaban_kuis' and column_name='kode_pilihan') as v14_belum"
```

Harus: semua `t`. Cocokkan juga **nama** (bukan nomor) migrasi lama sampai `search_path_nama_terlarang` dengan `ls supabase/migrations`.
Bila ada nama yang benar-benar tidak ada, atau ada `*_belum` bernilai `f`, berhenti: sebagian sudah atau belum terpasang dan urutan ini tidak berlaku.

7. Hentikan jadwal push sementara, supaya fungsi lama tidak mengirim kalimat rusak dari data baru:

```bash
psql "$DB_URL" -c "select jobid, jobname, schedule from cron.job"
psql "$DB_URL" -c "select cron.unschedule('kirim-push')"   # lewati bila jadwalnya memang belum ada
```

## 1. Empat belas migrasi, satu per satu

Fungsi bantu. `-1` membungkus tiap berkas dalam satu transaksi (wajib untuk 20261223000002), jadi berkas yang gagal tidak meninggalkan sisa:

```bash
terapkan() {
  local berkas; berkas=$(ls supabase/migrations/"$1"_*.sql) || return 1
  psql "$DB_URL" -1 -v ON_ERROR_STOP=1 -f "$berkas" \
    && npx supabase migration repair --status applied "$1" --db-url "$DB_URL"
}
```

Panggil satu, jalankan pemeriksaannya, baru lanjut. Bila `psql` berhasil tetapi `repair` gagal, ulangi **hanya** perintah `repair`.

| # | Perintah | Isi | Pemeriksaan (`psql "$DB_URL" -Atc "…"`) | Harus |
|---|---|---|---|---|
| 1 | `terapkan 20261221000001` | persetujuan tidak berganda, hak tabel diketatkan | `select has_table_privilege('authenticated','profil','truncate')` | `f` |
| 2 | `terapkan 20261221000002` | admin tak mencabut perannya sendiri | `select count(*) from pg_trigger where tgname='cegah_admin_cabut_diri'` | `1` |
| 3 | `terapkan 20261221000003` | celah pindah baris ditutup | `select prosrc like '%memindahkan%' from pg_proc where proname='cegah_admin_cabut_diri'` | `t` |
| 4 | `terapkan 20261221000004` | hari aktif hanya dari periksa/kirim | `select count(*) >= 0 from hari_aktif(null)` | `t` |
| 5 | `terapkan 20261221000005` | push: ringkasan pekan | `select count(*) >= 0 from kandidat_push(now())` | `t` |
| 6 | `terapkan 20261221000006` | hari belajar pekan lalu | `select has_function_privilege('authenticated','pekan_saya()','execute'), has_function_privilege('anon','pekan_saya()','execute')` | `t\|f` |
| 7 | `terapkan 20261221000007` | pengingat sebelum Maghrib, jeda 7 hari | `select count(push_jeda_sampai) from profil` lalu `select count(*) >= 0 from kandidat_push(now())` | `0`, `t` |
| 8 | `terapkan 20261221000008` | retensi dan batas baris | `select baca_kasus_dibagikan('tidak-ada-slug-ini')` | `{"status": "tidak_ada"}` |
| 9 | `terapkan 20261221000009` | daftar perangkat masuk | `select count(*) from daftar_perangkat_saya()` | `0` tanpa galat hak akses |
| 10 | `terapkan 20261221000010` | versi kebijakan 9, arsip persetujuan | `select versi from versi_kebijakan_terbit` | `9` |
| 11 | `terapkan 20261221000011` | arsip 5 tahun | `select prosrc like '%arsip_persetujuan%' from pg_proc where proname='hapus_data_kedaluwarsa'` | `t` |
| 12 | `terapkan 20261223000001` | terbaru menang memakai jam server | `select count(*) from pg_trigger where tgname='jam_server_saat_tambah'` | `4` |
| 13 | `terapkan 20261223000002` | jawaban kuis menjadi kode pilihan | lihat di bawah | |
| 14 | `terapkan 20261223000003` | 5-1 lama dihitung juga untuk 5-1b | lihat di bawah | `0` |

Pemeriksaan 13 (angka pertama harus `4`: pemicu aktif lagi di empat tabel; angka kedua boleh lebih dari 0, yaitu soal di luar pelajaran yang dikonversi web saat dibaca):

```bash
psql "$DB_URL" -Atc "select count(*) from pg_trigger where tgname='terbaru_menang' and tgenabled='O'"
psql "$DB_URL" -Atc "select count(*) from progres_latihan where jenis='kuis' and jsonb_typeof(jawaban_terakhir)='number'"
```

Pemeriksaan 14:

```bash
psql "$DB_URL" -Atc "select count(*) from progres_belajar a where pelajaran_slug='5-1-hajb' and selesai and not exists (select 1 from progres_belajar b where b.user_id=a.user_id and b.pelajaran_slug='5-1b-hajb-hirman')"
```

Penutup: `psql "$DB_URL" -Atc "select version from supabase_migrations.schema_migrations where version >= '20261221' order by 1"` menampilkan tepat 14 nomor.
**Jangan** menjalankan pgTAP (`db:tes`) ke produksi; itu untuk DB lokal.

Web lama tetap bisa berjalan di atas database baru, tetapi lanjutkan ke tahap 2–4 di hari yang sama. Nomor jawaban kuis yang dikirim perangkat lama sesudah migrasi 13 tidak ikut dikonversi di server.

### Mundur (migrasi)

Berkas yang gagal di tengah sudah batal sendiri: perbaiki sebabnya, jangan diakali. Untuk yang sudah masuk, mundurkan dari nomor terbesar dan hanya bila memang mengganggu; mengembalikan web saja (tahap 4) biasanya cukup.
Definisi fungsi lama ada di `$CAD/fungsi-lama.sql`: salin satu fungsi yang diperlukan, **jangan** jalankan seluruh berkas. Sesudah mundur: `npx supabase migration repair --status reverted <nomor> --db-url "$DB_URL"`.

| # | Cara mundur |
|---|---|
| 14 | Biarkan: baris tambahan tidak mengganggu web lama. |
| 13 | Kolom `kode_pilihan` boleh tetap ada. Web lama tidak mengenali kode di `progres_latihan`, jadi pilihan lama tidak tampil; nilai aslinya ada di `$CAD/data.sql`. Pulihkan per baris, jangan menimpa seluruh tabel karena jawaban baru akan hilang. |
| 12 | `drop trigger jam_server_saat_tambah` di riwayat_hitung, progres_belajar, progres_latihan, preferensi; kembalikan `tolak_data_lebih_lama`. |
| 11 | Jalankan ulang bagian `hapus_data_kedaluwarsa` dari berkas 08. |
| 10 | Kembalikan `atur_persetujuan`; `drop trigger arsipkan_saat_hapus on persetujuan`. Biarkan tabel arsip (bukti persetujuan). |
| 9 | `drop function daftar_perangkat_saya(), keluarkan_perangkat(uuid), keluarkan_perangkat_lain()`. |
| 8 | `drop trigger batasi_riwayat_hitung on riwayat_hitung; drop trigger batasi_kasus_dibagikan on kasus_dibagikan;` lalu kembalikan `baca_kasus_dibagikan`. Hentikan jadwal retensi. Riwayat yang sudah tergeser hanya ada di cadangan. |
| 7, 5 | Kembalikan `kandidat_push`, bersama fungsi `kirim-push` lama. |
| 6 | `drop function pekan_saya(); drop function pekan_saya_pada(uuid, timestamptz);`, buat ulang keduanya dari cadangan, lalu ulangi tiga baris `revoke`/`grant` di akhir berkas 06. |
| 4 | Kembalikan `hari_aktif`. |
| 3, 2 | `drop trigger cegah_admin_cabut_diri on peran_pengguna; drop function cegah_admin_cabut_diri();` |
| 1 | Biarkan: hanya mengetatkan hak. |

## 2. Edge function

👤 Butuh `npx supabase login` dan ref proyek. Rahasia yang harus sudah terpasang (`npx supabase secrets list --project-ref <REF>` hanya menampilkan nama): `VAPID_PUBLIK`, `VAPID_PRIVAT`, `VAPID_SUBJEK`, `CRON_RAHASIA`.
👤 Bila `CRON_RAHASIA` belum diputar (T021): `npx supabase secrets set CRON_RAHASIA=<nilai baru> --project-ref <REF>`; nilai yang sama dipakai di tahap 7.

Catat dulu versi fungsi yang berjalan (`npx supabase functions list --project-ref <REF>`) dan commit `main` yang sedang terpasang (kolom Source di Vercel) untuk mundur.

```bash
pnpm install --frozen-lockfile
pnpm fungsi:bundel        # wajib: penilai.js, amin.js, rencana.js tidak ada di git
npx supabase functions deploy catat-percobaan --project-ref <REF>
npx supabase functions deploy soal-hari-ini   --project-ref <REF>
npx supabase functions deploy kirim-push      --project-ref <REF>
npx supabase functions deploy amin            --project-ref <REF>
```

- Jangan memakai `--no-verify-jwt`; hanya `kirim-push` yang tanpa JWT dan itu sudah diatur di `supabase/config.toml`.
- `amin` ikut dipasang agar versinya sama. AMIN tetap mati selama saklarnya mati: `select aktif from pengaturan_fitur where kunci='amin'` harus `f`.
- `hapus-akun` dan `nomor-soal` tidak berubah di branch ini. 👤 `ai-bantu` berubah, tetapi menurut catatan belum pernah dipasang; pasang hanya bila bantuan AI di portal memang mau dipakai (butuh kunci penyedia).

Periksa: kerjakan satu soal hitung dengan akun uji (web lama masih jalan) lalu `select aksi, diterima_pada from percobaan_soal order by diterima_pada desc limit 3` memuatnya; log fungsi di dasbor tanpa galat.
`curl -s -o /dev/null -w '%{http_code}\n' -X POST https://<REF>.supabase.co/functions/v1/kirim-push` harus `401`.

**Mundur:** dari checkout terpisah commit yang tadinya terpasang, `pnpm install && pnpm fungsi:bundel`, lalu deploy ulang fungsi yang bermasalah. Migrasi boleh tetap.

## 3. Terbitkan pelajaran 5-1b sebelum web

Server menolak penyelesaian pelajaran yang belum terbit, dan web **tidak mengirim ulang** penolakan itu. Tanpa langkah ini, XP pelajaran 5-1b dari pengguna pertama hilang.
👤 Isi `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` produksi di shell. Perhatian: `scripts/.env` dimuat otomatis bila ada; baris terakhir keluaran menyebut alamat tujuan, pastikan itu produksi.

```bash
pnpm materi:impor konten/materi/modul-05/5-1b-*.md --kering
pnpm materi:impor konten/materi/modul-05/5-1b-*.md
```

👤 Impor hanya membuat draf. Di portal, tinjau dan terbitkan **materi** 5-1b saja; draf soal kuisnya menunggu tahap 6.
Periksa: `select revisi_terbit_id is not null from entri_konten where jenis='materi' and slug='5-1b-hajb-hirman'` harus `t`.
**Mundur:** tarik terbitannya lewat portal.

## 4. Web dan admin

1. 👤 Push `main`; Vercel membangun web dan admin (dua proyek). Bila pemasangan otomatis dimatikan, pasang keduanya dari dasbor.
2. Periksa di jendela penyamaran, lalu dengan akun uji:
   - Beranda, `#/belajar/5-1-hajb`, `#/belajar/5-1b-hajb-hirman`, satu perhitungan, dan satu kuis terbuka tanpa galat konsol.
   - Dialog persetujuan versi 9 muncul **dan bisa disetujui**. Pesan `versi tak dikenal` berarti migrasi 10 belum masuk.
   - Pengaturan akun: daftar perangkat tampil. Untuk akun yang pernah memberi izin AMIN, bagian AMIN tampil; hilangkan centang, Simpan, muat ulang: tetap tidak tercentang.
   - `curl -sI https://<alamat web>/` memuat `X-Frame-Options` dan `Content-Security-Policy`; `curl -sI https://<alamat web>/sw.js` memuat `no-cache`.
   - 👤 Pratinjau web di portal admin (T270d) masih tampil. Header baru melarang situs dibingkai, jadi ini paling mungkin terdampak.

**Mundur:** Vercel > Deployments > versi sebelumnya > Instant Rollback, untuk web dan admin. Persetujuan versi 9 yang sudah tercatat tetap sah.

## 5. Teks antarmuka (diksi)

Sesudah web, bukan sebelumnya: beberapa kalimat baru memakai isian yang belum dikenal web lama (misalnya `{hari}`, `{inkisar}`).
Lakukan di hari yang sama, karena perangkat dengan salinan teks lama masih menampilkan kalimat lama sampai diksi terbit.

Dibanding `main` 0d8b9dfd: **299 kunci baru, 331 kunci berubah, 11 kunci tidak dipakai lagi**.

```bash
# daftar kunci berubah, dihitung dari commit sebelum penggabungan
git show 0d8b9dfd:apps/web/src/snapshot.json > "$CAD/snapshot-lama.json"
node -e '
const baca = p => new Map(JSON.parse(require("fs").readFileSync(p, "utf8")).diksi.map(d => [d.kunci, d]));
const lama = baca(process.argv[1]), baru = baca("apps/web/src/snapshot.json");
for (const [k, d] of baru) { const l = lama.get(k); if (l && (l.id !== d.id || l.ar !== d.ar)) console.log(k); }
' "$CAD/snapshot-lama.json" > "$CAD/kunci-berubah.txt"
wc -l < "$CAD/kunci-berubah.txt"      # 331
```

1. 👤 Bila ada teks yang disunting di portal sesudah snapshot terakhir diekspor, coret kuncinya dari `kunci-berubah.txt`: langkah berikut menimpanya. Teks lama tercetak di log dan ada di `$CAD/data.sql`.
2. Kunci berubah: `xargs pnpm --filter @waris/skrip perbarui-diksi < "$CAD/kunci-berubah.txt" | tee "$CAD/diksi-log.txt"`
   Berhenti dengan pesan "kunci belum terbit"? Kunci itu memang belum pernah terbit: hapus dari daftar, ulangi (yang sudah sama dilewati), dan biarkan butir 3 menerbitkannya.
3. Kunci baru: `pnpm konten:pulihkan`. Perintah ini menerbitkan **semua** isi snapshot yang belum terbit, termasuk konten selain diksi, dan tidak punya mode kering. 👤 Bila ada konten yang sengaja ditarik dari produksi, jangan jalankan; terbitkan kunci baru lewat portal.
4. Kunci yang tidak dipakai lagi (`notifikasi.peringkat_*`, `notifikasi.pekan_*` lama, `narasi.langkah.tashih.rata.tanya_satu.*`) biarkan; tidak tampil di mana pun.
5. 👤 29 butir konten ikut berubah di snapshot tetapi **tidak** ditimpa skrip karena sudah terbit: 3 FAQ (`apakah-data-yang-saya-isi-dikirim-ke-server`, `madzhab-apa-yang-dipakai`, `kasus-apa-yang-belum-bisa-dihitung`), 2 cheatsheet (`tabel-furudh-ahli-waris`, `ashl-aul-radd`), soal `K-03`, dan 23 `teks_edukasi`. Selaraskan lewat portal; FAQ data pribadi didahulukan.
   Tambahan T338 (ejaan "mazhab"): FAQ `apakah-anak-angkat-mendapat-warisan`, `kalau-ahli-warisnya-hanya-anak-perempuan-sisa-hartanya-ke-mana`, `bagaimana-dengan-anak-dalam-kandungan-atau-orang-yang-hilang`, dan soal `K-01`. Jumlah kunci di atas dihitung sebelum T338; hitung ulang dengan perintah yang sama.

Periksa: jalankan lagi butir 2, semua baris "sudah sama"; muat ulang web dua kali dan tidak ada kunci mentah (`hitung.xxx`) di Beranda, Hasil, Profil.
**Mundur:** terbitkan lagi revisi lama kunci itu lewat portal.

## 6. Materi dan soal kuis

Pembaca sudah melihat materi terbaru sejak tahap 4 (dibawa bersama web). Tahap ini menyamakan salinan di database yang dipakai server.

```bash
pnpm materi:cek konten/materi
pnpm materi:impor konten/materi --kering
pnpm materi:impor konten/materi
```

👤 Tinjau dan terbitkan lewat portal. Terbitkan **soal kuis paling cepat sehari sesudah web**: urutan pilihannya sudah diacak, dan tab lama yang masih terbuka mengirim nomor urut, bukan kode, sehingga bisa dinilai salah. Jangan pula ditunda lama: soal yang teks pilihannya berubah ditolak server sampai versi barunya terbit.
Periksa: impor `--kering` sekali lagi melaporkan semuanya dilewati; jawab satu kuis pelajaran, XP bertambah.
**Mundur:** terbitkan lagi revisi sebelumnya lewat portal.

## 7. Jadwal (CRON) 👤

1. Pastikan ekstensi `pg_cron` dan `pg_net` aktif.
2. Di SQL Editor, jalankan isi `supabase/jadwal-push.sql` sesudah mengganti `<PROYEK>` dan `<CRON_RAHASIA>`. Jangan menyimpan nilai itu ke repo.
3. Jalankan `supabase/jadwal-retensi.sql`. Mulai saat itu data kedaluwarsa **dihapus permanen** tiap hari. Lihat dulu jumlahnya:

```sql
select (select count(*) from kirim_push where dikirim_pada < now() - interval '90 days') as laporan_push,
       (select count(*) from pemakaian_ai where pada < now() - interval '1 year') as pemakaian_ai,
       (select count(*) from pesan_amin where pada < now() - interval '12 months') as pesan_amin,
       (select count(*) from kasus_dibagikan where coalesce(dibuka_pada, diubah_pada) < now() - interval '1 year') as tautan;
```

Periksa: `select jobname, schedule from cron.job` memuat `kirim-push` dan `hapus-data-kedaluwarsa`; 20 menit kemudian `select status_code from net._http_response order by created desc limit 3` berisi 200 (401 = rahasia di jadwal dan di fungsi tidak sama).
**Mundur:** `select cron.unschedule('kirim-push')` atau `select cron.unschedule('hapus-data-kedaluwarsa')`.

## 8. Sesudahnya

- Pantau log edge function dan galat web selama sehari. Tutup sesi: `unset DB_URL SUPABASE_SERVICE_ROLE_KEY`.
- Menyamakan nomor migrasi lama (agar `db push` aman lagi) adalah pekerjaan terpisah: cocokkan tiap migrasi menurut nama, lalu `migration repair`. Sampai itu selesai, larangan `db push` tetap berlaku.

## Yang sudah dan belum diuji

Sudah, di salinan database lokal: cara `psql -1` untuk seluruh 14 berkas berurutan, `migration repair`, dan 52 berkas pgTAP (733 tes).
Belum: keadaan produksi, perintah tahap 2–7 ke proyek sungguhan, dan ukuran atau lama cadangan.
