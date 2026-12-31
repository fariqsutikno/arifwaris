// Dari kode soal ke soal ujian yang siap ditampilkan dan dinilai (tanpa UI). Menerima: kode soal + ujian yang memuatnya.
// Memutuskan: tabel isian dan sel jangkarnya, jawaban yang tersimpan, nilainya. Menyerahkan: kejadian percobaan 'buka' saat mulai
// dan 'kirim' saat selesai. Kirim lewat tombol dan lewat waktu habis memakai jalur yang sama: isian tersimpan di perangkat.

import type { IdOrang } from '@waris/engine';
import {
  jalankan, jenisSoalDari, kasusDariSoal, nilaiSemuaKolom, pilihJangkar, putusanUjian, susunSoalGharqa, susunTabelSoal,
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
import { bacaIsianSoal, hapusIsianUjian, kunciIsianUjian } from '../../isianSoal';
import type { Kasus } from '../../kasus';
import { catatPercobaan, ringkasKunciTabel } from '../../percobaan';
import { VERSI_ENGINE } from '../../versi';
import { predikatDari } from '../../tanggaBantuan';
import { bacaUjianHitung, simpanUjianHitung, type SoalUjian, type UjianHitung } from '../../ujianHitung';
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

const hashKunci = async ({ bagian, keputusanSoal }: SoalUjianSiap): Promise<string> => {
  const daftar = await Promise.all(bagian.map(({ tabel }) => ringkasKunciTabel(tabel)));
  return (keputusanSoal === null ? daftar : [keputusanSoal, ...daftar]).join('|');
};

function catatKejadian(ujian: UjianHitung, { idSesiSoal, kunciTabel }: SoalUjian, soal: SoalUjianSiap, bagian: Pick<KejadianPercobaan, 'aksi'> & Partial<KejadianPercobaan>): void {
  catatPercobaan({
    id: idAcak(), idSesiSoal, soalId: soal.kode, revisiSoal: soal.revisi, jenisSoal: jenisSoalDari(soal.kasus, soal.tampil),
    mode: 'ujian', konteks: { jenis: 'mandiri' }, isian: null, jangkar: null, hasilKolom: null, benarSemua: false,
    dimulaiPada: new Date(ujian.mulaiPada).toISOString(),
    versi: { engine: VERSI_ENGINE, ruleset: soal.kasus.madzhab ?? 'syafii', madzhab: 'bawaan', kunci: kunciTabel },
    ...bagian,
  });
}

/** Ujian baru dari tabel kosong; jawaban ujian sebelumnya dibuang. Waktu semua soal dijumlah jadi satu tenggat. */
export async function mulaiUjianHitung(daftarKode: readonly string[], menitPerSoal: number, sekarang: () => number = Date.now): Promise<void> {
  const id = idAcak();
  const daftarSiap = daftarKode.map(kode => susunSoalUjian(kode, id)).filter((soal): soal is SoalUjianSiap => soal !== null);
  const soal = await Promise.all(daftarSiap.map(async siap => ({ kode: siap.kode, idSesiSoal: idAcak(), kunciTabel: await hashKunci(siap) })));
  const mulaiPada = sekarang();
  const ujian: UjianHitung = { id, soal, mulaiPada, batasPada: mulaiPada + soal.length * menitPerSoal * MS_PER_MENIT, kaliTambah: 0 };
  hapusIsianUjian();
  simpanUjianHitung(ujian);
  daftarSiap.forEach((siap, indeks) => catatKejadian(ujian, soal[indeks]!, siap, { aksi: 'buka' }));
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
