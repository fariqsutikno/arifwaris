// packages/data/src/supabase/index.ts
// Implementasi repository di atas Supabase (Postgres + Auth). Hanya tabel & fungsi SQL di supabase/migrations yang
// dipakai; tidak ada Edge Functions/Realtime/Storage, supaya pindah VPS cukup menambah implementasi http/.
// Aturan akses ditegakkan DB (RLS + fungsi transisi); di sini hanya validasi isi (Zod) sebelum simpan agar pesan
// galat ramah, dan saringValid saat baca.
import type { SupabaseClient } from '@supabase/supabase-js';
import { bacaIsi, keJson, type IsiKonten, type JenisKonten, type Peran } from '@waris/content';
import { BATAS_AJUAN_SAYA, GALAT_BATAS_TAUTAN, GALAT_TAUTAN_DIPAKAI, GalatPercobaan, type PerangkatMasuk, type PersetujuanSaya } from '../antarmuka.js';
import type {
  BalasanUjian, HasilAi, HasilPercobaanServer, SoalHariIniServer, RepositoriAi,
  BacaBagikan, BarisPeringkat, PeranPengguna, RepositoriBagikan, RepositoriAkun, RepositoriDiksi, RepositoriEditorial, RepositoriKonten, RepositoriPengguna,
  RepositoriPeringkat,
} from '../antarmuka.js';
import { saringValid } from '../saring.js';
import { buatAminSupabase } from './amin.js';
import { buatBankSupabase } from './bank.js';
import {
  keDiksiTerbit, keJejak, keProgresBelajar, keProgresLatihan, keRevisi, keRevisiDiksi, keRingkasanEntri, keRingkasanKunciDiksi,
  keRiwayat, keTerbitMentah, keBarisPercobaan, keRekapLatihan, keProfilPublik, kePorsiLencana, keRekapProfil, keBarisRiwayatLatihan,
} from './peta.js';

const RELASI_TERBIT = 'revisi_terbit:revisi!entri_konten_revisi_terbit_id_fkey(id, isi, refs, hapus)';
const RELASI_TERBIT_DIKSI = 'revisi_terbit:revisi_diksi!diksi_revisi_terbit_id_fkey(id_teks, ar_teks)';

const UKURAN_HALAMAN = 1000;
// Fungsi edge yang menggantung tidak boleh menahan layar tanpa akhir (SEC-019); fungsi AI diberi waktu lebih panjang.
const BATAS_FUNGSI_CEPAT_MS = 15_000;
const BATAS_FUNGSI_AI_MS = 45_000;
/** Satu halaman Riwayat (spec §8: 30 baris pertama + "Tampilkan 30 lagi"). */
const BATAS_RIWAYAT_LATIHAN = 30;

export function buatRepositoriSupabase(klien: SupabaseClient) {
  const hasil = async <T>(janji: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> => {
    const { data, error } = await janji;
    if (error) throw new Error(error.message);
    return data;
  };
  // PostgREST memotong tiap kueri di 1000 baris; kueri yang bisa lebih besar dibaca per halaman. `kueri` harus berurutan tetap.
  const semuaBaris = async (kueri: { range(dari: number, sampai: number): PromiseLike<{ data: any; error: { message: string } | null }> }): Promise<any[]> => {
    const baris: any[] = [];
    for (let dari = 0; ; dari += UKURAN_HALAMAN) {
      const halaman = await hasil(kueri.range(dari, dari + UKURAN_HALAMAN - 1)) as any[];
      baris.push(...halaman);
      if (halaman.length < UKURAN_HALAMAN) return baris;
    }
  };
  const rpc = (nama: string, argumen: Record<string, unknown>) => hasil(klien.rpc(nama, argumen)).then(() => undefined);
  const userId = async () => {
    const { data } = await klien.auth.getUser();
    if (!data.user) throw new Error('belum masuk');
    return data.user.id;
  };
  const isiSah = <J extends JenisKonten>(jenis: J, isi: IsiKonten[J]) => {
    const json = keJson(jenis, isi);
    const periksa = bacaIsi(jenis, json);
    if (!periksa.ok) throw new Error(`isi ${jenis} tidak sah: ${periksa.galat}`);
    return json;
  };

  const konten: RepositoriKonten = {
    async versiSekarang() {
      const baris = await hasil(klien.from('versi_konten').select('angka').single());
      return Number((baris as { angka: number }).angka);
    },
    async bacaTerbit(saring = {}) {
      let kueri = klien.from('entri_konten').select(`id, jenis, slug, urutan, versi_terbit, diarsipkan_pada, ${RELASI_TERBIT}`)
        .not('revisi_terbit_id', 'is', null).order('urutan').order('id');
      if (saring.jenis) kueri = kueri.eq('jenis', saring.jenis);
      if (saring.sejakVersi !== undefined) kueri = kueri.gt('versi_terbit', saring.sejakVersi);
      return saringValid((await semuaBaris(kueri)).filter(baris => !baris.revisi_terbit.hapus && !baris.diarsipkan_pada).map(keTerbitMentah));
    },
    async bacaDihapus(sejakVersi) {
      // Penanda hapus sedikit; saring di klien supaya tidak bergantung pada filter relasi PostgREST.
      const baris = await hasil(klien.from('entri_konten').select('id, diarsipkan_pada, revisi_terbit:revisi!entri_konten_revisi_terbit_id_fkey(hapus)')
        .not('revisi_terbit_id', 'is', null).gt('versi_terbit', sejakVersi)) as any[];
      return baris.filter(b => b.revisi_terbit.hapus || b.diarsipkan_pada).map(b => b.id as string);
    },
    async daftarJejak(entriId) {
      return (await hasil(klien.from('jejak_entri').select('*').eq('entri_id', entriId).order('pada')) as any[]).map(keJejak);
    },
    async daftarRevisi(entriId) {
      return (await hasil(klien.from('revisi').select('*').eq('entri_id', entriId).order('dibuat_pada')) as any[]).map(keRevisi);
    },
    async daftarEntri(jenis) {
      let kueri = klien.from('entri_konten').select('id, jenis, slug, urutan, revisi_terbit_id, dibuang_pada, diarsipkan_pada, revisi!revisi_entri_id_fkey(*)');
      if (jenis !== undefined) kueri = kueri.eq('jenis', jenis);
      kueri = kueri.order('urutan').order('slug');
      return (await hasil(kueri) as any[]).map(keRingkasanEntri);
    },
    async daftarRefs() { return (await hasil(klien.from('daftar_refs').select('kode, bab').order('kode'))) as { kode: string; bab: number }[]; },
  };

  const editorial: RepositoriEditorial = {
    async buatEntri(jenis, slug, urutan) {
      const baris = await hasil(klien.from('entri_konten').insert({ jenis, slug, urutan }).select('id').single());
      return (baris as { id: string }).id;
    },
    aturUrutan: entriIds => rpc('atur_urutan', { p_entri: entriIds }),
    async buatDraf(entriId, jenis, isi, refs) {
      const baris = await hasil(klien.from('revisi').insert({ entri_id: entriId, isi: isiSah(jenis, isi), refs }).select('id').single());
      return (baris as { id: string }).id;
    },
    async ubahDraf(revisiId, jenis, isi, refs) {
      const baris = await hasil(klien.from('revisi').update({ isi: isiSah(jenis, isi), refs }).eq('id', revisiId).select('id'));
      if ((baris as unknown[]).length === 0) throw new Error('draf ini tidak bisa disunting');
    },
    ajukan: revisiId => rpc('ajukan_revisi', { p_id: revisiId }),
    periksa: revisiId => rpc('periksa_revisi', { p_id: revisiId }),
    async aturCeklis(revisiId, butir, dicentang) {
      if (dicentang) {
        await hasil(klien.from('ceklis_review').upsert({ revisi_id: revisiId, butir }, { onConflict: 'revisi_id,butir', ignoreDuplicates: true }));
      } else {
        await hasil(klien.from('ceklis_review').delete().eq('revisi_id', revisiId).eq('butir', butir));
      }
    },
    async daftarCeklis(revisiId) {
      return (await hasil(klien.from('ceklis_review').select('butir').eq('revisi_id', revisiId).order('butir')) as { butir: number }[]).map(baris => baris.butir);
    },
    setujui: revisiId => rpc('setujui_revisi', { p_id: revisiId }),
    kembalikan: (revisiId, catatan) => rpc('kembalikan_revisi', { p_id: revisiId, p_catatan: catatan }),
    terbitkanUlang: revisiId => rpc('terbitkan_ulang_revisi', { p_id: revisiId }),
    tarik: revisiId => rpc('tarik_revisi', { p_id: revisiId }),
    abaikan: revisiId => rpc('abaikan_revisi', { p_id: revisiId }),
    terbitkanLangsung: revisiId => rpc('terbitkan_langsung', { p_id: revisiId }),
    perbaruiAjuan: (revisiId, jenis, isi, refs) => rpc('perbarui_ajuan', { p_id: revisiId, p_isi: isiSah(jenis, isi), p_refs: refs }),
    async buangEntri(entriId, alasan) {
      return await hasil(klien.rpc('buang_entri', { p_entri: entriId, p_alasan: alasan ?? null })) as 'dibuang' | 'diajukan';
    },
    pulihkanEntri: entriId => rpc('pulihkan_entri', { p_entri: entriId }),
    arsipkanEntri: (entriId, alasan) => rpc('arsipkan_entri', { p_entri: entriId, p_alasan: alasan ?? null }),
    keluarkanArsipEntri: entriId => rpc('keluarkan_arsip_entri', { p_entri: entriId }),
    // Bisa ribuan soal kuis: dibaca per halaman (batas 1000 baris PostgREST), urutan tetap lewat id.
    async antreanReview() {
      const kueri = klien.from('revisi').select('*, entri:entri_konten!revisi_entri_id_fkey(jenis)').in('status', ['diajukan', 'diperiksa'])
        .order('dibuat_pada').order('id');
      return (await semuaBaris(kueri)).map(baris => ({ ...keRevisi(baris), jenis: baris.entri.jenis }));
    },
    async revisiSaya(userId) {
      const kueri = klien.from('revisi').select('*, entri:entri_konten!revisi_entri_id_fkey(jenis, slug)')
        .eq('dibuat_oleh', userId).neq('status', 'draf').order('dibuat_pada', { ascending: false }).limit(BATAS_AJUAN_SAYA);
      return (await hasil(kueri) as any[]).map(baris => ({ ...keRevisi(baris), jenis: baris.entri.jenis, slug: baris.entri.slug }));
    },
  };

  const diksi: RepositoriDiksi = {
    async bacaTerbit(sejakVersi) {
      let kueri = klien.from('diksi').select(`kunci, halaman, versi_terbit, ${RELASI_TERBIT_DIKSI}`).not('revisi_terbit_id', 'is', null).order('kunci');
      if (sejakVersi !== undefined) kueri = kueri.gt('versi_terbit', sejakVersi);
      return (await semuaBaris(kueri)).map(keDiksiTerbit);
    },
    async buatKunci(kunci, halaman) { await hasil(klien.from('diksi').insert({ kunci, halaman })); },
    async buatDraf(kunci, idTeks, arTeks, catatan) {
      const baris = await hasil(klien.from('revisi_diksi').insert({ kunci, id_teks: idTeks, ar_teks: arTeks, catatan }).select('id').single());
      return (baris as { id: string }).id;
    },
    ajukan: revisiId => rpc('ajukan_revisi_diksi', { p_id: revisiId }),
    setujui: revisiId => rpc('setujui_revisi_diksi', { p_id: revisiId }),
    kembalikan: (revisiId, catatan) => rpc('kembalikan_revisi_diksi', { p_id: revisiId, p_catatan: catatan }),
    terbitkanUlang: revisiId => rpc('terbitkan_ulang_revisi_diksi', { p_id: revisiId }),
    terbitkanLangsung: revisiId => rpc('terbitkan_langsung_diksi', { p_id: revisiId }),
    abaikan: revisiId => rpc('abaikan_revisi_diksi', { p_id: revisiId }),
    perbaruiAjuan: (revisiId, idTeks, arTeks) => rpc('perbarui_ajuan_diksi', { p_id: revisiId, p_id_teks: idTeks, p_ar_teks: arTeks }),
    async daftarRevisi(kunci) {
      return (await hasil(klien.from('revisi_diksi').select('*').eq('kunci', kunci).order('dibuat_pada')) as any[]).map(keRevisiDiksi);
    },
    async daftarKunci() {
      const kueri = klien.from('diksi')
        .select(`kunci, halaman, versi_terbit, ${RELASI_TERBIT_DIKSI}, semua_revisi:revisi_diksi!revisi_diksi_kunci_fkey(*)`)
        .order('halaman').order('kunci');
      return (await semuaBaris(kueri)).map(keRingkasanKunciDiksi);
    },
    async revisiSaya(userId) {
      const kueri = klien.from('revisi_diksi').select('*')
        .eq('dibuat_oleh', userId).neq('status', 'draf').order('dibuat_pada', { ascending: false }).limit(BATAS_AJUAN_SAYA);
      return (await hasil(kueri) as any[]).map(keRevisiDiksi);
    },
    async antreanReview() {
      return (await hasil(klien.from('revisi_diksi').select('*').eq('status', 'diajukan').order('dibuat_pada')) as any[]).map(keRevisiDiksi);
    },
  };

  // Satu pintu tulis untuk percobaan, kuis, dan pelajaran (edge function catat-percobaan); galat HTTP membawa kode di badan.
  const panggilFungsi = async (nama: 'catat-percobaan' | 'ujian-latihan', body: Record<string, unknown>): Promise<{ data: unknown }> => {
    const { data, error } = await klien.functions.invoke(nama, { body, timeout: BATAS_FUNGSI_CEPAT_MS });
    if (error) {
      const respons = (error as { context?: Response }).context;
      const badan = await respons?.json?.().catch(() => null) as { galat?: string; ditangguhkanSampai?: string } | null | undefined;
      throw new GalatPercobaan(respons?.status ?? 0, badan?.galat ?? 'JARINGAN', badan?.ditangguhkanSampai);
    }
    return { data };
  };
  const panggilCatat = (body: Record<string, unknown>) => panggilFungsi('catat-percobaan', body);

  const pengguna: RepositoriPengguna = {
    async bacaRiwayat() { return (await hasil(klien.from('riwayat_hitung').select('*').order('disimpan_pada', { ascending: false })) as any[]).map(keRiwayat); },
    async simpanRiwayat(baris) {
      await hasil(klien.from('riwayat_hitung').upsert({ user_id: await userId(), id: baris.id, kasus: baris.kasus, judul: baris.judul, disimpan_pada: baris.disimpanPada }));
    },
    async hapusRiwayat(id) { await hasil(klien.from('riwayat_hitung').delete().eq('id', id)); },
    async bacaProgresBelajar() { return (await hasil(klien.from('progres_belajar').select('*')) as any[]).map(keProgresBelajar); },
    async simpanProgresBelajar(baris) {
      await hasil(klien.from('progres_belajar').upsert({ user_id: await userId(), pelajaran_slug: baris.pelajaranSlug, selesai: baris.selesai, diubah_pada: baris.diubahPada }));
    },
    async bacaProgresLatihan() { return (await hasil(klien.from('progres_latihan').select('*')) as any[]).map(keProgresLatihan); },
    async simpanProgresLatihan(baris) {
      await hasil(klien.from('progres_latihan').upsert({
        user_id: await userId(), soal_slug: baris.soalSlug, jenis: baris.jenis, jawaban_terakhir: baris.jawabanTerakhir,
        benar: baris.benar, jumlah_coba: baris.jumlahCoba, diubah_pada: baris.diubahPada,
      }));
    },
    async hapusSemuaProgresLatihan() { await hasil(klien.from('progres_latihan').delete().eq('user_id', await userId())); },
    async bacaPreferensi() {
      const baris = await hasil(klien.from('preferensi').select('*').maybeSingle()) as any;
      return baris ? { isi: baris.isi, diubahPada: baris.diubah_pada } : null;
    },
    async simpanPreferensi(baris) {
      await hasil(klien.from('preferensi').upsert({ user_id: await userId(), isi: baris.isi, diubah_pada: baris.diubahPada }));
    },
    async catatKegiatan(baris) {
      // 'soal' tabel kini lewat kirimPercobaan; entri lama dan kuis tanpa pilihan tidak bisa dinilai server → dibuang.
      if (baris.jenis === 'soal' || (baris.jenis === 'kuis' && baris.kodePilihan === undefined && baris.indeksPilihan === undefined)) return;
      await panggilCatat(baris.jenis === 'kuis'
        ? { jenis: 'kuis', id: baris.id, slug: baris.slug, ...(baris.kodePilihan !== undefined ? { kodePilihan: baris.kodePilihan } : { indeksPilihan: baris.indeksPilihan }), ...(baris.sesi ? { sesi: baris.sesi } : {}) }
        : { jenis: 'pelajaran', id: baris.id, slug: baris.slug });
    },
    async kirimPercobaan(kiriman) {
      const { data } = await panggilCatat({ ...kiriman });
      return data as HasilPercobaanServer;
    },
    async ujian(permintaan) { return (await panggilFungsi('ujian-latihan', { ...permintaan })).data as BalasanUjian; },
    // ponytail: satu halaman (1000 baris bawaan PostgREST); tambah paging bila seorang pelajar melewatinya.
    async bacaPercobaan() { return (await hasil(klien.from('percobaan_soal').select('*').order('diterima_pada')) as any[]).map(keBarisPercobaan); },
    async bacaRekapLatihan() {
      await userId();
      return keRekapLatihan(await hasil(klien.rpc('rekap_latihan_saya')) as any);
    },
    async bacaSoalHariIni(bab) {
      await userId();
      const { data, error } = await klien.functions.invoke(`soal-hari-ini?bab=${bab}`, { method: 'GET' });
      if (error) throw error;
      return data as SoalHariIniServer;
    },
    async bacaRekapProfil() {
      await userId();
      return keRekapProfil(await hasil(klien.rpc('rekap_profil_saya')) as any);
    },
    async bacaSekitarSaya() {
      await userId();
      return (await hasil(klien.rpc('sekitar_saya')) as any[]).map(b => ({ peringkat: b.peringkat, namaTampilan: b.nama_tampilan, xp: b.xp, saya: b.saya }));
    },
    async namaPenggunaTersedia(nama) { await userId(); return await hasil(klien.rpc('nama_pengguna_tersedia', { p_nama: nama })) as boolean; },
    async bacaRiwayatLatihan(sebelum, batas = BATAS_RIWAYAT_LATIHAN) {
      await userId();
      return (await hasil(klien.rpc('riwayat_latihan_saya', { p_sebelum: sebelum ?? null, p_batas: batas })) as any[]).map(keBarisRiwayatLatihan);
    },
    async bacaJawabanKuis(idSesi) {
      const baris = await hasil(klien.from('jawaban_kuis').select('soal_kode, indeks_pilihan, kode_pilihan').eq('id_sesi', idSesi).order('diterima_pada')) as any[];
      return baris.map(isi => ({ soalKode: isi.soal_kode, pilihan: isi.kode_pilihan ?? isi.indeks_pilihan ?? null }));
    },
    async aturPersetujuan(jenis, setuju, versi) { await hasil(klien.rpc('atur_persetujuan', { p_jenis: jenis, p_setuju: setuju, p_versi: versi })); },
    async bacaPersetujuan() { return await hasil(klien.rpc('persetujuan_saya')) as PersetujuanSaya[]; },
    async bacaPerangkat() {
      return (await hasil(klien.rpc('daftar_perangkat_saya')) as any[]).map((baris): PerangkatMasuk => ({
        idSesi: baris.id_sesi, agenPengguna: baris.agen_pengguna, masukPada: baris.masuk_pada, aktifTerakhir: baris.aktif_terakhir, perangkatIni: baris.perangkat_ini }));
    },
    async keluarkanPerangkat(idSesi) { return (await hasil(klien.rpc('keluarkan_perangkat', { p_id_sesi: idSesi }))) as number > 0; },
    async keluarkanPerangkatLain() { return await hasil(klien.rpc('keluarkan_perangkat_lain')) as number; },
    async unduhDataSaya() { return await hasil(klien.rpc('unduh_data_saya')); },
    async hapusAkun() {
      const { error } = await klien.functions.invoke('hapus-akun', { timeout: BATAS_FUNGSI_CEPAT_MS });
      if (!error) return;
      const badan = await (error as { context?: Response }).context?.json?.().catch(() => null) as { galat?: string } | null | undefined;
      throw new Error(badan?.galat ?? 'GAGAL_MENGHAPUS');
    },
    async bacaProfil() {
      const baris = await hasil(klien.from('profil').select('*').eq('user_id', await userId()).maybeSingle()) as any;
      return baris && {
        namaTampilan: baris.nama_tampilan, ikutPapanPeringkat: baris.ikut_papan_peringkat,
        tampilkanAvatar: baris.tampilkan_avatar, zonaWaktu: baris.zona_waktu,
        pushStreak: baris.push_streak, pushPeringkat: baris.push_peringkat, pushJedaSampai: baris.push_jeda_sampai,
        namaLengkap: baris.nama_lengkap, namaPengguna: baris.nama_pengguna, peran: baris.peran, institusi: baris.institusi, bio: baris.bio, publik: baris.publik,
      };
    },
    async simpanProfil(profil) {
      await hasil(klien.from('profil').upsert({
        user_id: await userId(), nama_tampilan: profil.namaTampilan.trim(), ikut_papan_peringkat: profil.ikutPapanPeringkat,
        tampilkan_avatar: profil.tampilkanAvatar, zona_waktu: profil.zonaWaktu,
        // Identitas: undefined = tidak diubah; kosong/null = dikosongkan (null di kolom).
        ...(profil.namaLengkap === undefined ? {} : { nama_lengkap: profil.namaLengkap?.trim() || null }),
        ...(profil.namaPengguna === undefined ? {} : { nama_pengguna: profil.namaPengguna?.trim().toLowerCase() || null }),
        ...(profil.peran === undefined ? {} : { peran: profil.peran || null }),
        ...(profil.institusi === undefined ? {} : { institusi: profil.institusi?.trim() || null }),
        ...(profil.bio === undefined ? {} : { bio: profil.bio?.trim() || null }),
        ...(profil.publik === undefined ? {} : { publik: profil.publik }),
        ...(profil.pushStreak === undefined ? {} : { push_streak: profil.pushStreak }),
        ...(profil.pushPeringkat === undefined ? {} : { push_peringkat: profil.pushPeringkat }),
        ...(profil.pushJedaSampai === undefined ? {} : { push_jeda_sampai: profil.pushJedaSampai }),
      }));
    },
    async simpanLangganan(langganan) {
      await hasil(klien.from('langganan_push').upsert({
        user_id: await userId(), endpoint: langganan.endpoint, p256dh: langganan.p256dh, auth: langganan.auth,
        bahasa: langganan.bahasa, gagal_berturut: 0,
      }, { onConflict: 'endpoint' }));
    },
    async hapusLangganan(endpoint) {
      await hasil(klien.from('langganan_push').delete().eq('user_id', await userId()).eq('endpoint', endpoint));
    },
    async bacaKabarPush(sejak) {
      const baris = await hasil(klien.from('kirim_push').select('kunci, jenis, judul, isi, tautan, mendesak, dikirim_pada')
        .eq('user_id', await userId()).gt('dikirim_pada', sejak).order('dikirim_pada', { ascending: false }).limit(20)) as any[];
      return baris.map(isi => ({
        kunci: isi.kunci, jenis: isi.jenis, judul: isi.judul, isi: isi.isi, tautan: isi.tautan, mendesak: isi.mendesak, dikirimPada: isi.dikirim_pada,
      }));
    },
  };

  const peringkat: RepositoriPeringkat = {
    async ringkasanSaya() {
      await userId();
      const [baris] = await hasil(klien.rpc('ringkasan_saya')) as any[];
      return {
        xpTotal: baris.xp_total, xpMingguIni: baris.xp_minggu_ini, streakSekarang: baris.streak_sekarang,
        streakTerpanjang: baris.streak_terpanjang, aktifHariIni: baris.aktif_hari_ini,
      };
    },
    async papan(periode, batas = 50) {
      return (await hasil(klien.rpc('papan_peringkat', { p_periode: periode, p_batas: batas })) as any[])
        .map((baris): BarisPeringkat => ({
          peringkat: baris.peringkat, namaTampilan: baris.nama_tampilan, avatar: baris.avatar, xp: baris.xp,
          streakSekarang: baris.streak_sekarang, saya: baris.saya,
        }));
    },
    async pekanSaya() {
      await userId();
      const [baris] = await hasil(klien.rpc('pekan_saya')) as any[];
      return {
        peringkat: baris.peringkat, peringkatPekanLalu: baris.peringkat_pekan_lalu, jumlahPeserta: baris.jumlah_peserta,
        xp: baris.xp, xpPekanLalu: baris.xp_pekan_lalu,
        asalXp: { pelajaran: baris.xp_pelajaran, soal: baris.xp_soal, kuis: baris.xp_kuis, hariAktif: baris.xp_hari },
        hariBelajar: baris.hari_belajar, hariPekanLalu: baris.hari_pekan_lalu,
      };
    },
  };

  const akun: RepositoriAkun = {
    async sesi() {
      const { data } = await klien.auth.getUser();
      const meta = data.user?.user_metadata ?? {};
      return data.user ? {
        userId: data.user.id, email: data.user.email ?? '',
        nama: meta.full_name ?? meta.name ?? null, avatar: meta.avatar_url ?? meta.picture ?? null, dibuatPada: data.user.created_at ?? null,
      } : null;
    },
    async masukGoogle(alamatKembali) {
      const { error } = await klien.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: alamatKembali } });
      if (error) throw new Error(error.message);
    },
    async keluar() { await klien.auth.signOut(); },
    async peranSaya() {
      const baris = await hasil(klien.from('peran_pengguna').select('peran').eq('user_id', await userId()).maybeSingle()) as { peran: Peran } | null;
      return baris?.peran ?? null;
    },
    async aturPeran(email: string, peran: Peran | null) { await rpc('atur_peran_email', { p_email: email, p_peran: peran }); },
    async daftarPeran() {
      return (await hasil(klien.rpc('daftar_peran')) as any[])
        .map((baris): PeranPengguna => ({ userId: baris.user_id, email: baris.email, nama: baris.nama, peran: baris.peran }));
    },
    async daftarNamaTim() {
      return (await hasil(klien.rpc('daftar_nama_tim')) as any[]).map(baris => ({ userId: baris.user_id as string, nama: baris.nama as string }));
    },
  };

  const bagikan: RepositoriBagikan = {
    async bacaPengaturan(idRiwayat) {
      const baris = await hasil(klien.from('kasus_dibagikan').select('slug, akses, email').eq('id_riwayat', idRiwayat).maybeSingle()) as any;
      return baris && { slug: baris.slug, akses: baris.akses, email: baris.email };
    },
    async daftarMilikSaya() {
      // RLS membatasi ke baris milik sendiri; 'privat' = tidak dibagikan.
      const baris = await hasil(klien.from('kasus_dibagikan').select('slug, akses, id_riwayat, diubah_pada').neq('akses', 'privat').order('diubah_pada', { ascending: false })) as any[];
      return baris.map(isi => ({ slug: isi.slug, akses: isi.akses, idRiwayat: isi.id_riwayat, diubahPada: isi.diubah_pada }));
    },
    async simpan(idRiwayat, pengaturan, kasus) {
      const { error } = await klien.from('kasus_dibagikan').upsert({
        pemilik: await userId(), id_riwayat: idRiwayat, slug: pengaturan.slug, akses: pengaturan.akses, email: pengaturan.email,
        kasus, diubah_pada: new Date().toISOString(),
      }, { onConflict: 'pemilik,id_riwayat' });
      if (error) throw new Error(error.code === '23505' ? GALAT_TAUTAN_DIPAKAI : error.message.includes(GALAT_BATAS_TAUTAN) ? GALAT_BATAS_TAUTAN : error.message);
    },
    async perbaruiKasus(idRiwayat, kasus) {
      await hasil(klien.from('kasus_dibagikan').update({ kasus, diubah_pada: new Date().toISOString() }).eq('id_riwayat', idRiwayat));
    },
    async berhenti(idRiwayat) { await hasil(klien.from('kasus_dibagikan').delete().eq('id_riwayat', idRiwayat)); },
    async tautanTersedia(slug, idRiwayat) {
      return await hasil(klien.rpc('tautan_bagikan_tersedia', { p_slug: slug, p_id_riwayat: idRiwayat })) as boolean;
    },
    async baca(slug) {
      const baris = await hasil(klien.rpc('baca_kasus_dibagikan', { p_slug: slug })) as any;
      return baris.status === 'ok' ? { status: 'ok', kasus: baris.kasus, akses: baris.akses, milikSendiri: baris.pemilik } : { status: baris.status };
    },
    async bacaPorsiLencana() { return kePorsiLencana(await hasil(klien.rpc('porsi_lencana')) as any); },
    async bacaProfilPublik(namaPengguna) {
      const baris = await hasil(klien.rpc('profil_publik', { p_nama_pengguna: namaPengguna })) as any;
      return baris ? keProfilPublik(baris) : null;
    },
  };

  const ai: RepositoriAi = {
    async bantu(permintaan) {
      const { data, error } = await klien.functions.invoke('ai-bantu', { body: permintaan, timeout: BATAS_FUNGSI_AI_MS });
      if (error) {
        // Galat HTTP dari fungsi membawa pesan Indonesia di badan respons; selain itu (jaringan) pesan umum.
        const badan = await (error as { context?: Response }).context?.json?.().catch(() => null) as { galat?: string } | null | undefined;
        throw new Error(badan?.galat ?? 'Layanan AI tidak bisa dihubungi.');
      }
      return data as { hasil: HasilAi; sisaKuota: number };
    },
  };
  return { konten, editorial, diksi, pengguna, akun, peringkat, bagikan, ai, bank: buatBankSupabase(klien), amin: buatAminSupabase(klien) };
}
