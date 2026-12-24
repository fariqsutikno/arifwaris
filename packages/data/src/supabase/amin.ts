// AMIN di Supabase: pertanyaan lewat Edge Function `amin`; percakapan, jempol, dan koin lewat tabel/fungsi F1
// (supabase/migrations/20261130000001_amin.sql). RLS: pengguna hanya membaca dan menghapus miliknya; tulis lewat fungsi.
import type { SupabaseClient } from '@supabase/supabase-js';
import type { BalasanAmin, PercakapanAmin, PesanAmin, RepositoriAmin, RingkasPercakapan } from '../amin.js';

const BATAS_DAFTAR_PERCAKAPAN = 200;
const BATAS_MUTASI = 50;

export function buatAminSupabase(klien: SupabaseClient): RepositoriAmin {
  const hasil = async <T>(janji: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> => {
    const { data, error } = await janji;
    if (error) throw new Error(error.message);
    return data;
  };
  return {
    async aminAktif() {
      const baris = await hasil(klien.from('pengaturan_fitur').select('aktif').eq('kunci', 'amin').maybeSingle());
      return baris?.aktif === true;
    },
    async aturAminAktif(aktif) {
      // Tanpa baris terubah (bukan admin, RLS menyaring diam-diam) = galat, bukan sukses palsu.
      const baris = await hasil(klien.from('pengaturan_fitur').update({ aktif }).eq('kunci', 'amin').select('kunci'));
      if (!baris?.length) throw new Error('Hanya admin yang bisa mengubah saklar AMIN.');
    },
    async tanyaAmin(permintaan) {
      const { data, error } = await klien.functions.invoke('amin', { body: permintaan, timeout: 45_000 });
      if (!error) return data as BalasanAmin;
      // Galat HTTP fungsi (401/402/400/502) membawa BalasanAmin `ok: false` di badan; selain itu jaringan.
      const konteks = (error as { context?: Response }).context;
      const badan = await konteks?.json?.().catch(() => null) as BalasanAmin | null | undefined;
      if (badan && badan.ok === false) return badan;
      // 401 dari gateway (token kedaluwarsa/tak ada) tidak membawa badan fungsi: tetap berarti belum masuk, bukan galat AI.
      return { ok: false, galat: konteks?.status === 401 ? 'BELUM_MASUK' : 'GAGAL_AI' };
    },
    async bacaDaftarPercakapanAmin() {
      const baris = await hasil(klien.from('percakapan_amin')
        // Hanya kolom yang dipakai ringkasan (pertanyaan, ada-tidaknya contoh), bukan seluruh isi jawaban.
        .select('id, halaman, judul_halaman, dibuat_pada, diperbarui_pada, pesan_amin(peran, pertanyaan:isi->>pertanyaan, contoh:isi->contoh)')
        .order('diperbarui_pada', { ascending: false }).order('pada', { referencedTable: 'pesan_amin' }).order('peran', { referencedTable: 'pesan_amin', ascending: false }).limit(BATAS_DAFTAR_PERCAKAPAN)) as any[];
      return baris.map(isi => keRingkas(isi, (isi.pesan_amin ?? []).map((p: any) => ({ peran: p.peran, isi: { pertanyaan: p.pertanyaan, contoh: p.contoh } }))));
    },
    async bacaPercakapanAmin(id) {
      const baris = await hasil(klien.from('percakapan_amin')
        .select('id, halaman, judul_halaman, dibuat_pada, diperbarui_pada, pesan_amin(id, peran, isi, biaya, nilai, pada)')
        .eq('id', id).order('pada', { referencedTable: 'pesan_amin' }).order('peran', { referencedTable: 'pesan_amin', ascending: false }).maybeSingle()) as any;
      if (!baris) return null;
      const pesan: PesanAmin[] = (baris.pesan_amin as any[]).map(p => ({ id: p.id, peran: p.peran, pada: p.pada, biaya: p.biaya, nilai: p.nilai, isi: p.isi }));
      return { ...keRingkas(baris, baris.pesan_amin), pesan } satisfies PercakapanAmin;
    },
    async hapusPercakapanAmin(id) {
      // RLS membatasi ke baris milik sendiri, jadi "semua" cukup filter yang selalu benar.
      await hasil(id ? klien.from('percakapan_amin').delete().eq('id', id) : klien.from('percakapan_amin').delete().not('id', 'is', null));
    },
    async nilaiPesanAmin(idPesan, nilai) {
      await hasil(klien.rpc('nilai_pesan_amin', { p_pesan: idPesan, p_nilai: nilai }));
    },
    async bacaSaldoKoin() {
      // saldo_saya() mengisi jatah harian lebih dulu, jadi saldo tidak basi sebelum pertanyaan pertama hari itu.
      const saldo = await hasil(klien.rpc('saldo_saya')) as number | null;
      const jatah = await hasil(klien.rpc('jatah_harian')) as number | null;
      const mutasi = await hasil(klien.from('mutasi_koin').select('id, jumlah, jenis, pada').order('pada', { ascending: false }).limit(BATAS_MUTASI)) as any[];
      return { saldo, jatah, mutasi: mutasi.map(m => ({ id: String(m.id), jumlah: m.jumlah, jenis: m.jenis, pada: m.pada })) };
    },
  };
}

function keRingkas(baris: any, pesan: { peran: string; isi: any }[]): RingkasPercakapan {
  const pertanyaan = pesan.filter(p => p.peran === 'pengguna');
  return {
    id: baris.id, halaman: baris.halaman, judulHalaman: baris.judul_halaman, dibuatPada: baris.dibuat_pada, diperbaruiPada: baris.diperbarui_pada,
    pertanyaanPertama: pertanyaan[0]?.isi?.pertanyaan ?? '', jumlahPertanyaan: pertanyaan.length,
    adaContoh: pesan.some(p => p.peran === 'amin' && !!p.isi?.contoh),
  };
}
