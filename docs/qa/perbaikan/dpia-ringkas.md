# Penilaian dampak pelindungan data (DPIA) ringkas, Arif Waris

Status: draf agen 2026-12-23 untuk SEC-028 (T244). Bukan nasihat hukum; kedudukan akhir diputuskan pemilik
(bersama penasihat hukum bila ada). Dasar: UU 27/2022 tentang PDP, Pasal 4 ayat (2) (data spesifik) dan Pasal 34 (DPIA).

## 1. Apakah aplikasi memproses data pribadi spesifik?

Diperiksa di kode, jawabannya **bisa ya**, walau aplikasi tidak memintanya secara wajib. Kalimat "aplikasi tidak
memproses data pribadi spesifik" **tidak benar** dan tidak boleh dipakai di kebijakan.

| Golongan Pasal 4(2) | Di mana muncul | Wajib diisi? | Ke server? |
|---|---|---|---|
| Data keuangan pribadi | nilai tirkah, hutang, wasiat (`InputTirkah`, engine `types.ts`) | tidak (boleh tanpa nominal) | ya, bila masuk dan kasus disimpan/dibagikan; isi kasus ikut ke AMIN (DeepSeek, RRT) bila pengguna bertanya tentang kasusnya |
| Data anak | ahli waris anak/cucu dalam graf keluarga, `nama?` opsional per orang; pengguna di bawah 18 (sudah diatur SEC-029) | nama tidak wajib | sama seperti di atas |
| Catatan kejahatan | penanda `membunuhPewaris` (mawani', bab 02) | tidak | sama seperti di atas |
| Kesehatan, biometrik, genetika | tidak dikumpulkan (status hidup/wafat dan janin bukan rekam medis) | – | – |

Agama ahli waris (`agama`) dan keyakinan yang tersirat dari memakai fikih waris **tidak** termasuk daftar Pasal 4(2)
UU PDP yang disahkan, tetapi tetap data sensitif secara wajar; diperlakukan sama hati-hatinya.

## 2. Risiko dan langkah yang sudah ada

- Tanpa masuk: semua kasus hanya di perangkat (localStorage), tidak dikirim.
- Dengan masuk: kasus tersimpan di Supabase, akses dibatasi RLS per pengguna; tautan bagikan bisa dibatasi email.
- AMIN: transfer ke luar negeri disebut di `privasi.lokasi_isi` (SEC-031).
- Hak akses, unduh (JSON), hapus akun: `privasi.hak_isi`, tenggat 3×24 jam (SEC-030, SEC-034).
- Anak: <18 hanya dengan izin orang tua/wali (SEC-029).

## 3. Celah dan usul (perlu keputusan pemilik)

1. **Kalimat kebijakan** (usul, tambahkan di akhir `privasi.data_isi`; menaikkan versi kebijakan):
   "Kasus hitungan bisa memuat data yang tergolong data pribadi spesifik, misalnya nilai harta, data anak, atau
   keterangan penghalang waris. Semua itu tidak wajib diisi. Gunakan inisial atau sebutan peran (misalnya 'Anak 1')
   bila kamu menyimpan atau membagikan kasus."
2. Peringatan singkat yang sama di wizard saat mengisi nama orang (bukan dialog; satu baris keterangan).
3. Pejabat PDP (Pasal 53): wajib bila pemrosesan berskala besar; belum ada angka pengguna. Usul: tunjuk pengelola
   (kontak di kebijakan) sebagai penanggung jawab sampai skala diketahui.
4. Tinjau ulang DPIA ini bila fitur Kelas, mode cerita AI, atau penyedia AI baru mulai dipakai.
