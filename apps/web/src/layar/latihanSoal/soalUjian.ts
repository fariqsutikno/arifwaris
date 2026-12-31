// Dari kode soal ke soal ujian yang siap ditampilkan dan dinilai (tanpa UI). Menerima: kode soal + ujian yang memuatnya.
// Memutuskan: tabel isian dan sel jangkarnya, jawaban yang tersimpan, nilainya. Menyerahkan: kejadian percobaan 'buka' saat mulai
// dan 'kirim' saat selesai. Kirim lewat tombol dan lewat waktu habis memakai jalur yang sama: isian tersimpan di perangkat.

import type { BalasanUjian, SoalSesi } from '@waris/data';
import type { IdOrang } from '@waris/engine';
import {
  jalankan, jenisSoalDari, REVISI_SOAL_BANK, kasusDariSoal, nilaiSemuaKolom, pilihJangkar, putusanUjian, susunSoalGharqa, susunTabelSoal,
  type HasilKolom, type HasilTampil, type IsianTabel, type Jangkar, type KejadianPercobaan, type KeputusanGharqa, type PercobaanTabel, type TabelSoal,
} from '@waris/latihan';
import { acakDariBenih } from '../../acakBerbenih';
import { cariSoal, revisiIdSoal } from '../../bank/soalBank';
import { catatPredikatSoal } from '../../bantuanSoal';
import { namaOrang } from '../../format';
import { lengkapiPenerimaMunasakhat } from '../../hasil/penerimaMunasakhat';
import { ringkas, type RingkasanHasil } from '../../hasil/ringkasan';
import { selTertutupTerhalang } from '../../hasil/TabelLatihan';
import { idAcak } from '../../idAcak';
import { bacaIsianSoal, hapusIsianUjian, kunciIsianUjian, simpanIsianSoal, simpanKeputusanGharqa } from '../../isianSoal';
import type { Kasus } from '../../kasus';
import { catatPercobaan } from '../../percobaan';
import { VERSI_ENGINE } from '../../versi';
import { predikatDari } from '../../tanggaBantuan';
import { bacaUjianHitung, hapusUjianHitung, simpanUjianHitung, type RencanaUjian, type SoalUjian, type UjianHitung } from '../../ujianHitung';
import { keJamPerangkat, panggilUjian } from '../../ujian/server';
import { tandaiSoalDikerjakan } from './tandaiSoalDikerjakan';
import { DETIK_AKTIF_MAKS } from './waktuAktif';

const ISIAN_KOSONG: IsianTabel = { kepala: {}, sel: {} };
const MS_PER_MENIT = 60_000;
const MS_PER_DETIK = 1000;

export interface BagianUjian {
  /** Mayit pemilik harta (gharqa); soal bertabel tunggal memakai ''. */
  mayit: string;
  tabel: TabelSoal;
  jangkar: Jangkar | null;
  /** Kunci isian tersimpan di perangkat. */
  kodeIsian: string;
}

export interface SoalUjianSiap {
  kode: string;
  revisi: string;
  kasus: Kasus;
  tampil: HasilTampil;
  ringkasan: RingkasanHasil;
  namaDari: (id: IdOrang) => string;
  bagian: BagianUjian[];
  /** Hanya gharqa: keputusan yang benar; dikunci sekali sebelum tabelnya terbuka. */
  keputusanSoal: KeputusanGharqa | null;
}

/** null = kodenya tak dikenal atau belum punya tabel isian, jadi tidak bisa diujikan. */
export function susunSoalUjian(kode: string, idUjian: string): SoalUjianSiap | null {
  const soal = cariSoal(kode);
  if (!soal) return null;
  const kasus = kasusDariSoal(soal.kasus);
  const tampil = jalankan(kasus);
  if (tampil.jenis === 'menunggu' || tampil.jenis === 'galat') return null;
  const dasar = ringkas(kasus, tampil);
  const ringkasan = tampil.jenis === 'munasakhat' && tampil.hasil.status === 'OK' ? lengkapiPenerimaMunasakhat(dasar, kasus.graf, tampil.hasil) : dasar;
  const namaDari = (id: IdOrang) => namaOrang(kasus.graf, ringkasan.statusOrang, id);
  const benih = `${idUjian}:${kode}`;
  const umum = { kode, revisi: revisiIdSoal(kode), kasus, tampil, ringkasan, namaDari };
  if (tampil.jenis === 'gharqa') {
    const susunan = susunSoalGharqa(tampil.hasil, namaDari);
    if ('status' in susunan) return null;
    return {
      ...umum, keputusanSoal: susunan.keputusan,
      bagian: susunan.harta.map(({ mayit, tabel }, indeks) => ({ mayit, tabel, jangkar: pilihJangkar(tabel, acakDariBenih(`${benih}:${indeks}`)), kodeIsian: kunciIsianUjian(kode, mayit) })),
    };
  }
  if (tampil.hasil.status !== 'OK') return null;
  const tabel = susunTabelSoal(tampil.hasil, namaDari);
  if ('status' in tabel) return null;
  return { ...umum, keputusanSoal: null, bagian: [{ mayit: '', tabel, jangkar: pilihJangkar(tabel, acakDariBenih(benih)), kodeIsian: kunciIsianUjian(kode) }] };
}

export const bacaKeputusanUjian = (soal: SoalUjianSiap): KeputusanGharqa | null => bacaIsianSoal(kunciIsianUjian(soal.kode), soal.revisi)?.keputusan ?? null;
const bacaIsianBagian = (soal: SoalUjianSiap, bagian: BagianUjian): IsianTabel => bacaIsianSoal(bagian.kodeIsian, soal.revisi)?.isian ?? ISIAN_KOSONG;

/** Semua kotak terisi; gharqa: keputusannya terkunci, dan tabelnya penuh bila keputusan itu membukanya. */
export function sudahLengkap(soal: SoalUjianSiap): boolean {
  if (soal.keputusanSoal !== null) {
    const keputusan = bacaKeputusanUjian(soal);
    if (keputusan !== soal.keputusanSoal) return keputusan !== null;
  }
  return soal.bagian.every(bagian => {
    const isian = bacaIsianBagian(soal, bagian);
    return nilaiSemuaKolom(bagian.tabel, isian, bagian.jangkar).every(kolom =>
      kolom.sel.every(sel => !sel.kosong || selTertutupTerhalang(bagian.tabel, isian, sel.idBaris, kolom.idKolom)));
  });
}

export interface PenilaianUjian {
  benar: number;
  total: number;
  benarSemua: boolean;
  perBagian: ReadonlyMap<string, HasilKolom[]>;
  keputusan: KeputusanGharqa | null;
  /** null = keputusan gharqa belum dikunci, jadi tidak ada jawaban untuk dikirim. */
  percobaan: PercobaanTabel | null;
}

export function nilaiSoalUjian(soal: SoalUjianSiap): PenilaianUjian {
  const { bagian, keputusanSoal } = soal;
  const keputusan = keputusanSoal === null ? null : bacaKeputusanUjian(soal);
  const keputusanBenar = keputusan === keputusanSoal;
  const dinilai = keputusanBenar ? bagian.map(isi => ({ ...isi, isian: bacaIsianBagian(soal, isi) })) : [];
  const perBagian = new Map(dinilai.map(({ mayit, tabel, isian, jangkar }) => [mayit, nilaiSemuaKolom(tabel, isian, jangkar)]));
  const hasilKolom = [...perBagian.values()].flat();
  const { benar } = putusanUjian(hasilKolom);
  const total = bagian.reduce((jumlah, { tabel, jangkar }) => jumlah + nilaiSemuaKolom(tabel, ISIAN_KOSONG, jangkar).length, 0);
  const benarSemua = keputusanBenar && benar === total;
  const dasar = { mode: 'ujian', aksi: 'kirim', hasilKolom, benarSemua } as const;
  const percobaan: PercobaanTabel | null = keputusanSoal === null ? { ...dasar, isian: dinilai[0]!.isian, jangkar: dinilai[0]!.jangkar }
    : keputusan === null ? null
    : { ...dasar, isian: ISIAN_KOSONG, jangkar: null, gharqa: { keputusan, harta: dinilai.map(({ mayit, isian, jangkar }) => ({ mayit, isian, jangkar })) } };
  return { benar, total, benarSemua, perBagian, keputusan, percobaan };
}

function catatKejadian(ujian: UjianHitung, { idSesiSoal, kunciTabel }: SoalUjian, soal: SoalUjianSiap, bagian: Pick<KejadianPercobaan, 'aksi'> & Partial<KejadianPercobaan>): void {
  catatPercobaan({
    id: idAcak(), idSesiSoal, soalId: soal.kode, revisiSoal: soal.revisi, jenisSoal: jenisSoalDari(soal.kasus, soal.tampil),
    mode: 'ujian', konteks: { jenis: 'mandiri' }, isian: null, jangkar: null, hasilKolom: null, benarSemua: false,
    dimulaiPada: new Date(ujian.mulaiPada).toISOString(),
    versi: { engine: VERSI_ENGINE, ruleset: soal.kasus.madzhab ?? 'syafii', madzhab: 'bawaan', kunci: kunciTabel },
    ...bagian,
  });
}

/** Memulai di server; waktu, urutan soal, dan tenggatnya mengikuti balasan. `id` sama = permintaan diulang, bukan ujian kedua. */
export async function mulaiUjianHitungAkun(id: string, { soal: daftarKode, menitPerSoal, sifat }: RencanaUjian): Promise<void> {
  const daftarSiap = daftarKode.map(kode => susunSoalUjian(kode, id)).filter((soal): soal is SoalUjianSiap => soal !== null);
  const soal: SoalSesi[] = daftarSiap.map(({ kode, revisi }) => ({ kode, idSesiSoal: idAcak(), revisiSoal: revisi === REVISI_SOAL_BANK ? null : revisi }));
  const balasan = await panggilUjian({ aksi: 'mulai', id, sifat, jenis: 'hitung', soal, menitPerSoal });
  terapkanSesiHitung(balasan);
  const ujian = bacaUjianHitung()!;
  daftarSiap.forEach((siap, indeks) => catatKejadian(ujian, ujian.soal[indeks]!, siap, { aksi: 'buka' }));
}

/** Draf untuk server, per kode soal. Keputusan gharqa yang belum dikunci tidak dikirim. */
export function jawabanUjian(idUjian: string, daftarKode: readonly string[]): Record<string, unknown> {
  return Object.fromEntries(daftarKode.flatMap((kode): [string, unknown][] => {
    const soal = susunSoalUjian(kode, idUjian);
    const percobaan = soal && nilaiSoalUjian(soal).percobaan;
    if (!percobaan) return [];
    return [[kode, percobaan.gharqa ? { gharqa: percobaan.gharqa } : { isian: percobaan.isian, jangkar: percobaan.jangkar }]];
  }));
}

interface DrafSoal { isian?: IsianTabel; gharqa?: { keputusan: KeputusanGharqa; harta: Array<{ mayit: string; isian: IsianTabel }> } }

/** Menimpa isian perangkat dengan draf server; tanpa draf = tabel kosong. */
function tulisDraf(soal: SoalUjianSiap, draf: DrafSoal | undefined): void {
  if (draf?.gharqa) simpanKeputusanGharqa(kunciIsianUjian(soal.kode), draf.gharqa.keputusan, soal.revisi);
  for (const { mayit, kodeIsian } of soal.bagian) {
    const isian = draf?.gharqa ? draf.gharqa.harta.find(harta => harta.mayit === mayit)?.isian : draf?.isian;
    // Kunci tabel biasa sama dengan kunci keputusan gharqa, jadi gharqa tanpa draf harta tidak boleh menimpanya.
    if (isian || soal.keputusanSoal === null) simpanIsianSoal(kodeIsian, isian ?? ISIAN_KOSONG, 0, soal.revisi);
  }
}

/** Menyalin sesi server ke perangkat; sesi yang sudah ditutup dicatat sekali lewat jalur yang sama dengan ujian lokal. */
export function terapkanSesiHitung({ sesi, sekarang, ditangguhkanSampai }: BalasanUjian): void {
  const lama = bacaUjianHitung();
  if (sesi?.jenis !== 'hitung') {
    if (lama && lama.selesaiPada === undefined) hapusUjianHitung();
    return;
  }
  const sama = lama?.id === sesi.id ? lama : null;
  if (sama?.selesaiPada !== undefined) {
    // Nilai yang tadinya tertunda menyusul; isian dan catatan perangkat tidak diulang.
    if (!sama.hasil && sesi.hasil) simpanUjianHitung({ ...sama, hasil: sesi.hasil });
    return;
  }
  if (!sama) hapusIsianUjian();
  const belumTerkirim = sesi.selesaiPada ? [] : sama?.belumTerkirim ?? [];
  const ujian: UjianHitung = {
    id: sesi.id, sifat: sesi.sifat, soal: sesi.soal.map(({ kode, idSesiSoal }) => ({ kode, idSesiSoal, kunciTabel: '' })),
    mulaiPada: keJamPerangkat(sesi.mulaiPada, sekarang), batasPada: keJamPerangkat(sesi.batasPada, sekarang),
    kaliTambah: sesi.kaliTambah, pelanggaran: sesi.sifat === 'tryout' ? sama?.pelanggaran ?? 0 : sesi.pelanggaran, belumTerkirim,
  };
  for (const { kode } of sesi.soal) {
    const soal = susunSoalUjian(kode, sesi.id);
    const draf = sesi.jawaban[kode] as DrafSoal | undefined;
    if (soal && !belumTerkirim.includes(kode) && (draf || sesi.selesaiPada)) tulisDraf(soal, draf);
  }
  simpanUjianHitung(ujian);
  if (!sesi.selesaiPada) return;
  const selesai = selesaikanUjianHitung(sesi.alasanSelesai === 'waktu', keJamPerangkat(sesi.selesaiPada, sekarang))!;
  simpanUjianHitung({ ...selesai, hasil: sesi.hasil, dihentikan: sesi.alasanSelesai === 'dihentikan', ditangguhkanSampai });
}

/** Menilai dan mencatat semua soal, sekali saja: ujian yang sudah dikirim (mis. dari tab lain) dikembalikan apa adanya. */
export function selesaikanUjianHitung(olehWaktu: boolean, sekarang = Date.now()): UjianHitung | null {
  const ujian = bacaUjianHitung();
  if (!ujian || ujian.selesaiPada !== undefined) return ujian;
  const selesaiPada = Math.min(sekarang, ujian.batasPada);
  const selesai: UjianHitung = { ...ujian, selesaiPada, olehWaktu };
  simpanUjianHitung(selesai);
  // Lama mengerjakan hanya diketahui per ujian, jadi rekor waktu per soal hanya ada untuk ujian satu soal.
  const detikAktif = ujian.soal.length === 1 ? Math.min(Math.max(0, Math.floor((selesaiPada - ujian.mulaiPada) / MS_PER_DETIK)), DETIK_AKTIF_MAKS) : undefined;
  for (const soalUjian of ujian.soal) {
    const siap = susunSoalUjian(soalUjian.kode, ujian.id);
    if (!siap) continue;
    const { percobaan, benarSemua } = nilaiSoalUjian(siap);
    if (percobaan) {
      const { gharqa, isian, jangkar, hasilKolom } = percobaan;
      catatKejadian(ujian, soalUjian, siap, {
        aksi: 'kirim', hasilKolom, benarSemua, ...(gharqa ? { gharqa } : { isian, jangkar }), ...(benarSemua && detikAktif !== undefined ? { detikAktif } : {}),
      });
    }
    // Selain benar semua, kuncinya sudah terlihat sesudah dikirim, jadi sama dengan jawaban dibuka.
    catatPredikatSoal(soalUjian.kode, predikatDari({ petunjuk: false, dibuka: !benarSemua }), detikAktif);
    tandaiSoalDikerjakan(cariSoal(soalUjian.kode)!, benarSemua);
  }
  return selesai;
}
