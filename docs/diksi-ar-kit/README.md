# Paket terjemahan Arab: teks aplikasi Arif Waris

Untuk GPT. Tugasmu menerjemahkan teks antarmuka aplikasi (bukan menulis hukum) dari Indonesia ke Arab Fusha modern yang sederhana.

## Berkas

- `belum-arab.json`: daftar `[{ "kunci", "id", "ar": "" }]`. Isi hanya kolom `ar`. Dibuat ulang dengan `pnpm diksi-ar:paket` (daftarnya mengecil seiring terjemahan masuk).
- Keluaran: berkas JSON dengan bentuk yang sama. Baris yang belum kamu terjemahkan biarkan `"ar": ""` (dilewati saat impor).

## Aturan

1. Terjemahkan makna teks `id` apa adanya. DILARANG menambah, menghapus, atau mengubah isi hukum; jangan mengarang kalimat hukum, dalil, angka, atau bagian waris. Bila kalimat memuat ketentuan fikih yang kamu tidak yakin padanannya, kosongkan `ar` (biarkan `""`) dan tulis kuncinya di catatan akhir.
2. Penampung seperti `{nama}`, `{judul}`, `{nomor}` harus tetap persis sama (jumlah dan ejaan) di terjemahan. Impor menolak berkas bila penampung berbeda.
3. Istilah fikih: pakai kolom "Arab" glosarium di bawah, jangan memilih padanan sendiri. Istilah yang tak ada di glosarium: transliterasi tetap seperti di teks Indonesia ditulis dengan huruf Arab baku (mis. mauquf = موقوف) hanya bila itu istilah fikih baku; selain itu terjemahkan biasa.
4. Nama madzhab: الشافعي، الحنبلي، الحنفي، المالكي. Nama aplikasi "Arif Waris": biarkan "Arif Waris" dalam huruf Latin.
5. Singkat seperti teks sumber (tombol, label, chip tetap pendek). Nada sopan dan jelas untuk awam; harakat hanya bila perlu mencegah salah baca.
6. Tanda kutip pakai «…», tanda baca Arab (؟ ، ؛). Angka tetap angka Latin (1/2, 24) seperti di teks sumber.
7. Kunci berawalan `narasi.` adalah templat kalimat penjelasan hasil; pertahankan urutan dan penampungnya, jangan menggabung kalimat.
8. Kunci berawalan `soal_kuis.`, `amin.`, `akun.`, `privasi.`, `syarat.`: terjemahkan hanya bila diminta pemilik; secara bawaan kerjakan `hasil`, `hitung`, `narasi`, `langkah`, `bagikan`, `beranda`, `umum`, `belajar`, `latihan`, `rujukan`, `notifikasi`, `tampilan`.
9. Contoh yang sudah benar ada di `apps/web/src/snapshot.json` (cari kunci yang `ar`-nya terisi, mis. `hitung.*`, `umum.*`) untuk gaya dan padanan.

## Glosarium (Indonesia = Arab)

| Istilah | Arab |
|---|---|
| Irts | الإرث |
| Tirkah | التركة |
| Muwarrits | المورِّث |
| Warits | الوارث |
| Fardh | الفرض |
| Ashabul furudh | أصحاب الفروض |
| Ta'shib / 'Ashabah | التعصيب / العصبة |
| Bi nafsihi | العصبة بالنفس |
| Bil ghair | العصبة بالغير |
| Ma'al ghair | العصبة مع الغير |
| Far'u warits | الفرع الوارث |
| Ashl warits | الأصل الوارث |
| Hawasyi | الحواشي |
| Kalalah | الكلالة |
| Hajb | الحجب |
| Hajb hirman | حجب الحرمان |
| Hajb nuqshan | حجب النقصان |
| Mani' | المانع |
| Jadd shahih | الجد الصحيح |
| Jadd fasid | الجد الفاسد |
| Jaddah shahihah | الجدة الصحيحة |
| Ashlul mas'alah | أصل المسألة |
| 'Aul | العول |
| Radd | الرد |
| 'Adilah | العادلة |
| Tashih | التصحيح |
| Inkisar | الانكسار |
| Juz' as-sahm | جزء السهم |
| Tamatsul | التماثل |
| Tadakhul | التداخل |
| Tawafuq | التوافق |
| Tabayun | التباين |
| Jam' min al-ikhwah | الجمع من الإخوة |
| Mu'ashshib | المعصِّب |
| Saham | السهم |
| Ru'us | الرءوس |
| Wafq | الوفق |
| KPK | المضاعف المشترك الأصغر |
| FPB | القاسم المشترك الأكبر |
| Munasakhat | المناسخات |
| Jami'ah | الجامعة |
| Takharuj | التخارج |
| Muqasamah | المقاسمة |
| Mu'addah | المعادّة |
| Akdariyyah | الأكدرية |
| Musyarrakah/Himariyyah | المشرّكة/الحمارية |
| 'Umariyyatain | العمريتان |
| Minbariyyah | المنبرية |
| Qarib mubarak | القريب المبارك |
| Qarib masy'um | القريب المشؤوم |
| Takmilah tsulutsain | تكملة الثلثين |
| Mafqud | المفقود |
| Haml | الحمل |
| Khuntsa musykil | الخنثى المشكل |
| Mauquf | الموقوف |
| Dzawil arham | ذوو الأرحام |
| Tanzil | التنزيل |
| Wala' | الولاء |
| Mu'tiq | المعتِق |
| Tilad | التلاد |

## Setelah selesai (pemilik)

1. Simpan keluaran GPT sebagai berkas JSON (mis. `terjemahan-1.json`).
2. `pnpm diksi:ar-impor terjemahan-1.json` mengisi kolom `ar` di `apps/web/src/snapshot.json` (semua-atau-tidak-sama-sekali; gagal bila kunci asing, bukan teks Arab, atau penampung berbeda).
3. Periksa teks hukum oleh penutur Arab/ustadz sebelum rilis, lalu terbitkan ke DB dengan `pnpm --filter @waris/skrip perbarui-diksi <kunci…>` (kunci terbit) atau `konten:pulihkan` (kunci baru).
4. Jalankan lagi `pnpm diksi-ar:paket` untuk melihat sisa.
