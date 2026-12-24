// Entri glosarium tambahan untuk tooltip (BLJ-027), ditulis agen: BUKAN bagian KB (KB bab 15 tidak diubah agen).
// Arti cocok dengan bab 13a-13d, 14, 05; padanan Arab perlu dicek pemilik. Format sama dengan tabel bab 15.
export const GLOSARIUM_TAMBAHAN_MD = [
  '| Tharif | الطريف | Harta yang diwarisi dari rekan yang wafat bersamanya | Harta yang didapat seseorang sebagai warisan dari rekan yang wafat bersamanya dalam satu musibah. | |',
  '| Gharqa | الغرقى | Orang yang saling mewarisi dan waktu wafatnya samar | Dua orang atau lebih yang saling mewarisi dan wafat dalam satu musibah (tenggelam, runtuh, kecelakaan), sehingga tidak jelas siapa yang wafat lebih dulu. | |',
  '| Taqdir | التقدير | Pengandaian keadaan pada hal yang belum pasti | Satu kemungkinan keadaan yang dihitung tersendiri ketika ada yang belum pasti, misalnya orang hilang itu hidup atau sudah wafat. | |',
  '| Laqith | اللقيط | Anak temuan | Anak yang ditemukan dan tidak diketahui kerabatnya. | |',
  '| Sabq | السبق | Pendahuluan karena lebih dulu sampai ke ahli waris perantara | Pada dzawil arham: kerabat yang lebih dulu sampai ke ahli waris perantara didahulukan, walaupun lebih jauh dari mayit. | |',
  '| Jihah | الجهة | Arah kekerabatan ashabah | Golongan kekerabatan penerima sisa menurut arahnya, misalnya anak, ayah, atau saudara; golongan yang lebih dahulu didahulukan. | |',
].join('\n');

/** Sinonim yang ditambahkan ke entri KB tanpa mengubah baris KB: slug entri -> sinonim baru. */
export const SINONIM_TAMBAHAN: Record<string, string[]> = { 'khuntsa-musykil': ['khuntsa'] };
