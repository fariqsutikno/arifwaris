// Tiruan edge function `ujian-latihan` di memori, untuk uji layar. Aturan sebenarnya hidup di SQL (spec 2026-12-31); di sini
// bentuk badan (ketat, mengikuti logika.ts) dan perilaku yang dilihat klien. Penilaian diberikan uji lewat `atur`; null = tertunda.
import { GalatPercobaan, type BalasanUjian, type NilaiSoalSesi, type PermintaanUjian, type SesiUjian } from '../antarmuka.js';

export interface AturUjian { sekarang?: () => number; nilai?: (sesi: SesiUjian) => Record<string, NilaiSoalSesi> | null }

const DETIK_TOLERANSI = 3; // sama dengan langgar_sesi_ujian di migrasi sesi_ujian
const BATAS_PELANGGARAN = 5;
const KELONGGARAN_MS = 15_000;
const MS_PER_MENIT = 60_000;
const DETIK_PER_SOAL_KUIS = 36;
const KELIPATAN_DETIK = 30;
/** Penangguhan pertama; jenjang berikutnya urusan SQL. */
const MS_TANGGUH = 43_200_000;
const TAMBAH_MAKS = 10;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KUNCI_SAH: Record<PermintaanUjian['aksi'], string> = {
  keadaan: '', mulai: 'id sifat jenis soal menitPerSoal kodePaket modulTerkunci', simpan: 'id jawaban', kirim: 'id jawaban',
  tambah: 'id urutan', langgar: 'id idKejadian jenis detik',
};

function bentukSah(permintaan: PermintaanUjian): boolean {
  const { aksi, ...isi } = permintaan;
  if (Object.keys(isi).some(kunci => !KUNCI_SAH[aksi].split(' ').includes(kunci))) return false;
  if (permintaan.aksi === 'keadaan') return true;
  if (!UUID.test(permintaan.id)) return false;
  if (permintaan.aksi === 'langgar') return UUID.test(permintaan.idKejadian) && ['tab', 'fokus', 'layar'].includes(permintaan.jenis);
  if (permintaan.aksi === 'simpan' || permintaan.aksi === 'kirim') {
    return Object.values(permintaan.jawaban).every(draf => typeof draf === 'object' || /^p[0-9a-f]{8}$/.test(String(draf)));
  }
  if (permintaan.aksi === 'tambah') return permintaan.urutan >= 1;
  if (permintaan.aksi !== 'mulai') return true;
  const kuis = permintaan.jenis === 'kuis';
  return (!kuis || !!permintaan.kodePaket) && permintaan.soal.every(soal => Object.keys(soal).length === 3
    && (kuis ? soal.idSesiSoal === '' && soal.revisiSoal === null : UUID.test(soal.idSesiSoal) && (soal.revisiSoal === null || UUID.test(soal.revisiSoal))));
}

export function buatMemoriUjian(pemilik: () => string) {
  const sesiPengguna = new Map<string, SesiUjian>();
  const tangguhan = new Map<string, number>();
  const kejadian = new Set<string>();
  let sekarang = Date.now;
  let nilai: NonNullable<AturUjian['nilai']> = () => ({});
  const iso = (ms: number) => new Date(ms).toISOString();

  const tutup = (sesi: SesiUjian, alasan: NonNullable<SesiUjian['alasanSelesai']>) => {
    sesi.selesaiPada = iso(Math.min(sekarang(), Date.parse(sesi.batasPada)));
    sesi.alasanSelesai = alasan;
    sesi.hasil = nilai(sesi);
  };
  const lewat = (sesi: SesiUjian) => sekarang() > Date.parse(sesi.batasPada) + KELONGGARAN_MS;

  async function layani(permintaan: PermintaanUjian): Promise<BalasanUjian> {
    if (!bentukSah(permintaan)) throw new GalatPercobaan(400, 'BENTUK_TIDAK_SAH');
    const userId = pemilik();
    let sesi = sesiPengguna.get(userId) ?? null;
    if (sesi && !sesi.selesaiPada && lewat(sesi)) tutup(sesi, 'waktu');
    // Dibaca saat dipakai: pelanggaran terakhir baru menangguhkan di tengah permintaan.
    const ditangguhkan = () => { const sampai = tangguhan.get(userId); return sampai !== undefined && sampai > sekarang() ? iso(sampai) : null; };
    const balas = (): BalasanUjian => structuredClone({ sekarang: iso(sekarang()), sesi, ditangguhkanSampai: ditangguhkan() });

    if (permintaan.aksi === 'keadaan') {
      // Penilaian yang tertunda dicoba lagi, seperti `bereskan` di server.
      if (sesi?.selesaiPada && !sesi.hasil) sesi.hasil = nilai(sesi);
      return balas();
    }
    if (permintaan.aksi === 'mulai') {
      if (sesi?.id === permintaan.id) return balas();
      const sampai = ditangguhkan();
      if (sampai && permintaan.sifat === 'ujian') throw new GalatPercobaan(403, 'DITANGGUHKAN', sampai);
      if (sesi && !sesi.selesaiPada) throw new GalatPercobaan(409, 'SESI_MASIH_BERJALAN');
      const lamaMs = permintaan.jenis === 'hitung' ? permintaan.soal.length * permintaan.menitPerSoal! * MS_PER_MENIT
        : Math.max(1, Math.round((permintaan.soal.length * DETIK_PER_SOAL_KUIS) / KELIPATAN_DETIK)) * KELIPATAN_DETIK * 1000;
      sesi = {
        id: permintaan.id, sifat: permintaan.sifat, jenis: permintaan.jenis, kodePaket: permintaan.kodePaket ?? null, modulTerkunci: permintaan.modulTerkunci ?? null,
        soal: permintaan.soal, jawaban: {}, mulaiPada: iso(sekarang()), batasPada: iso(sekarang() + lamaMs), kaliTambah: 0, pelanggaran: 0,
        selesaiPada: null, alasanSelesai: null, hasil: null,
      };
      sesiPengguna.set(userId, sesi);
      return balas();
    }
    if (!sesi || sesi.id !== permintaan.id) throw new GalatPercobaan(404, 'SESI_TIDAK_ADA');
    if (sesi.selesaiPada) return balas();
    if ('jawaban' in permintaan && Object.keys(permintaan.jawaban).some(kode => !sesi.soal.some(soal => soal.kode === kode))) {
      throw new GalatPercobaan(400, 'SOAL_BUKAN_DI_SESI');
    }
    if (permintaan.aksi === 'simpan') Object.assign(sesi.jawaban, permintaan.jawaban);
    else if (permintaan.aksi === 'tambah') {
      if (permintaan.urutan <= sesi.kaliTambah) return balas();
      if (permintaan.urutan !== sesi.kaliTambah + 1) throw new GalatPercobaan(409, 'URUTAN_TIDAK_SAH');
      if (sesi.kaliTambah >= TAMBAH_MAKS) throw new GalatPercobaan(409, 'BATAS_TAMBAH');
      if (Date.parse(sesi.batasPada) - sekarang() > MS_PER_MENIT) throw new GalatPercobaan(409, 'BELUM_BOLEH_TAMBAH');
      sesi.kaliTambah++;
      sesi.batasPada = iso(Date.parse(sesi.batasPada) + MS_PER_MENIT);
    } else if (permintaan.aksi === 'langgar') {
      if (sesi.sifat !== 'ujian') throw new GalatPercobaan(400, 'BUKAN_UJIAN');
      if (permintaan.detik <= DETIK_TOLERANSI) return balas();
      if (!kejadian.has(permintaan.idKejadian)) { kejadian.add(permintaan.idKejadian); sesi.pelanggaran++; }
      if (sesi.pelanggaran >= BATAS_PELANGGARAN) { tutup(sesi, 'dihentikan'); tangguhan.set(userId, sekarang() + MS_TANGGUH); }
    } else {
      Object.assign(sesi.jawaban, permintaan.jawaban);
      tutup(sesi, 'dikirim');
    }
    return balas();
  }

  return { layani, atur: (atur: AturUjian) => { sekarang = atur.sekarang ?? sekarang; nilai = atur.nilai ?? nilai; } };
}
