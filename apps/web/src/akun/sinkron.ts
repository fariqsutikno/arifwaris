// Sinkron data pengguna dengan akun (spec akun pengguna "Penggabungan", "Sinkron", "Keluar").
// Saat dibuka: tanpa sesi → tidak ada apa-apa. Akun pertama kali masuk di perangkat ini → gabung data lokal dengan
// server sekali. Sesudahnya → kirim antrean; bila kosong, data lokal diganti data server (semua perubahan lokal sudah
// lewat antrean, jadi tidak ada yang hilang, dan hapus di perangkat lain tidak hidup lagi).
// Semua kegagalan jaringan hanya dicatat: web tetap jalan dari data lokal.

import type { RepositoriAkun, RepositoriAmin, RepositoriBagikan, RepositoriPengguna, RepositoriPeringkat, Sesi } from '@waris/data';
import { gantiSemuaProgres, semuaProgres } from '../progres';
import { kumpulPreferensi, terapkanPreferensi } from '../preferensi';
import { gantiSemuaTersimpan, semuaTersimpan } from '../tersimpan';
import { hapusSemuaMentah } from '../penyimpanan';
import { akunLokal, antre, aturAkunLokal, aturPengirim, bacaAntrean, kirimAntrean, versiAntrean } from './antrean';
import { gabung, type DataPengguna } from './gabung';
import { dariBarisServer } from './kiriman';
import { perluSetujuKebijakan } from './persetujuan';
import { bacaPercobaan } from '../percobaan';

export interface RepoAkun { akun: RepositoriAkun; pengguna: RepositoriPengguna; peringkat: RepositoriPeringkat; bagikan: RepositoriBagikan; /** Tanpa ini (uji, tiruan lama) AMIN tidak tersedia. */ amin?: RepositoriAmin }
const AWALAN_DATA = 'arif-waris:';
const BATAS_KIRIM_KELUAR_MS = 3000;
const SALURAN_KELUAR = 'arif-waris-keluar';

// SEC-025: tab lain yang masih terbuka memegang kasus di memori dan bisa menulis kembali ke localStorage sesudah Keluar; muat ulang menutup celah itu.
// Satu objek saluran untuk kirim dan dengar: objek yang sama tidak menerima kirimannya sendiri, jadi tab yang menekan Keluar tidak ikut dimuat ulang.
let saluranKeluar: BroadcastChannel | null | undefined;
function saluran(): BroadcastChannel | null {
  if (saluranKeluar === undefined) saluranKeluar = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(SALURAN_KELUAR);
  return saluranKeluar;
}
function dengarKeluarDariTabLain(): void {
  const jalur = saluran();
  if (jalur) jalur.onmessage = () => window.location.reload();
}

/**
 * `tanyaGantiAkun(jumlah)`: dipanggil bila akun lain masuk padahal antrean akun sebelumnya belum kosong (SEC-043); false = batal,
 * sesi akun baru ditutup dan data perangkat dibiarkan. Tanpa fungsi ini data akun lama langsung dibersihkan.
 */
export async function mulaiSinkron(repo: RepoAkun, saatDataBerubah: () => void, tanyaGantiAkun?: (jumlahBelumTerkirim: number) => Promise<boolean>): Promise<Sesi | null> {
  try {
    const sesi = await repo.akun.sesi();
    if (!sesi) return null;
    dengarKeluarDariTabLain();
    const pemilikLokal = akunLokal();
    // Data akun lain di perangkat ini dibersihkan walau persetujuan belum ada: itu penghapusan lokal, bukan data keluar.
    if (pemilikLokal && pemilikLokal !== sesi.userId) {
      const belumTerkirim = bacaAntrean().length;
      if (tanyaGantiAkun && belumTerkirim > 0 && !(await tanyaGantiAkun(belumTerkirim))) {
        await repo.akun.keluar();
        return null;
      }
      bersihkanPerangkat();
    }
    // SEC-013: tak ada data keluar sebelum persetujuan. Galat baca = belum boleh (bukan "boleh"); data tetap di perangkat dan dicoba lagi saat muat berikutnya.
    if (!(await sudahDisetujui(repo.pengguna))) return sesi;
    if (akunLokal() !== sesi.userId) {
      const { hasil, kirim } = gabung(dataLokal(), await dataServer(repo.pengguna));
      tulisLokal(hasil);
      aturAkunLokal(sesi.userId);
      kirim.forEach(antre);
    }
    pasangPengirim(repo.pengguna, repo.bagikan);
    if (await kirimAntrean(repo.pengguna, repo.bagikan) === 0) {
      const versiSebelum = versiAntrean();
      const server = await dataServer(repo.pengguna);
      // Perubahan lokal baru bisa masuk antrean selagi dataServer menunggu jaringan, bahkan sudah terkirim dan keluar
      // antrean lagi; snapshot server tadi tidak memuatnya, jadi jangan timpa lokal.
      if (versiAntrean() === versiSebelum && bacaAntrean().length === 0) tulisLokal(server);
    }
    saatDataBerubah();
    return sesi;
  } catch (galat) {
    console.warn('sinkron akun gagal, memakai data perangkat:', galat);
    return null;
  }
}

const sudahDisetujui = (pengguna: RepositoriPengguna): Promise<boolean> =>
  pengguna.bacaPersetujuan().then(daftar => !perluSetujuKebijakan(daftar)).catch(() => false);

export async function kirimSebelumKeluar(repo: RepoAkun, batasMs = BATAS_KIRIM_KELUAR_MS): Promise<number> {
  // SEC-013: Keluar pun tak boleh mengirim sebelum persetujuan; antrean tetap di perangkat lalu dibersihkan oleh keluarDanBersihkan [T273].
  if (!(await sudahDisetujui(repo.pengguna))) return Math.max(1, bacaAntrean().length);
  const batas = new Promise<number>(selesai => setTimeout(() => selesai(-1), batasMs));
  const sisa = await Promise.race([kirimAntrean(repo.pengguna, repo.bagikan), batas]);
  return sisa === -1 ? Math.max(1, bacaAntrean().length) : sisa;
}

export async function keluarDanBersihkan(repo: RepoAkun): Promise<void> {
  aturPengirim(null);
  try {
    await repo.akun.keluar();
  } finally {
    bersihkanPerangkat();
    saluran()?.postMessage('keluar');
  }
}

let pendengarOnline: (() => void) | null = null;

function pasangPengirim(pengguna: RepositoriPengguna, bagikan: RepositoriBagikan): void {
  let sedangKirim = false;
  const kirim = () => {
    if (sedangKirim) return;
    sedangKirim = true;
    void kirimAntrean(pengguna, bagikan).finally(() => { sedangKirim = false; });
  };
  aturPengirim(kirim);
  if (pendengarOnline) window.removeEventListener('online', pendengarOnline);
  pendengarOnline = kirim;
  window.addEventListener('online', kirim);
}

const dataLokal = (): DataPengguna => ({ tersimpan: semuaTersimpan(), ...semuaProgres(), preferensi: kumpulPreferensi(), percobaan: bacaPercobaan() });

function tulisLokal(data: DataPengguna): void {
  gantiSemuaTersimpan(data.tersimpan);
  gantiSemuaProgres(data);
  if (data.preferensi) terapkanPreferensi(data.preferensi);
}

/** Waktu dari Postgres dinormalkan ke toISOString supaya bisa dibandingkan sebagai teks dengan waktu lokal. */
async function dataServer(pengguna: RepositoriPengguna): Promise<DataPengguna> {
  const iso = (waktu: string) => new Date(waktu).toISOString();
  const [tersimpan, belajar, latihan, preferensi, percobaan] = await Promise.all([
    pengguna.bacaRiwayat(), pengguna.bacaProgresBelajar(), pengguna.bacaProgresLatihan(), pengguna.bacaPreferensi(), pengguna.bacaPercobaan(),
  ]);
  return {
    tersimpan: tersimpan.map(baris => ({ ...baris, disimpanPada: iso(baris.disimpanPada) })),
    belajar: belajar.map(baris => ({ ...baris, diubahPada: iso(baris.diubahPada) })),
    latihan: latihan.map(baris => ({ ...baris, diubahPada: iso(baris.diubahPada) })),
    preferensi: preferensi && { ...preferensi, diubahPada: iso(preferensi.diubahPada) },
    percobaan: percobaan.map(dariBarisServer),
  };
}

const bersihkanPerangkat = (): void => hapusSemuaMentah(AWALAN_DATA);
