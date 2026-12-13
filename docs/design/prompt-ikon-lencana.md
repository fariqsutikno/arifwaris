# Prompt ikon lencana (untuk GPT image)

Dipakai di Latihan v2 (`mockup-latihan-per-bab-v2.html`, `LENCANA`). Ditulis 2026-12-13.

## Pembagian kerja

- **GPT menggambar ilustrasi tengahnya saja**, satu gambar per lencana (22 gambar).
- **Kode tetap menggambar bingkai segi enam**: pinggiran logam Perunggu, Perak, atau Emas, pita angka romawi, dan versi abu-abu untuk lencana terkunci.
  Dengan begitu tingkat tidak perlu digambar ulang (cukup 22 gambar, bukan ±50) dan semua lencana pasti seragam.
- Ilustrasi ditaruh di atas **warna dalam** milik tiap lencana (kolom "Latar" di tabel), jadi gambarnya harus tetap terbaca di latar gelap itu.

## Cara pakai

1. Tempel **Prompt induk** di bawah, lalu minta 3 dulu. Uji pertama (Pembuka, Tak Putus, Pengembara, 2026-12-13): Pengembara paling cocok;
   Pembuka dan Tak Putus tenggelam karena memakai teal tua yang sama dengan latar, jadi prompt sudah direvisi. Ulangi dua itu dulu.
   Uji kedua (prompt revisi): ketiganya lolos, terbaca di latar gelap dan di 44 px. Gaya ini jadi acuan untuk sisa lencana;
   kode menaruh gambar 58×58 di dalam segi enam (`gambarLencana`), jadi subjek yang memenuhi kanvas memang diharapkan.
2. Setelah gaya cocok, lanjutkan per 4 lencana dalam percakapan yang sama, dengan kalimat
   "Same style as before. Next: …" + baris dari tabel.
3. Simpan sebagai `lencana-<slug>.png` (slug di tabel), 1024×1024, latar transparan.

## Prompt induk (tempel apa adanya)

```
You are illustrating achievement badges for a calm, modern Islamic-inheritance (faraidh) learning app.
Think GitHub profile achievements: each badge is a small, charming, story-telling illustration that people
want to show off. NOT a generic line icon.

Output for every badge:
- One square PNG, 1024x1024, fully transparent background.
- Only the central illustration. NO frame, NO border, NO hexagon, NO circle plate, NO ribbon, NO text,
  NO letters, NO numbers. The app draws the hexagon frame and tier metal (bronze/silver/gold) itself.
- Make the subject BIG: it should fill about 85% of the canvas, centered, with only a small margin.
- The illustration will sit on a DARK colored hexagon (I give you the hex code per badge). The subject
  must pop on that dark color: use light and warm colors for its main shapes, and NEVER use dark teal,
  navy, or any color close to the badge's background hex for large areas of the subject.

Style:
- Flat sticker illustration with soft two-tone cel shading, rounded friendly shapes, slightly playful.
- Clean dark outline in #14181a, about 2-3% of canvas width, consistent on every badge.
- Palette for the subject: cream #fbf3df, warm white, sage #b9d4c0, warm orange #f2682a,
  soft gold #e2b23a, light coral #f6a38a. Dark ink only for outlines and tiny details.
- One clear subject, readable at 44 px. Big simple silhouettes, few parts (e.g. 7 chain links, not 12), no clutter.
- Same lighting (soft, from top-left), same outline weight and same level of detail on every badge,
  so the set looks like one family.

Avoid:
- Religious symbols or worship imagery (no mosque, crescent, lantern, prayer, Arabic script, Quran).
- Realistic human faces; hands or simple figures are fine. Animals are welcome.
- Emoji look, 3D render, glossy plastic, heavy gradients, glow or light flares, sparkles, stars, magic wands,
  robots, generic trophies, generic AI imagery.

Start with these three so I can approve the style:
```

## Daftar lencana

| Nama | Slug | Kelompok | Latar | Untuk apa | Ide ilustrasi (tempel kolom ini ke GPT) |
|---|---|---|---|---|---|
| Pembuka | pembuka | Perjalanan | #1f4d5c | soal hitung pertama | A cream-colored notebook with an orange cover swinging open, a ribbon bookmark flying out |
| Tak Putus | tak-putus | Perjalanan | #0f5a4a | hari berlatih berturut-turut | A chunky paper chain of 7 thick links in a gentle arc, cream, orange and gold, no dark links |
| Pengembara | pengembara | Perjalanan | #0f3a38 | mencoba banyak bab | A brass compass resting on a folded map with a dotted trail winding across it |
| Penguasa Bab | penguasa-bab | Perjalanan | #5a3d0f | bab sampai Dikuasai | A neat stack of three books with a small orange flag planted on top |
| Pulang Kampung | pulang-kampung | Perjalanan | #35506b | kembali setelah lama tidak berlatih | A small cozy house with a lit window and a path of footprints leading back to its door |
| Berdikari | berdikari | Kecermatan | #16466b | soal tanpa petunjuk | A sturdy little sapling in a pot standing tall on its own, its support stick lying aside |
| Tangan Dingin | tangan-dingin | Kecermatan | #4b2a66 | benar beruntun di percobaan pertama | A steady hand placing the last block on a perfectly balanced tower of blocks |
| Penembak Jitu | penembak-jitu | Kecermatan | #6b3a12 | soal Sulit benar di percobaan pertama | An arrow landing dead center in a round target, a tiny puff where it hit |
| Pantang Menyerah | pantang-menyerah | Kecermatan | #2f4a1c | soal serupa benar setelah melihat jawaban | A round roly-poly tumbler toy tilted to one side, rocking back upright |
| Kilat | kilat | Kecermatan | #7a2e12 | memecahkan rekor waktu sendiri | A stopwatch with a lightning bolt cutting across its face, motion lines behind |
| Perfeksionis | perfeksionis | Kecermatan | #5c2a4f | kuis bab nilai 100% | A ruler and a sharp pencil lying perfectly aligned on grid paper next to a bold check mark |
| Penjinak 'Aul | penjinak-aul | Misi kasus | #6b2440 | soal 'aul | A balance scale overloaded with weights on both pans, held steady by a looped rope, like taming it |
| Ahli Radd | ahli-radd | Misi kasus | #24504a | soal radd | A round pie with one leftover slice gliding back into the dish along a curved arrow |
| Ahli Tashih | ahli-tashih | Misi kasus | #3d3a6b | soal tashih, banyak kelompok | Loose fraction tiles snapping together into one complete square grid |
| Lintas Generasi | lintas-generasi | Misi kasus | #4a3320 | soal munasakhat | A small tree whose branches hold three tiers of round leaves, like a family tree of three generations |
| Kolektor Kasus Masyhur | kolektor-kasus | Misi kasus | #5a1f1f | kasus bernama berbeda | An open stamp album showing five distinct colorful stamps, one slot still empty |
| Burung Hantu | burung-hantu | Momen langka | #1d2650 | benar pukul 00.00–03.00 | A wide-eyed owl perched on an open notebook under a small desk lamp at night |
| Ayam Jago | ayam-jago | Momen langka | #7a4a12 | benar pukul 04.00–06.00 | A proud rooster crowing on a fence post with the sun just peeking over a hill |
| Pelari Maraton | pelari-maraton | Momen langka | #7a1f2b | 5 soal Sulit dalam sehari | A running shoe mid-stride breaking through a finish-line ribbon |
| Pejuang Akhir Pekan | pejuang-akhir-pekan | Momen langka | #264d3a | berlatih tiap Sabtu dan Minggu | A small backpack leaning on two stacked calendar tiles, a pencil tucked in its pocket |
| Ramadhan | ramadhan | Momen langka | #3b2a5c | 20 hari berlatih selama Ramadhan | A monthly calendar sheet with most squares checked, a small bowl of dates beside it (no crescent, no lantern) |
| Musim (tantangan bulanan) | musim-<bulan>-<tahun> | Tantangan bulanan | berbeda per musim | misi satu bulan hijriah | A torn-off calendar page curling at the corner with one small motif of that month's mission (e.g. a tiny balance scale for 'aul/radd). Keep the calendar page the same every month, only the motif and accent color change |
| Juara Tantangan | juara-tantangan | Bersama teman | #3b3f45 | menang tantangan teman | Two pencils crossed like friendly swords beneath a simple laurel wreath |

## Pengecekan sebelum dipakai

- Kecilkan ke 44 px (ukuran di profil): subjek masih terbaca?
- Taruh di atas warna Latar-nya: kontras cukup?
- Ubah ke abu-abu (keadaan terkunci): bentuknya masih bisa dikenali?
- Tidak ada teks, angka, atau simbol ibadah yang lolos.
