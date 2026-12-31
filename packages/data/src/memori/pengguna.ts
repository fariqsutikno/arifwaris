// packages/data/src/memori/pengguna.ts
// Data pengguna & akun di memori, berbagi sesi dan peran dengan buatMemori. Tiap simpan = upsert per kunci baris,
// sama dengan primary key tabel di supabase/migrations/20260926000003_pengguna.sql.
// Streak/XP/papan dihitung SQL (diuji pgTAP 06_peringkat); di memori hanya nilai yang diset tes lewat aturPeringkat.
import type {
  BacaBagikan, BarisPeringkat, KabarPush, Kegiatan, PekanSaya, KirimanPercobaan, PersetujuanSaya, LanggananPush, PeriodePeringkat, Preferensi, Profil, ProgresBelajar, ProgresLatihan, RepositoriAkun,
  RepositoriBagikan, RepositoriPengguna, RepositoriPeringkat, RingkasanPeringkat, RiwayatTersimpan,
} from '../antarmuka.js';
import { BATAS_TAUTAN_BAGIKAN, GALAT_BATAS_TAUTAN, GALAT_TAUTAN_DIPAKAI } from '../antarmuka.js';
import type { MemoriBersama } from './konten.js';
import { buatMemoriUjian, type AturUjian } from './ujian.js';

export interface NilaiPeringkat { ringkasan: RingkasanPeringkat; papan: Record<PeriodePeringkat, BarisPeringkat[]>; pekan?: PekanSaya }

export function buatMemoriPengguna(bersama: MemoriBersama): {
  pengguna: RepositoriPengguna; akun: RepositoriAkun; peringkat: RepositoriPeringkat; bagikan: RepositoriBagikan;
  aturPeringkat(nilai: NilaiPeringkat | null): void;
  /** Hanya untuk tes: jam dan penilai server ujian. */
  aturUjian(atur: AturUjian): void;
  /** Hanya untuk tes: menaruh kabar push milik pengguna tertentu (di produksi ditulis Edge Function). */
  aturKabarPush(userId: string, kabar: KabarPush[]): void;
} {
  const riwayat = new Map<string, RiwayatTersimpan>();
  const belajar = new Map<string, ProgresBelajar>();
  const latihan = new Map<string, ProgresLatihan>();
  const preferensi = new Map<string, Preferensi>();
  const kegiatan = new Map<string, Kegiatan>();
  const persetujuan = new Map<string, PersetujuanSaya>();
  const percobaan = new Map<string, KirimanPercobaan & { diterimaPada: string }>();
  const profil = new Map<string, Profil>();
  const langgananPush = new Map<string, LanggananPush>();
  const kabarPush = new Map<string, KabarPush[]>();
  let nilaiPeringkat: NilaiPeringkat | null = null;
  const ujian = buatMemoriUjian(() => pemilik());

  const pemilik = () => {
    const sesi = bersama.sesiSekarang();
    if (!sesi) throw new Error('belum masuk');
    return sesi.userId;
  };
  const kunci = (...bagian: string[]) => [pemilik(), ...bagian].join('\u0000');
  const milikSaya = <T>(peta: Map<string, T>) => {
    const awalan = pemilik() + '\u0000';
    return [...peta.entries()].filter(([kunciBaris]) => kunciBaris.startsWith(awalan)).map(([, nilai]) => nilai);
  };

  const pengguna: RepositoriPengguna = {
    ujian: ujian.layani,
    async bacaRiwayat() { return milikSaya(riwayat); },
    async simpanRiwayat(baris) { riwayat.set(kunci(baris.id), baris); },
    async hapusRiwayat(id) { riwayat.delete(kunci(id)); },
    async bacaProgresBelajar() { return milikSaya(belajar); },
    async simpanProgresBelajar(baris) { belajar.set(kunci(baris.pelajaranSlug), baris); },
    async bacaProgresLatihan() { return milikSaya(latihan); },
    async simpanProgresLatihan(baris) { latihan.set(kunci(baris.jenis, baris.soalSlug), baris); },
    async hapusSemuaProgresLatihan() { milikSaya(latihan).forEach(baris => latihan.delete(kunci(baris.jenis, baris.soalSlug))); },
    async bacaPreferensi() { return preferensi.get(kunci()) ?? null; },
    async simpanPreferensi(baris) { preferensi.set(kunci(), baris); },
    async catatKegiatan(baris) { if (!kegiatan.has(kunci(baris.id))) kegiatan.set(kunci(baris.id), baris); },
    // Penilai sungguhan hanya di server; memori mencatat apa yang diterima supaya uji antrean/gabung bisa memeriksanya.
    async kirimPercobaan(kiriman) {
      const diterimaPada = new Date().toISOString();
      if (!percobaan.has(kunci(kiriman.id))) percobaan.set(kunci(kiriman.id), { ...kiriman, diterimaPada });
      return { duplikat: false, diterimaPada, hasilKolom: null, benarSemua: null };
    },
    async bacaPercobaan() {
      return milikSaya(percobaan).map(baris => ({ id: baris.id, idSesiSoal: baris.idSesiSoal, soalId: baris.soalId, revisiSoal: baris.revisiSoal,
        jenisSoal: 'biasa', mode: baris.mode, aksi: baris.aksi, isian: baris.isian, jangkar: baris.jangkar, hasilKolom: null, benarSemua: null,
        dimulaiPadaKlien: baris.dimulaiPada, diterimaPada: baris.diterimaPada, versi: {} }));
    },
    // Rekap dan riwayat dihitung SQL dari percobaan_soal (diuji pgTAP); memori hanya menyediakan bentuk kosong.
    async bacaSoalHariIni() { pemilik(); throw new Error('soal hari ini butuh server'); },
    async bacaRekapLatihan() { pemilik(); return { perModul: [], rekor: [], perTingkat: [], perHari: [], capaianBab: [] }; },
    async bacaRekapProfil() {
      pemilik();
      return { rekap: { perModul: [], rekor: [], perTingkat: [], perHari: [], capaianBab: [] }, kecakapan: [],
        mingguIni: { soal: 0, soalLalu: 0, persenMandiri: null, persenMandiriLalu: null, xp: 0, xpLalu: 0, hari: [], hariLalu: 0, hariIni: new Date().toISOString().slice(0, 10) },
        kolomTersulit: null, rekorPribadi: { streakTerpanjang: 0, sulitTercepat: null, kuisPenuh: 0 }, lencana: { didapat: [], kemajuan: [] } };
    },
    async bacaSekitarSaya() { pemilik(); return []; },
    async namaPenggunaTersedia(nama) {
      pemilik();
      return ![...profil.entries()].some(([kunciBaris, isi]) => isi.namaPengguna === nama && kunciBaris !== kunci());
    },
    async bacaRiwayatLatihan() { pemilik(); return []; },
    async bacaJawabanKuis() { pemilik(); return []; },
    async aturPersetujuan(jenis, setuju, versi) {
      persetujuan.set(kunci(jenis), { jenis, setuju, versi });
      if (jenis === 'papan_peringkat') {
        const lama = profil.get(kunci());
        if (lama || setuju) profil.set(kunci(), { namaTampilan: 'Pengguna', tampilkanAvatar: false, zonaWaktu: 'Asia/Jakarta', ...lama, ikutPapanPeringkat: setuju });
      } else if (jenis === 'profil_publik' && !setuju) {
        const lama = profil.get(kunci());
        if (lama) profil.set(kunci(), { ...lama, publik: false });
      }
    },
    async bacaPersetujuan() { return milikSaya(persetujuan); },
    // Memori = satu perangkat; tidak ada sesi lain yang bisa dikeluarkan.
    async bacaPerangkat() { return [{ idSesi: 'memori', agenPengguna: null, masukPada: new Date().toISOString(), aktifTerakhir: new Date().toISOString(), perangkatIni: true }]; },
    async keluarkanPerangkat() { return false; },
    async keluarkanPerangkatLain() { return 0; },
    async unduhDataSaya() {
      return { riwayat_hitung: milikSaya(riwayat), progres_belajar: milikSaya(belajar), progres_latihan: milikSaya(latihan), log_kegiatan: milikSaya(kegiatan),
        percobaan_soal: milikSaya(percobaan), persetujuan: milikSaya(persetujuan) };
    },
    async hapusAkun() {
      for (const peta of [riwayat, belajar, latihan, preferensi, kegiatan, percobaan, persetujuan, profil, langgananPush] as Array<Map<string, unknown>>) {
        const awalan = pemilik() + '\u0000';
        for (const kunciBaris of [...peta.keys()]) if (kunciBaris.startsWith(awalan)) peta.delete(kunciBaris);
      }
    },
    async bacaProfil() { return profil.get(kunci()) ?? null; },
    async simpanProfil(baris) {
      // Meniru trigger publik_wajib_setuju (diuji pgTAP 43).
      const lama = profil.get(kunci());
      const publik = baris.publik ?? lama?.publik;
      if (publik && (!(baris.namaPengguna ?? lama?.namaPengguna) || !persetujuan.get(kunci('profil_publik'))?.setuju)) throw new Error('PUBLIK_BELUM_DISETUJUI');
      profil.set(kunci(), { ...lama, ...baris, ...(publik === undefined ? {} : { publik }), namaTampilan: baris.namaTampilan.trim() });
    },
    async simpanLangganan(baris) { langgananPush.set(kunci(baris.endpoint), baris); },
    async hapusLangganan(endpoint) { langgananPush.delete(kunci(endpoint)); },
    async bacaKabarPush(sejak) { return (kabarPush.get(pemilik()) ?? []).filter(isi => isi.dikirimPada > sejak); },
  };

  // null = layanan tak terjangkau, supaya tes bisa memeriksa tampilan saat gagal.
  const layanan = () => {
    if (!nilaiPeringkat) throw new Error('layanan peringkat tidak tersedia');
    return nilaiPeringkat;
  };
  const peringkat: RepositoriPeringkat = {
    async ringkasanSaya() { pemilik(); return layanan().ringkasan; },
    async papan(periode, batas = 50) {
      const semua = layanan().papan[periode];
      return semua.filter((baris, urutan) => urutan < batas || baris.saya);
    },
    async pekanSaya() {
      pemilik();
      const { pekan } = layanan();
      if (!pekan) throw new Error('layanan peringkat tidak tersedia');
      return pekan;
    },
  };

  // Meniru kasus_dibagikan + baca_kasus_dibagikan (diuji pgTAP 15_bagikan).
  const dibagikan = new Map<string, { pemilik: string; idRiwayat: string; slug: string; akses: 'privat' | 'tautan' | 'email'; email: string[]; kasus: unknown; diubahPada: string }>();
  const barisSaya = (idRiwayat: string) => dibagikan.get(kunci(idRiwayat));
  const bagikan: RepositoriBagikan = {
    async bacaPengaturan(idRiwayat) {
      const baris = barisSaya(idRiwayat);
      return baris ? { slug: baris.slug, akses: baris.akses, email: baris.email } : null;
    },
    async daftarMilikSaya() {
      const awalan = pemilik() + '\u0000';
      return [...dibagikan.entries()].filter(([kunciBaris, baris]) => kunciBaris.startsWith(awalan) && baris.akses !== 'privat')
        .map(([, baris]) => ({ slug: baris.slug, akses: baris.akses, idRiwayat: baris.idRiwayat, diubahPada: baris.diubahPada }))
        .sort((kiri, kanan) => kanan.diubahPada.localeCompare(kiri.diubahPada));
    },
    async simpan(idRiwayat, pengaturan, kasus) {
      if ([...dibagikan.values()].some(baris => baris.slug === pengaturan.slug && !(baris.pemilik === pemilik() && baris.idRiwayat === idRiwayat))) {
        throw new Error(GALAT_TAUTAN_DIPAKAI);
      }
      const milikSaya = [...dibagikan.values()].filter(baris => baris.pemilik === pemilik());
      if (!barisSaya(idRiwayat) && milikSaya.length >= BATAS_TAUTAN_BAGIKAN) throw new Error(GALAT_BATAS_TAUTAN);
      dibagikan.set(kunci(idRiwayat), { pemilik: pemilik(), idRiwayat, ...pengaturan, kasus, diubahPada: new Date().toISOString() });
    },
    async perbaruiKasus(idRiwayat, kasus) { const baris = barisSaya(idRiwayat); if (baris) { baris.kasus = kasus; baris.diubahPada = new Date().toISOString(); } },
    async berhenti(idRiwayat) { dibagikan.delete(kunci(idRiwayat)); },
    async tautanTersedia(slug, idRiwayat) {
      return ![...dibagikan.values()].some(baris => baris.slug === slug && !(baris.pemilik === pemilik() && baris.idRiwayat === idRiwayat));
    },
    async bacaProfilPublik(namaPengguna) {
      const baris = [...profil.values()].find(isi => isi.publik && isi.namaPengguna === namaPengguna.toLowerCase());
      if (!baris) return null;
      return { namaLengkap: baris.namaLengkap ?? null, namaPengguna: baris.namaPengguna!, peran: baris.peran ?? null, institusi: baris.institusi ?? null, bio: baris.bio ?? null,
        foto: null, bergabung: new Date(0).toISOString(), rekap: { perModul: [], rekor: [], perTingkat: [], perHari: [], capaianBab: [] }, kecakapan: [],
        rekorPribadi: { streakTerpanjang: 0, sulitTercepat: null, kuisPenuh: 0 }, lencana: { didapat: [], kemajuan: [] } };
    },
    async bacaPorsiLencana() { return { pelajar: 0, porsi: [] }; },
    async baca(slug): Promise<BacaBagikan> {
      const sesi = bersama.sesiSekarang();
      const baris = [...dibagikan.values()].find(isi => isi.slug === slug);
      const milikSendiri = !!sesi && baris?.pemilik === sesi.userId;
      if (!baris || (baris.akses === 'privat' && !milikSendiri)) return { status: 'tidak_ada' };
      const diizinkan = milikSendiri || baris.akses === 'tautan'
        || (baris.akses === 'email' && !!sesi && baris.email.some(surel => surel.toLowerCase() === sesi.email.toLowerCase()));
      if (!diizinkan) return { status: sesi ? 'tidak_boleh' : 'perlu_masuk' };
      return { status: 'ok', kasus: baris.kasus, akses: baris.akses, milikSendiri };
    },
  };

  // akun kini satu sumber di buatMemori (bersama), supaya aturPeran berbasis email tidak diduplikasi di sini.
  const akun: RepositoriAkun = bersama.akun;

  return { pengguna, akun, peringkat, bagikan, aturPeringkat: nilai => { nilaiPeringkat = nilai; }, aturUjian: ujian.atur, aturKabarPush: (userId, kabar) => { kabarPush.set(userId, kabar); } };
}
