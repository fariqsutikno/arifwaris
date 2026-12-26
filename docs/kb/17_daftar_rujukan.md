---
bab: 17
judul: Daftar Rujukan dan Metodologi Pengutipan
tags: [rujukan, referensi, takhrij, dalil, metodologi]
---

# 17. Daftar Rujukan dan Metodologi Pengutipan

## 17.1 Hierarki Dalil yang Dipakai
1. **Al-Qur'an** — kode [Q]. Ayat inti: An-Nisa' 11, 12, 176; Al-Anfal 75; Al-Ahzab 6.
2. **Hadits** — kode [H]. Ditulis dengan perawi dan nomor. Hadits yang lemah ditandai *dha'if* dan tidak dijadikan satu-satunya sandaran hukum.
3. **Atsar sahabat** — kode [A]. Terutama putusan 'Umar, 'Ali, Zaid bin Tsabit, Ibnu Mas'ud, Ibnu 'Abbas.
4. **Ijma'** — kode [IJ]. Hanya dipakai jika ada ulama yang **menukil** ijma' tersebut; penukilnya disebutkan.
5. **Pendapat madzhab** — kode [RDH] untuk nash Syafi'iyyah dari Raudhah ath-Thalibin. Tashil al-Fara'idh dan Al-Fara'idh al-Muyassar disebut dengan namanya, hanya sebagai pembanding.
6. **Kaidah hisab** — kode [KH]. Teknik matematika (KPK, FPB, konversi desimal). Ini bukan hukum syar'i dan tidak memerlukan dalil, tetapi hasilnya wajib sesuai hukum yang berdalil.

### Format token tautan rujukan
Kolom "Sumber" boleh menyertakan token berikut di samping teks manusiawi (judul kitab, juz/halaman cetak); satu baris boleh punya lebih dari satu token:
| Token | Contoh | URL |
|---|---|---|
| `shamela:<book_id>/<page_id>` | shamela:5423/5974 | `https://shamela.ws/book/<book_id>/<page_id>` |
| `hadits:<koleksi>:<nomor-standar>` | hadits:bukhari:6732 | `https://sunnah.com/<koleksi>:<nomor>` |
| `quran:<surah>:<ayat>` atau `quran:<surah>:<ayat>-<ayat>` | `quran:4:11`, `quran:4:11-12` | `https://quran.com/<surah>/<ayat>` (rentang: `.../<ayat>-<ayat>`) |
| `islamqa:<id>` | `islamqa:12345` | `https://islamqa.info/ar/answers/<id>` |

Koleksi hadits yang dikenal (slug sunnah.com): `bukhari, muslim, abudawud, tirmidhi, nasai, ibnmajah, ahmad, malik`. Nomor standar = penomoran Fu'ad 'Abdul Baqi (Bukhari/Muslim) atau penomoran umum (Sunan) sebagaimana bab 17.3 — **bukan** id internal MCP Hadith. Token IslamQA hanya pendukung, tidak pernah satu-satunya dasar (bab 00 konvensi 5). Token tidak dikenal atau salah format ditolak oleh `packages/content/src/refs.ts` (error saat tes), bukan diabaikan diam-diam.

## 17.2 Sumber Primer
| Kode | Judul | Penulis | Keterangan |
|---|---|---|---|
| [RDH] | *Raudhah ath-Thalibin wa 'Umdah al-Muftin* | Imam Yahya bin Syaraf an-Nawawi (w. 676 H) | Al-Maktab al-Islami, Beirut, cet. 3, 1412 H/1991 M, tahqiq Zuhair asy-Syawisy. Dipakai: **Kitab al-Fara'idh** (juz 6), bab 1–10. Kitab pokok madzhab Syafi'i dalam furu'. |
| TSH | *Tashil al-Fara'idh* | Syaikh Muhammad bin Shalih al-'Utsaimin (w. 1421 H) | Hanbali dengan tarjih mandiri. Pembanding saja, tidak dipakai sistem. |
| MYS | *Al-Fara'idh al-Muyassar* | 'Abdusy-Syakur Mu'allim 'Abd Farah | Syabakah al-Alukah, 2019. Menyertakan Matn ar-Rahbiyyah. Sumber struktur dan contoh; pendapatnya pembanding saja. |
| LHM | *Kitab al-Fara'idh* | Dr. 'Abdul Karim bin Muhammad al-Lahim | Dipakai untuk bab 12 (munasakhat), 13a–d (haml, mafqud, khuntsa, gharqa), 14 (dzawil arham). Penerbit dan edisi belum dicatat; nomor halaman mengikuti cetakan milik pemilik project. **Tarjih-nya condong Hanbali**; nukilannya atas madzhab lain berstatus `sekunder` di bab 18. |
| MBS | *Al-Mabsuth* | Syamsul A'immah as-Sarakhsi (w. 483 H) | Hanafi primer. Kitab al-Fara'idh juz 29–30 (Shamela 5423). Dipakai: qarabah dzawil arham, urutan ashabah, wala'. |
| MGN | *Al-Mughni* | Ibnu Qudamah (w. 620 H) | Hanbali primer; ed. Maktabah al-Qahirah (Shamela 8463). Dipakai: ijazah wasiat. |
| BHR | *Al-Bahr ar-Ra'iq Syarh Kanz ad-Daqa'iq* (juga *Takmilah ath-Thuri 'ala al-Bahr ar-Ra'iq*) | Ibnu Nujaim (w. 970 H) | Hanafi primer (Shamela 12227). Dipakai: haml. |
| IQD | *'Iqd al-Jawahir ats-Tsaminah* | Ibnu Syas (w. 616 H) | Maliki primer (Shamela 14594). Dipakai: wala'. |
| BMZ | *Bahr al-Madzhab* | ar-Ruyani (w. 502 H) | Syafi'i (Shamela 16934). Dipakai: ijazah wasiat. |
| ITH | *Al-'Urudh at-Taqdimiyyah li Muqarrar al-Fara'idh* | Syarikah Ithraa al-Mutun (Riyadh) | Slide kuliah berbasis *Hasyiyah ar-Rahbiyyah*. Dipakai sebagai nukilan posisi 4 madzhab (bab 18). Teks hasil ekstrak PDF rusak di beberapa tempat; angka tabelnya tidak dipakai. |
| IMN | *Al-Ijma'* | Ibnu al-Mundzir (w. 319 H) | Penukil ijma' fara'idh no. 277–324; ed. Fu'ad 'Abdul Mun'im (Shamela 12445). Nomor = nomor butir dalam kitab. |
| IQN | *Al-Iqna' fi Masa'il al-Ijma'* | Ibnu al-Qaththan (w. 628 H) | Penukil ijma' (Shamela 13624), ed. ash-Sha'idi. |
| BHQ | *As-Sunan al-Kubra* | al-Baihaqi (w. 458 H) | Atsar sahabat. Nomor mengikuti ed. 'Ilmiyyah (Shamela 7861) kecuali disebut ed. Turki (148486). |
| SSM | *Sunan Sa'id bin Manshur* | Sa'id bin Manshur (w. 227 H) | Atsar, ed. A'zhami (Shamela 13122). |
| MAR | *Al-Mushannaf* | 'Abdurrazzaq ash-Shan'ani (w. 211 H) | Atsar, ed. A'zhami (Shamela 13174). |
| MIS | *Al-Mushannaf* | Ibnu Abi Syaibah (w. 235 H) | Atsar, ed. al-Haut (Shamela 9944). |

## 17.3 Sumber Hadits
Penomoran mengikuti edisi standar yang lazim dipakai (Shahih al-Bukhari dan Shahih Muslim cetakan dengan penomoran Muhammad Fu'ad 'Abdul Baqi; Sunan at-Tirmidzi, Abu Dawud, Ibnu Majah penomoran umum). Nomor bisa berbeda antar cetakan; cocokkan dengan **lafaz**, bukan hanya nomor.

| Hadits | Takhrij | Status |
|---|---|---|
| «ألحقوا الفرائض بأهلها، فما بقي فلأولى رجل ذكر» | Al-Bukhari 6732; Muslim 1615 · hadits:bukhari:6732 hadits:muslim:1615 | Muttafaq 'alaih |
| «لا يرث المسلم الكافر، ولا الكافر المسلم» | Al-Bukhari 6764; Muslim 1614 · hadits:bukhari:6764 hadits:muslim:1614 | Muttafaq 'alaih |
| «للابنة النصف، ولابنة ابن السدس تكملة الثلثين...» | Al-Bukhari 6736 · hadits:bukhari:6736 | Shahih |
| «الثلث، والثلث كثير» | Al-Bukhari 2742; Muslim 1628 · hadits:bukhari:2742 hadits:muslim:1628 | Muttafaq 'alaih |
| «إنما الولاء لمن أعتق» | Al-Bukhari 2156; Muslim 1504 · hadits:bukhari:2156 hadits:muslim:1504 | Muttafaq 'alaih |
| «ابن أخت القوم منهم» | Al-Bukhari 3528; Muslim 1059 · hadits:bukhari:3528 hadits:muslim:1059 | Muttafaq 'alaih |
| «فلا وصية لوارث» | Abu Dawud 2870; at-Tirmidzi 2120; Ibnu Majah 2713 · hadits:abudawud:2870 hadits:tirmidhi:2120 hadits:ibnmajah:2713 | Hasan shahih (at-Tirmidzi) |
| Nenek diberi 1/6 (hadits Qabishah) | Abu Dawud 2894; at-Tirmidzi 2100; Ibnu Majah 2724 · hadits:abudawud:2894 hadits:tirmidhi:2100 hadits:ibnmajah:2724 | Diperselisihkan sanadnya; diamalkan ahli ilmu |
| «الخال وارث من لا وارث له» | Abu Dawud 2899; at-Tirmidzi 2103; Ibnu Majah 2737 · hadits:abudawud:2899 hadits:tirmidhi:2103 hadits:ibnmajah:2737 | Hasan (at-Tirmidzi); dilemahkan Ibnu Ma'in dan al-Baihaqi (dinukil Ibnu 'Utsaimin) |
| «القاتل لا يرث» | At-Tirmidzi 2109; Ibnu Majah 2645 · hadits:tirmidhi:2109 hadits:ibnmajah:2645 | Dibicarakan sanadnya; dikuatkan riwayat lain dan amal |
| «إذا استهل المولود ورث» | Abu Dawud 2920 · hadits:abudawud:2920 | Shahih menurut sebagian muhaddits |
| «قضى رسول الله ﷺ بالدين قبل الوصية» | At-Tirmidzi 2094; Ibnu Majah 2715 · hadits:tirmidhi:2094 hadits:ibnmajah:2715 | Sanad lemah; hukumnya tetap berdasar ijma' |
| «الولاء لحمة كلحمة النسب» | Ibnu Hibban 4950; al-Hakim 4/341 · shamela:148486/7081 (as-Sunan al-Kubra al-Baihaqi) | Marfu'-nya diperselisihkan; al-Baihaqi: yang benar mursal dari al-Hasan |
| «تعلموا الفرائض...» | Ibnu Majah 2719 · hadits:ibnmajah:2719 | Dha'if |
| «وأفرضهم زيد بن ثابت» | At-Tirmidzi 3790; Ibnu Majah 154 · hadits:tirmidhi:3790 hadits:ibnmajah:154 | Hasan gharib (at-Tirmidzi); shahih (Darussalam, sunnah.com) |

## 17.4 Titik yang Masih Ditandai `[perlu verifikasi lanjut]`
Selain tabel: K05-2 [MLK] terverifikasi 2026-11-22 (Mudawwanah 2/588, 17.5 butir 12). Sisa lain (K13-1 [HNF] harta murtaddah) tercatat di bab 18 dan `docs/rencana-verifikasi.md`.

Dasar titik-titik ini belum dicek ke teks asli atau nash persisnya belum ditemukan. Keduanya **mengubah** hasil hitungan: saudara kandung (R13-22) dan kakek (R13-23) yang sebelumnya ditahan seluruhnya kini diberi bagian terkecil, begitu juga ahli waris yang mewarisi lewat mereka.
| Kode | Topik | Yang dibutuhkan |
|---|---|---|
| R13-22 | [SYF] saudara kandung bersama kakek dan janin sebapak diberi bagian terkecil (qiyas atas mafqud) | nash Syafi'i yang menyebut kasus haml ini persis |
| R13-23 | [SYF] kakek bersama janin saudara diberi bagian terkecil (qiyas / penerapan kaidah) | nash Syafi'i yang menyebut kasus haml ini persis |

Tabel ini kosong per 2026-11-22 (R13-14 ditutup, 17.5 butir 14) sampai R13-22 dan R13-23 ditambahkan pada 2026-12-26.

## 17.5 Koreksi yang Terjadi Setelah Verifikasi ke Raudhah
Dicatat agar jejak audit transparan:
1. **Urutan hak tirkah (bab 01)**: hak yang terkait 'ain tirkah didahulukan atas biaya jenazah menurut [SYF], bukan sebaliknya.
2. **Sebab dan penghalang (bab 02)**: [SYF] menghitung 4 sebab (termasuk jihat al-Islam) dan 5 penghalang (termasuk istibham waqt al-maut dan daur).
3. **Talak ba'in di maradh al-maut (bab 02)**: qaul jadid [SYF] = tidak mewarisi. Versi sebelumnya keliru karena bersandar pada fatwa Dar al-Ifta yang mengikuti hukum positif Mesir.
4. **Urutan jihah ashabah (bab 05)**: [SYF] menempatkan kakek sejajar dengan saudara setelah ayah, bukan di jihah ubuwwah.
5. **Musyarrakah (bab 07)**: dihapus klaim tanpa dasar bahwa Syafi'i secara ushul tidak menyetujui tasyrik; diganti nash Raudhah.
6. **Wala' (bab 05)** dan **rasio 2:1 dzawil arham (bab 14)**: dikonfirmasi dari teks.
7. **Audit 2026-09-29 (Prompt 6.5)**, koreksi lafaz/nomor/token: lihat `docs/audit-verifikasi.md`.
8. **Koreksi isi sel overlay bab 18 (commit 5ca162f, dikonfirmasi pengguna 2026-09-29)**: K13-2 [HNF] kerabat ibu saja (bukan «ashabah ibu»); K09-1 dan K14-1 [MLK] bersyarat imam adil (bukan «mutlak»/«tidak»); K13b-1 [HNB] dua riwayat untuk yang umumnya selamat, [MLK] 70/80/90 th; K14-3 [HNB] pengecualian khal 2/3 dan khalah 1/3; bab 14.3 atribusi «غلط الشيخ أبو حامد» ke Ibnu Suraqah. Semuanya mengikuti isi kitab.
9. **Ijazah wasiat (konten, Prompt 6)**: menurut [SYF] (Bahr al-Madzhab, R01-7) persetujuan baru sah setelah wafat; mekanismenya tetap tidak dihitung engine.
10. **Tutup ⚑ (2026-09-29)**: R01-7, R02-11, R11-3 keluar dari 17.4 (terverifikasi, Prompt 1–4); K05-2 [MLK] dinyatakan belum terverifikasi (bukan «tidak ada fardh»); rujukan Takmilah di K13a-3 [HNF] dihapus. Daftar lengkap: `docs/rencana-verifikasi.md`, «Keputusan tertunda».
11. **K04-3 dipertajam (dikonfirmasi pengguna 2026-11-22)**: khilaf nenek dua qarabah dibatasi pada kasus berkumpul dengan nenek lain; sendirian = 1/6 di semua madzhab (R04-8). [HNF] berubah dari «seperti [HNB]» (nukilan Mughni) menjadi per badan menurut Abu Yusuf yang difatwakan (Kanz, Tabyin, al-'Alamkiriyyah, Ibnu 'Abidin), dengan opsi per jihat (Muhammad). [MLK] tetap «?». Laporan: `docs/rencana-verifikasi.md` butir 11.
12. **K05-2 [MLK] terverifikasi (2026-11-22)**: tidak ada fardh dalam wala'; ayah mu'tiq tidak mendapat apa pun bersama anak lk mu'tiq (Mudawwanah 2/588, jawaban Malik; 'Iqd 3/1197 ternyata menyatakannya eksplisit: «فلا شئ للأب»). Sama dengan [HNF]. Engine tidak terdampak: 'ashabah mu'tiq belum dimodelkan (hanya `MUTIQ`/`MUTIQAH`).
13. **Dzawil arham dua jalur [HNF] (2026-11-22)**: «belum ada nash» dicabut; menurut Muhammad (yang ditarjih) satu orang dua jalur mewarisi dengan tiap jalur, dihitung pada ushul (Mabsuth 30/15, al-Ikhtiyar 5/108, Tabyin 6/243). Sejalan dengan K14-3 yang sudah memakai qaul Muhammad; bukan perubahan hukum.
14. **R13-14 laqith (2026-11-22)**: dua butir sisa terverifikasi ke teks primer Syafi'iyyah: «merdeka» (al-Umm 6/265, Raudhah 9/210, Tuhfah 6/356 «ijma'») dan «penemu tidak mewarisi / tidak ada wala'» (Mukhtashar al-Muzani 8/237, Nihayat al-Mathlab 8/546, al-Hawi 18/83). Keluar dari 17.4; titik blocked di CLAUDE.md dicabut.
15. **K13a-4 [MLK] dan K01-2 [HNB]/[HNF] naik ke primer (2026-11-22)**: K13a-4 [MLK] istihlal saja = nash Malik (Mudawwanah 1/255), khilaf Ibnu Wahb/Sahnun (menyusu) dicatat. K01-2 [HNB] tajhiz sebelum dain walau rahn (matan Muntaha 1/402, al-Iqna'); [HNF] berubah dari «rahn tidak dibahas ?» menjadi = [SYF]: hak 'ain dahulu (Tabyin 6/229, Ibnu 'Abidin 6/759). Engine tidak terdampak (K01-2 tidak dimodelkan).
16. **Baris [SYF] sekunder dinaikkan ke primer (2026-11-22)**: R13-15 dan R14-11, R14-12 penuh (Raudhah 6/39, 6/58; Nihayat al-Mathlab 9/247–252); R13-17, R13-18, R14-10 sebagian (bagian yang tak ditemukan tetap Lahim/Ithraa, ditulis di sel). Koreksi 14.4: Ahl al-Qarabah juga pendapat minoritas ashhab Syafi'i (al-Baghawi, al-Mutawalli; Raudhah 6/45). ⚑ R14-10: kerangka tiga jihah hanya dari Lahim; perlu dicek apakah hasil engine tanzil berbeda dari kaidah Raudhah 6/57.
17. **⚑ R14-10 ditutup (dikonfirmasi pemilik 2026-11-22)**: dalam tanzil [SYF], «السبق إلى الوارث» berlaku **global** antar semua dzawil arham; yang sama dalam sabq dibagi antar perantara dengan hajb antar-perantara. Kerangka tiga jihah Lahim ternyata milik [HNB] (Kasysyaf 10/447, asy-Syarh al-Kabir 7/124) → khilaf baru K14-4. Dasar [SYF]: lafaz umum di Raudhah 6/46, Tuhfah 6/394, Nihayat al-Muhtaj 6/13, Mughni al-Muhtaj 4/14, Asna 3/21; contoh tertulis lintas golongan Raudhah 6/55, Nihayat al-Mathlab 9/231, al-Hawi 8/177–178, Tuhfah 6/394. **Cara memutuskan (bukan istinbath dari nash, jadi ushul fiqih untuk istinbath tidak dipakai)**: (a) lafaz umum fuqaha («مِنْهُمْ», «كُلٌّ») dibiarkan umum karena tidak ada teks Syafi'i yang mengkhususkannya; (b) contoh tertulis para imam madzhab dipakai sebagai penjelas lafaz itu; (c) tarjih dalam madzhab: an-Nawawi/ar-Rafi'i, lalu Ibnu Hajar dan ar-Ramli (keduanya sepakat) di atas nazham al-Bahjah «أسبق كل جهة» yang tidak menjelaskan maksud «جهة»; (d) ar-Ruyani menisbatkan pembatasan per jihah ke pendapat di luar jumhur (Bahr 7/497). Dugaan sementara «sabq per shinf» (sesi sebelumnya) gugur oleh contoh yang sama. Engine: `stages/tanzil.ts`. Laporan: `docs/rencana-verifikasi.md` butir 14.
18. **Bab 19 baru dan tambahan bab 01 (disetujui pemilik 2026-11-23)**: harta suami-istri dan syirkah per madzhab (R19-1…R19-5, K19-1), hibah semasa hidup (R01-10, R01-11) dan khilaf menyamakan hibah antar anak (K01-3). Semua kutipan dibaca langsung dari halaman Shamela dan dicocokkan dengan `shamela_verify_quote`. R19-5 berjenis FM (keputusan lembaga fatwa modern, dikutip dalam catatan kaki), bukan nukilan madzhab klasik. Kolom [SYF] K01-3 semula memakai syarah Minhaj ('Ujalat al-Muhtaj, sekunder-klasik); nukilan Raudhah 5/378–379 ditemukan 2026-11-30 (R01-12, lolos `shamela_verify_quote`, beda hanya harakat) dan kini menjadi dasar [SYF]. Bab ini tidak dipakai engine hitung; dasar catatan pembanding KHI (`docs/kb-khi/`).
19. **Bab 11.3–11.4 baru (2026-11-25, atas persetujuan pemilik)**: penerimaan di muka (kaidah [KH], tanpa nash; pencarian Raudhah nihil) dan piutang pewaris pada ahli waris (R11-4, Raudhah 6/299–301, tiga keadaan, bersyarat) serta R11-5 (Raudhah 11/209). Dasar: `docs/design/riset-harta-sebagian.md`. Madzhab non-[SYF] `TIDAK_DIDUKUNG` (18.4).
20. **R14-10 ditinjau ulang dan ditutup (2026-11-30)**: keputusan «sabq per shinf» (2026-11-23, branch `claude/jalur-7-spec`) bertentangan dengan butir 17 («global», 2026-11-22). Pembacaan ulang Raudhah 6/46–57, Nihayat al-Mathlab 9/257 dan 9/259, Mughni al-Muhtaj 4/14, Tuhfah 6/394, al-Hawi 8/175 menguatkan **global**; per shinf tidak didukung contoh tertulis dan bertentangan dengan Nihayat al-Mathlab 9/259. Contoh «lintas golongan» di butir 17 (Raudhah 6/55, Nihayat 9/231) dikoreksi: satu shinf. Engine tidak berubah. Contoh lintas shinf eksplisit tambahan: Nihayat al-Mathlab 9/244 dan 9/260. Hadits dan Al-Qur'an tidak relevan di sini (urutan dalam tanzil = ijtihad madzhab, bukan nash).
