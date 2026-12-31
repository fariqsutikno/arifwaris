// Penjaga layar ujian, dipakai soal hitung dan kuis: aturan di layar pembuka, deteksi meninggalkan ujian, lapisan penutup
// soal, dan pencegahan salin/klik kanan/seret/cetak. Dipakai tryout dan ujian; hanya ujian yang berujung hukuman. Menyerahkan:
// satu laporan per kepergian yang lebih lama dari ambang; memutuskan penghentian adalah urusan server.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GalatPercobaan, type JenisPelanggaran, type SifatUjian } from '@waris/data';
import { muatRepoAkun } from '../akun/klien';
import { bacaMentah, simpanMentah } from '../penyimpanan';
import { tautanProfil } from '../rute';
import { bahasaArab, t } from '../terjemah';
import { jebakTab } from '../ui/fokus';

export const AMBANG_PERGI_MS = 3000;
export const BATAS_PELANGGARAN = 5;
/** Halaman yang ditutup lalu dibuka lagi: lebih longgar, supaya muat ulang di jaringan lambat tidak dihitung. */
export const AMBANG_TUTUP_MS = 10_000;
const DETIK_LAPORAN_MAKS = 86_400; // sama dengan batas di ujian-latihan/logika.ts
const KUNCI_DITINGGAL = 'arif-waris:ujian-ditinggal';
const MS_PER_DETIK = 1000;
const KELAS_DIAWASI = 'ujian-diawasi';
const PERISTIWA_DICEGAH = ['copy', 'cut', 'contextmenu', 'dragstart'] as const;

/** Harus dipanggil dari ketukan pelajar. Peramban tanpa Fullscreen API (iPhone) dilewati. */
export function masukLayarPenuh(): void {
  if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.()?.catch(() => undefined);
}

/** Berapa lama halaman sesi ini tertutup sejak terakhir dijaga; 0 = tidak diketahui (mis. baterai habis). */
function ambilLamaDitinggal(idSesi: string): number {
  const [id, pada] = (bacaMentah(KUNCI_DITINGGAL) ?? '').split('|');
  simpanMentah(KUNCI_DITINGGAL, '');
  return id === idSesi ? Date.now() - Number(pada) : 0;
}

export function useJagaUjian(idSesi: string, aktif: boolean, pelanggaranAwal: number, saatPelanggaran: (jenis: JenisPelanggaran, detik: number) => void) {
  const [tertutup, setTertutup] = useState(false);
  const [terhitung, setTerhitung] = useState(0);
  // Hitungan server datang belakangan (atau tidak sama sekali saat luring): yang terbesar yang dipakai, bukan dijumlah.
  const awal = useRef(pelanggaranAwal);
  awal.current = pelanggaranAwal;
  const [ke, setKe] = useState(pelanggaranAwal);
  const lapor = useRef(saatPelanggaran);
  lapor.current = saatPelanggaran;
  const kembali = useRef(() => {});

  useEffect(() => {
    if (!aktif) return;
    const pergi = new Set<JenisPelanggaran>();
    let pernahPenuh = !!document.fullscreenElement;
    let mulai = 0;
    let jenisAwal: JenisPelanggaran = 'tab';
    let sudahDihitung = false;
    let jeda: number | undefined;

    // Diperiksa lewat jeda dan sekali lagi saat kembali: tab tersembunyi di HP bisa membekukan jeda.
    const hitung = () => {
      const lama = Date.now() - mulai;
      if (sudahDihitung || pergi.size === 0 || lama <= AMBANG_PERGI_MS) return;
      sudahDihitung = true;
      setTerhitung(jumlah => jumlah + 1);
      // Dibaca sekarang: saat pembaru state jalan, `awal` bisa sudah memuat pelanggaran ini dari server.
      const sebelum = awal.current;
      setKe(jumlah => Math.max(jumlah, sebelum) + 1);
      // Dibulatkan ke atas: server hanya menghitung yang lebih dari 3 detik.
      lapor.current(jenisAwal, Math.min(Math.ceil(lama / MS_PER_DETIK), DETIK_LAPORAN_MAKS));
    };
    const berangkat = (jenis: JenisPelanggaran) => {
      if (pergi.size === 0) {
        mulai = Date.now();
        jenisAwal = jenis;
        sudahDihitung = false;
        jeda = window.setTimeout(hitung, AMBANG_PERGI_MS + 1);
      }
      pergi.add(jenis);
      setTertutup(true);
    };
    const pulang = (jenis: JenisPelanggaran) => {
      if (!pergi.has(jenis)) return;
      if (pergi.size === 1) { hitung(); window.clearTimeout(jeda); }
      pergi.delete(jenis);
      if (pergi.size === 0 && !sudahDihitung) setTertutup(false);
    };
    kembali.current = () => {
      masukLayarPenuh();
      hitung();
      window.clearTimeout(jeda);
      pergi.clear();
      setTertutup(false);
    };

    const saatTab = () => (document.visibilityState === 'hidden' ? berangkat('tab') : pulang('tab'));
    // Daftar pilihan bawaan sebagian HP mengaburkan jendela; itu bukan meninggalkan ujian.
    const saatKabur = () => { if (!(document.activeElement instanceof HTMLSelectElement)) berangkat('fokus'); };
    const saatFokus = () => pulang('fokus');
    const saatLayar = () => {
      if (document.fullscreenElement) { pernahPenuh = true; pulang('layar'); } else if (pernahPenuh) berangkat('layar');
    };
    const cegah = (event: Event) => event.preventDefault();
    const cegahCetak = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'p') event.preventDefault(); };

    // Keluar ke halaman lain di situs ini atau menutup tab mematikan pendengar di bawah, jadi dihitung saat kembali.
    const catatDitinggal = () => { if (!sudahDihitung || pergi.size === 0) simpanMentah(KUNCI_DITINGGAL, `${idSesi}|${Date.now()}`); };
    const lamaDitinggal = ambilLamaDitinggal(idSesi);
    if (lamaDitinggal > AMBANG_TUTUP_MS) {
      mulai = Date.now() - lamaDitinggal;
      pergi.add('tab');
      hitung();
      setTertutup(true);
      pergi.clear();
    }

    document.body.classList.add(KELAS_DIAWASI);
    window.addEventListener('pagehide', catatDitinggal);
    document.addEventListener('visibilitychange', saatTab);
    document.addEventListener('fullscreenchange', saatLayar);
    window.addEventListener('blur', saatKabur);
    window.addEventListener('focus', saatFokus);
    document.addEventListener('keydown', cegahCetak);
    PERISTIWA_DICEGAH.forEach(nama => document.addEventListener(nama, cegah));
    return () => {
      window.clearTimeout(jeda);
      catatDitinggal();
      window.removeEventListener('pagehide', catatDitinggal);
      document.body.classList.remove(KELAS_DIAWASI);
      document.removeEventListener('visibilitychange', saatTab);
      document.removeEventListener('fullscreenchange', saatLayar);
      window.removeEventListener('blur', saatKabur);
      window.removeEventListener('focus', saatFokus);
      document.removeEventListener('keydown', cegahCetak);
      PERISTIWA_DICEGAH.forEach(nama => document.removeEventListener(nama, cegah));
      setTertutup(false);
      // Ditunda sedikit: pemasangan ulang efek (StrictMode) tidak boleh mengeluarkan layar penuh.
      queueMicrotask(() => {
        if (!document.body.classList.contains(KELAS_DIAWASI) && document.fullscreenElement) void document.exitFullscreen?.().catch(() => undefined);
      });
    };
  }, [idSesi, aktif]);

  return { tertutup: aktif && tertutup, pelanggaran: Math.max(pelanggaranAwal, ke), terhitung, kembali: () => kembali.current() };
}

export function LapisanUjian({ sifat, jaga }: { sifat: SifatUjian; jaga: ReturnType<typeof useJagaUjian> }) {
  const wadah = useRef<HTMLDivElement>(null);
  useEffect(() => { if (jaga.tertutup) wadah.current?.querySelector('button')?.focus(); }, [jaga.tertutup]);
  if (!jaga.tertutup) return null;
  const ke = jaga.pelanggaran;
  const peringatan = jaga.terhitung === 0 ? t('latihan.jaga_soal_ditutup')
    : sifat === 'tryout' ? t('latihan.jaga_peringatan_tryout', { ke })
    : t('latihan.jaga_peringatan', { ke, sisa: Math.max(0, BATAS_PELANGGARAN - ke) });
  return createPortal(
    <div ref={wadah} className="lapisan-ujian" role="alertdialog" aria-modal="true" aria-labelledby="judul-lapisan-ujian" onKeyDown={jebakTab}>
      <div className="konfirmasi-isi">
        <h2 id="judul-lapisan-ujian">{t('latihan.jaga_judul')}</h2>
        <p aria-live="assertive">{peringatan}</p>
        <button type="button" className="aw-btn aw-btn-primary" onClick={jaga.kembali}>{t('latihan.jaga_kembali')}</button>
      </div>
    </div>,
    document.body,
  );
}

export function AturanUjian({ sifat }: { sifat: SifatUjian }) {
  return (
    <ul className="aturan-ujian">
      <li>{t('latihan.aturan_waktu')}</li>
      {sifat === 'ujian' ? <><li>{t('latihan.aturan_tetap')}</li><li>{t('latihan.aturan_henti')}</li></> : <li>{t('latihan.aturan_tryout')}</li>}
      <li>{t('latihan.aturan_salin')}</li>
    </ul>
  );
}

/** Tryout dan ujian hanya untuk akun. Sesudah masuk, pelajar kembali ke halaman ini. */
export function AjakanMasuk() {
  const masuk = () => void muatRepoAkun()
    .then(repo => (repo ? repo.akun.masukGoogle(window.location.href) : Promise.reject(new Error('tanpa akun'))))
    .catch(() => { window.location.hash = tautanProfil(); });
  return (
    <div className="awal-ujian">
      <p>{t('latihan.ujian_perlu_masuk')}</p>
      <button type="button" className="aw-btn aw-btn-primary" onClick={masuk}>{t('latihan.ujian_masuk')}</button>
    </div>
  );
}

/** Layar sebelum soal terlihat; untuk ujian, ketukan tombolnya yang mengizinkan layar penuh. */
export function PembukaUjian({ label, saatMulai, children }: { label: string; saatMulai: () => void; children?: ReactNode }) {
  return (
    <div className="awal-ujian">
      {children}
      <button type="button" className="aw-btn aw-btn-primary tombol-mulai" onClick={saatMulai}>{label}</button>
    </div>
  );
}

const waktuTampil = (iso: string): string => new Date(iso).toLocaleString(bahasaArab() ? 'ar' : 'id-ID', {
  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
});

export const teksDitangguhkan = (sampai: string): string => t('latihan.ujian_ditangguhkan', { waktu: waktuTampil(sampai) });

/** Alasan ujian belum bisa dimulai. */
export function teksGagalMulai(galat: unknown): string {
  if (!(galat instanceof GalatPercobaan)) return t('latihan.ujian_gagal_mulai');
  if (galat.kode === 'DITANGGUHKAN' && galat.ditangguhkanSampai) return teksDitangguhkan(galat.ditangguhkanSampai);
  if (galat.kode === 'SESI_MASIH_BERJALAN') return t('latihan.ujian_masih_berjalan');
  if (galat.kode === 'SOAL_TIDAK_DIDUKUNG') return t('latihan.ujian_soal_tak_didukung');
  if (galat.kode === 'BARU_BESOK') return t('latihan.ujian_baru_besok');
  if (galat.kode === 'SOAL_BELUM_CUKUP') return t('latihan.ujian_soal_belum_cukup');
  return galat.status === 0 ? t('latihan.ujian_butuh_internet') : t('latihan.ujian_gagal_mulai');
}

/** Hasil tryout: hanya pemberitahuan, tanpa hukuman. */
export function CatatanKepergian({ jumlah }: { jumlah: number }) {
  return jumlah > 0 ? <p className="umpan-tabel kurang">{t('latihan.tryout_kepergian', { jumlah })}</p> : null;
}

/** Sesi sudah ditutup server, nilainya menyusul. */
export function NilaiDisiapkan({ saatCoba }: { saatCoba: () => void }) {
  return (
    <p className="umpan-tabel" role="status">
      {t('latihan.nilai_disiapkan')}{' '}
      <button type="button" className="tautan-aksi" onClick={saatCoba}>{t('latihan.nilai_muat_lagi')}</button>
    </p>
  );
}

export function CatatanDihentikan({ sampai }: { sampai: string | null | undefined }) {
  return (
    <div className="umpan-tabel kurang" role="alert">
      <p>{t('latihan.ujian_dihentikan')}</p>
      {sampai && <p>{teksDitangguhkan(sampai)}</p>}
    </div>
  );
}

export function BelumTerkirim({ sedangKirim, saatKirim }: { sedangKirim: boolean; saatKirim: () => void }) {
  return (
    <p className="umpan-tabel kurang" role="alert">
      {t('latihan.ujian_belum_terkirim')}{' '}
      <button type="button" className="tautan-aksi" onClick={saatKirim}>{sedangKirim ? t('latihan.ujian_mengirim') : t('latihan.ujian_kirim_lagi')}</button>
    </p>
  );
}
