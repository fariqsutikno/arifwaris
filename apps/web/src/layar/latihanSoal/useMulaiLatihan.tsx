// Memulai latihan dari mana pun (halaman Latihan, halaman bab, Riwayat): dialog Beri aku soal, membuka satu soal (dengan tanya dulu
// bila kalkulator sedang memuat kasus lain), memulai kuis, dan toast. Satu tempat supaya ketiga layar berperilaku sama.
// Menyerahkan: aksi (`bukaDialog`, `bukaSoal`, `kerjakanTingkat`, `tampilkanToast`) dan `perangkat` = dialog, konfirmasi, penanda mencari, toast.

import { useState, type ReactNode } from 'react';
import type { SoalHitung, Tingkat } from '@waris/content';
import { cariSoal } from '../../bank/soalBank';
import { muatBankSoal } from '../../bank/klienBank';
import { bacaSemuaBantuanSoal } from '../../bantuanSoal';
import { bacaSemuaIsianSoal } from '../../isianSoal';
import type { Kasus } from '../../kasus';
import { simpanPilihan } from '../../preferensi';
import { bacaProgresLatihan } from '../../progres';
import { tautanLatihan, tautanUjian } from '../../rute';
import { t } from '../../terjemah';
import { Toast, type IsiToast } from '../../ui/Toast';
import { KonfirmasiKasusBaru } from '../KonfirmasiKasusBaru';
import { ambilPaketSoal, babTerpilih, mulaiSoal, PILIHAN_BAWAAN, type HasilAmbil, type PilihanDialog, type RiwayatPengguna } from './ambilSoal';
import { DialogBeriSoal } from './DialogBeriSoal';
import { paketKuis } from './paketKuis';
import { ambilPesanTitipan, simpanPengaturanKerja, titipPesan, type PengaturanKerja } from './pengaturanKerja';
import { susunSoalUjian } from './soalUjian';
import { bacaUjianBerjalan, simpanRencanaUjian } from '../../ujianHitung';
import type { BabRingkas } from './penguasaanPerangkat';

const KUNCI_MODE_PEMBAHASAN = 'mode-pembahasan';
/** Nilai tersimpan yang dibaca layar awal kuis; 'akhir' (lama) = tryout. */
const MODE_TERSIMPAN = { latihan: 'langsung', tryout: 'akhir', ujian: 'ujian' } as const;

export function riwayatPengguna(): RiwayatPengguna {
  const progres = bacaProgresLatihan('hitung');
  const bantuan = bacaSemuaBantuanSoal();
  return {
    dilihat: new Set([...Object.keys(progres), ...Object.keys(bacaSemuaIsianSoal())]),
    bermasalah: new Set(Object.keys(progres).filter(kode => bantuan[kode]?.predikat === 'petunjuk' || bantuan[kode]?.predikat === 'dibuka')),
  };
}

interface Masukan {
  ringkasan: readonly BabRingkas[];
  babSedang: number;
  kasusSekarang: Kasus | null;
  saatKerjakan: (soal: SoalHitung) => void;
  muatBank: typeof muatBankSoal;
}

export function useMulaiLatihan({ ringkasan, babSedang, kasusSekarang, saatKerjakan, muatBank }: Masukan) {
  /** `true` = dialog terbuka tanpa bab terkunci; angka = bab terkunci (dibuka dari halaman bab). */
  const [dialog, setDialog] = useState<boolean | number>(false);
  const [toast, setToast] = useState<IsiToast | null>(() => { const teks = ambilPesanTitipan(); return teks ? { teks } : null; });
  const [menunggu, setMenunggu] = useState<SoalHitung | null>(null);
  const [sedangMencari, setSedangMencari] = useState(false);

  const bukaDirect = (soal: SoalHitung) => {
    saatKerjakan(soal);
    // Nomor soal diberikan saat soal pertama kali dibuka siapa pun; gagal tidak mengganggu soalnya.
    void muatBank().then(bank => bank?.urutanNomorSoal(soal.kode)).catch(() => {});
  };

  // Soal yang akan dibuka; bila kalkulator sedang memuat kasus lain, tanya dulu (sama dengan TombolBukaKasus).
  const bukaSoal = (soal: SoalHitung, kerja?: Partial<PengaturanKerja>) => {
    setDialog(false);
    if (kerja) simpanPengaturanKerja(soal.kode, kerja);
    if (kasusSekarang) { setMenunggu(soal); return; }
    bukaDirect(soal);
  };

  const konteks = (kunci?: number) => ({ ringkasan, babSedang, riwayat: riwayatPengguna(), ...(kunci !== undefined ? { kunci } : {}) });

  const mulaiKuis = (pilihan: PilihanDialog, kunci?: number) => {
    const paket = paketKuis(babTerpilih(pilihan, konteks(kunci)), pilihan.jumlahKuis);
    setDialog(false);
    if (!paket) return setToast({ teks: t('latihan.dlg_tanpa_kuis') });
    simpanPilihan(KUNCI_MODE_PEMBAHASAN, MODE_TERSIMPAN[pilihan.caraKuis]);
    window.location.hash = tautanLatihan('kuis', paket);
  };

  const teksGalat = (galat: NonNullable<HasilAmbil['galat']>) => (galat === 'tidakTerhubung' ? t('latihan.bank_tidak_terhubung') : t('latihan.bank_tidak_ada_cocok'));
  const teksCatatan = (catatan: NonNullable<HasilAmbil['catatan']>) => (catatan === 'semuaPernahDilihat' ? t('latihan.dlg_semua_pernah_dilihat') : t('latihan.dlg_belum_ada_yang_salah'));

  // Satu ujian pada satu waktu: kalau yang lama bisa ditinggal lalu dimulai lagi, batas waktunya tidak berarti.
  const mulaiUjian = async (pilihan: PilihanDialog, kunci?: number) => {
    if (bacaUjianBerjalan()) titipPesan(t('latihan.ujian_sudah_berjalan'));
    else {
      const hasil = await ambilPaketSoal(pilihan, konteks(kunci), await muatBank().catch(() => null), `${Date.now()}`, pilihan.jumlahUjian, kode => susunSoalUjian(kode, '') !== null);
      if (hasil.galat) { setDialog(false); return setToast({ teks: teksGalat(hasil.galat) }); }
      const pesan = [
        hasil.soal.length < pilihan.jumlahUjian && t('latihan.ujian_soal_kurang', { jumlah: hasil.soal.length }),
        hasil.catatan && teksCatatan(hasil.catatan),
      ].filter(Boolean).join(' ');
      if (pesan) titipPesan(pesan);
      // Dimulai oleh halaman ujian: tryout langsung, ujian sesudah tombol Mulai di layar pembuka.
      simpanRencanaUjian({ soal: hasil.soal.map(soal => soal.kode), menitPerSoal: pilihan.batasMenit, sifat: pilihan.caraHitung === 'ujian' ? 'ujian' : 'tryout' });
    }
    setDialog(false);
    window.location.hash = tautanUjian();
  };

  const mulai = async (pilihan: PilihanDialog, kunci?: number) => {
    if (pilihan.jenis === 'kuis') return mulaiKuis(pilihan, kunci);
    setSedangMencari(true);
    try {
      if (pilihan.caraHitung !== 'latihan') return await mulaiUjian(pilihan, kunci);
      const hasil = await mulaiSoal(pilihan, konteks(kunci), await muatBank().catch(() => null), `${Date.now()}`);
      if (hasil.galat) {
        setDialog(false);
        return setToast({ teks: teksGalat(hasil.galat) });
      }
      if (hasil.catatan) setToast({ teks: teksCatatan(hasil.catatan) });
      if (hasil.soal) bukaSoal(hasil.soal, { batasMenit: pilihan.waktu === 'batas' ? pilihan.batasMenit : null, tanpaPetunjuk: pilihan.bantuan === 'tanpa' });
    } finally {
      setSedangMencari(false);
    }
  };

  /** Satu soal bab ini di tingkat tertentu, tanpa dialog (tombol Kerjakan di baris syarat halaman bab). */
  const kerjakanTingkat = (modul: number, tingkat: Tingkat) => mulai({ ...PILIHAN_BAWAAN, jenis: 'hitung', tingkat }, modul);

  const perangkat: ReactNode = (
    <>
      {dialog !== false && (
        <DialogBeriSoal ringkasan={ringkasan} babSedang={babSedang} riwayat={riwayatPengguna()} {...(typeof dialog === 'number' ? { kunci: dialog } : {})}
          saatMulai={pilihan => void mulai(pilihan, typeof dialog === 'number' ? dialog : undefined)} saatTutup={() => setDialog(false)} />
      )}
      {sedangMencari && <p className="ls-mencari" role="status">{t('latihan.dlg_mencari')}</p>}
      {menunggu && kasusSekarang && (
        <KonfirmasiKasusBaru kasus={kasusSekarang} judul="Buka kasus ini?" labelLanjut="Buka" saatBatal={() => setMenunggu(null)}
          saatLanjut={() => { const soal = menunggu; setMenunggu(null); bukaDirect(soal); }} />
      )}
      <Toast isi={toast} saatHilang={() => setToast(null)} />
    </>
  );

  return { bukaDialog: (kunci?: number) => setDialog(kunci ?? true), bukaSoal, kerjakanTingkat, tampilkanToast: setToast, perangkat };
}

/** Membuka soal dari kodenya (Riwayat); kode yang tak lagi dikenal diabaikan. */
export const soalDariKodeRiwayat = (kode: string): SoalHitung | undefined => cariSoal(kode);
