// Kuis konsep: satu sesi paket (daftar paketnya ada di PapanKuis.tsx).
// Sesi: layar awal (latihan = jawaban tepat langsung muncul; tryout dan ujian = muncul di akhir, jawaban
// masih bisa diganti dan soal sebelumnya dibuka lagi sampai diselesaikan) → soal satu per satu →
// hasil: skor lalu pembahasan tiap soal. Keluar di tengah sesi ditanya dulu (usePenjaga).
// Tryout dan ujian diberi batas waktu (lihat durasiUjian); waktu habis = jawaban otomatis dikumpulkan, yang kosong dihitung salah.
// Keduanya khusus akun dan diawasi (ujian/jagaUjian), hanya ujian yang berujung hukuman; waktu, draf, dan nilai dipegang server.
// Latihan tidak pernah menunggu server.
// Ujian (bukan tryout): soal dipilih server dan datang tanpa kunci; hasilnya hanya jumlah benar dan pelajaran yang perlu diulang.

import { putar } from '../../suara';
import { useEffect, useRef, useState } from 'react';
import { indeksPilihanBerkode, JUDUL_BAB, JUMLAH_MODUL, kodePilihan, type SoalHitung, type SoalKuis } from '@waris/content';
import { cariPelajaran, daftarModul, daftarSoalKuis } from '../../konten/sumber';
import { kodeJawaban } from '../../jawabanKuis';
import { bacaPilihan, catatAktivitas, simpanPilihan } from '../../preferensi';
import { bacaRekorPaket, catatLatihan, simpanSkorPaket } from '../../progres';
import { tautanBelajar, tautanLatihan, tautanRiwayatLatihan } from '../../rute';
import { capaianKuis, persenBulat, predikatDari, type Capaian } from '../../skorKuis';
import { teksPredikat, teksTarget } from './teksSkor';
import { GalatPercobaan, type BalasanUjian, type JenisPelanggaran, type RingkasanUjianRahasia, type Sesi, type SesiUjian, type SoalTampil } from '@waris/data';
import type { RepoAkun } from '../../akun/sinkron';
import { Ikon } from '../../ui/Ikon';
import { usePenjaga } from '../../ui/Penjaga';
import { hurufPilihan, KartuSoalKuis, PembahasanTambahan, type ModePembahasan } from './KartuSoalKuis';
import { Sebaris } from './Sebaris';
import { formatDurasi } from '../latihanSoal/teksWaktu';
import { SisaWaktu, useHitungMundur } from '../latihanSoal/SisaWaktu';
import { TAMBAHAN_WAKTU_MS } from '../../ujianHitung';
import { bacaPaketCampur, DETIK_PER_SOAL_UJIAN, modulPaket, SOAL_UJIAN_PER_MODUL, soalKuisModul } from '../latihanSoal/paketKuis';
import type { CaraKerja } from '../latihanSoal/ambilSoal';
import { bacaSesiKuisSelesai, bacaSesiKuisTertunda, catatSesiKuisSelesai, hapusSesiKuisTertunda, simpanSesiKuisTertunda } from '../latihanSoal/sesiKuisLokal';
import { angka, t } from '../../terjemah';
import {
  AjakanMasuk, AturanUjian, BelumTerkirim, CatatanDihentikan, CatatanKepergian, LapisanUjian, NilaiDisiapkan, masukLayarPenuh, PembukaUjian, teksDitangguhkan, teksGagalMulai, useJagaUjian,
} from '../../ujian/jagaUjian';
import { selaraskanUjian } from '../../ujian/selaraskan';
import { keJamPerangkat, kirimPelanggaran, laporkanPelanggaran, panggilUjian, usePengirimDraf, useUjianAkun } from '../../ujian/server';
import { idAcak } from '../../idAcak';

/** Kelompokkan per bab KB, urut nomor bab. */
export function perBab<T extends { bab: number }>(daftar: T[]): Array<[number, T[]]> {
  return [...new Set(daftar.map(soal => soal.bab))].sort((a, b) => a - b)
    .map(bab => [bab, daftar.filter(soal => soal.bab === bab)]);
}

/** Satu sumber urutan soal hitung: dipakai daftar Latihan dan "Soal berikutnya" di hero soal. */
export const urutanSoalHitung = (daftar: SoalHitung[]): SoalHitung[] => perBab(daftar).flatMap(([, isi]) => isi);

export const JUMLAH_SOAL_ACAK = 10;
export const PAKET_ACAK = 'acak';
const KUNCI_MODE = 'mode-pembahasan';

/** Patokan 5 soal = 3 menit (36 detik per soal), dibulatkan ke kelipatan 30 detik supaya angkanya enak dibaca. */
const DETIK_PER_SOAL = 36;
const KELIPATAN_DETIK = 30;
export const durasiUjian = (jumlahSoal: number) =>
  Math.max(KELIPATAN_DETIK, Math.round((jumlahSoal * DETIK_PER_SOAL) / KELIPATAN_DETIK) * KELIPATAN_DETIK);

/** Fisher–Yates; urutan acak hanya di UI, bukan di engine. */
function kocok(daftar: readonly SoalKuis[], acak: () => number): SoalKuis[] {
  const salinan = [...daftar];
  for (let indeks = salinan.length - 1; indeks > 0; indeks--) {
    const tukar = Math.floor(acak() * (indeks + 1));
    [salinan[indeks], salinan[tukar]] = [salinan[tukar]!, salinan[indeks]!];
  }
  return salinan;
}

export function soalPaket(paket: string, acak: () => number = Math.random): SoalKuis[] {
  if (paket === PAKET_ACAK) return kocok(daftarSoalKuis(), acak).slice(0, JUMLAH_SOAL_ACAK);
  const campur = bacaPaketCampur(paket);
  if (campur) return kocok(soalKuisModul(campur.modul), acak).slice(0, campur.jumlah);
  const modul = modulPaket(paket);
  return modul === null ? [] : soalKuisModul([modul]);
}

/** Yang diminta ke server untuk ujian: kuis bab 5 soal babnya, campuran sesuai pilihan, acak dari semua bab. */
function isiUjian(paket: string): { modul: number[]; jumlah: number } {
  if (paket === PAKET_ACAK) return { modul: Array.from({ length: JUMLAH_MODUL }, (_, i) => i + 1), jumlah: JUMLAH_SOAL_ACAK };
  return bacaPaketCampur(paket) ?? { modul: [modulPaket(paket)!], jumlah: SOAL_UJIAN_PER_MODUL };
}

/** Soal rahasia dalam bentuk kartu kuis. Tanpa kunci: `indeksBenar` -1 dan hanya dipakai di mode yang tidak menampilkan nilai. */
const jadiSoalKuis = ({ kode, pertanyaan, pilihan }: SoalTampil): SoalKuis =>
  ({ kode, bab: 0, pertanyaan, pilihan: pilihan.map(satu => satu.isi), indeksBenar: -1, pembahasan: [] });

const judulPaket = (paket: string) => {
  if (paket === PAKET_ACAK || bacaPaketCampur(paket)) return t('umum.kuis_acak');
  return daftarModul().find(modul => modul.nomor === modulPaket(paket))?.judul ?? '';
};

/**
 * Judul bab KB tanpa nomor dan tanpa keterangan dalam kurung. Nomor bab KB sengaja tidak ditampilkan supaya tidak
 * tertukar dengan nomor Modul di halaman Belajar (keduanya tidak sepadan satu-satu).
 */
export const judulTopik = (bab: number) => (JUDUL_BAB[bab] ?? '').replace(/\s*\(.*\)\s*$/, '');

type Tahap = 'awal' | 'mengerjakan' | 'hasil';

/** Kode pilihan untuk disimpan, dan sebaliknya nomor urut dari yang tersimpan. */
const kodeTerpilih = (soal: SoalKuis, indeks: number | undefined): string | null => (indeks === undefined ? null : kodePilihan(soal.pilihan[indeks]!));
const indeksTersimpan = (soal: SoalKuis, tersimpan: unknown): number | undefined => indeksPilihanBerkode(soal, kodeJawaban(soal.kode, tersimpan));

/** Sesi tertunda paket ini yang soalnya masih dikenal; selain itu null (mulai baru). Sesi ujian selalu diteruskan: kalau tidak,
 * memuat ulang halaman memberi waktu penuh lagi. */
function pulihkanSesi(paket: string, lanjut: boolean) {
  const sesi = bacaSesiKuisTertunda().find(lama => lama.paket === paket && (lanjut || lama.mode === 'akhir'));
  const semua = daftarSoalKuis();
  const soal = sesi?.soalTampil?.map(jadiSoalKuis) ?? sesi?.kodeSoal.map(kode => semua.find(isi => isi.kode === kode));
  return sesi && soal?.every((isi): isi is NonNullable<typeof isi> => isi !== undefined) ? { sesi, soal } : null;
}

interface KeadaanServer {
  /** Sesi yang ditutup server dan hasilnya belum dilihat di perangkat ini. */
  ditutup: SesiUjian | null;
  ditangguhkanSampai: string | null;
}

/**
 * Latihan langsung tampil. Hanya sesi berwaktu yang tertunda di perangkat yang menunggu server dulu; selain itu keadaan server
 * dibaca di belakang, dan layar dipasang ulang bila ternyata ada sesi paket ini (mis. dimulai di perangkat lain).
 */
export function SesiKuis({ paket, lanjut = false }: { paket: string; lanjut?: boolean }) {
  const akun = useUjianAkun();
  const [menunggu, setMenunggu] = useState(() => akun && bacaSesiKuisTertunda().some(lama => lama.paket === paket && lama.mode === 'akhir'));
  const [server, setServer] = useState<KeadaanServer>({ ditutup: null, ditangguhkanSampai: null });
  const [versi, setVersi] = useState(0);
  const sudahDikerjakan = useRef(false);
  useEffect(() => {
    if (!akun) return;
    const tertunda = bacaSesiKuisTertunda().find(lama => lama.paket === paket && lama.mode === 'akhir');
    void selaraskanUjian().then(({ sesi, ditangguhkanSampai }) => {
      const ditutup = sesi?.selesaiPada && sesi.id === tertunda?.idSesi ? sesi : null;
      setServer({ ditutup, ditangguhkanSampai });
      const adaSesi = sesi?.jenis === 'kuis' && !sesi.selesaiPada && sesi.kodePaket === paket;
      if (adaSesi && !tertunda && !sudahDikerjakan.current) setVersi(1);
    }).catch(() => undefined).finally(() => setMenunggu(false));
  }, [akun]); // eslint-disable-line react-hooks/exhaustive-deps
  if (menunggu) return <p role="status">{t('latihan.ujian_memuat')}</p>;
  return <IsiSesiKuis key={versi} paket={paket} lanjut={lanjut} server={server} saatMulaiKerja={() => { sudahDikerjakan.current = true; }} />;
}

function IsiSesiKuis({ paket, lanjut, server, saatMulaiKerja }: {
  paket: string; lanjut: boolean; server: KeadaanServer; saatMulaiKerja: () => void;
}) {
  const akun = useUjianAkun();
  const pulih = useState(() => pulihkanSesi(paket, lanjut))[0];
  const [daftarSoal, setDaftarSoal] = useState(() => pulih?.soal ?? soalPaket(paket));
  const jumlahBiasa = useState(() => soalPaket(paket).length)[0];
  const [soalTampil, setSoalTampil] = useState(pulih?.sesi.soalTampil);
  const [ringkasan, setRingkasan] = useState<RingkasanUjianRahasia | null>(null);
  const [belumCukup, setBelumCukup] = useState(false);
  const [tahap, setTahap] = useState<Tahap>(pulih ? 'mengerjakan' : 'awal');
  const [cara, setCara] = useState<CaraKerja>(() => {
    if (pulih) return pulih.sesi.mode === 'akhir' ? pulih.sesi.sifat ?? 'tryout' : 'latihan';
    const tersimpan = bacaPilihan(KUNCI_MODE);
    return tersimpan === 'ujian' ? 'ujian' : tersimpan === 'akhir' ? 'tryout' : 'latihan';
  });
  const mode: ModePembahasan = cara === 'latihan' ? 'langsung' : 'akhir';
  const [idSesi, setIdSesi] = useState(() => pulih?.sesi.idSesi ?? idAcak());
  const [posisi, setPosisi] = useState(pulih?.sesi.posisi ?? 0);
  // Tombol lanjut tidak dimatikan membisu: ditekan sebelum menjawab, ia menjelaskan apa yang kurang (LAT-015).
  const [mintaJawab, setMintaJawab] = useState(false);
  useEffect(() => setMintaJawab(false), [posisi]);
  const posisiAwal = useRef(posisi);
  const pernahPindah = useRef(false);
  if (posisi !== posisiAwal.current) pernahPindah.current = true;
  const [capaian, setCapaian] = useState<Capaian | null>(null);
  // Sesi "ulangi yang salah" hanya melatih; nilai terbaik paket tidak disentuh.
  const [ulangiSalah, setUlangiSalah] = useState(false);
  // Indeks = nomor soal; kosong = belum dijawab.
  const [pilihan, setPilihan] = useState<Array<number | undefined>>(
    () => pulih?.soal.map((soal, urutan) => indeksTersimpan(soal, pulih.sesi.pilihan[urutan])) ?? []);
  const judul = judulPaket(paket);
  // Tenggat ikut tersimpan, jadi waktu ujian tetap berjalan walau halaman ditutup. Sesi lama tanpa tenggat mendapat waktu penuh.
  const [batasWaktu, setBatasWaktu] = useState<number | null>(() => (pulih?.sesi.mode === 'akhir' ? pulih.sesi.batasPada ?? Date.now() + durasiUjian(pulih.soal.length) * 1000 : null));
  const [kaliTambah, setKaliTambah] = useState(pulih?.sesi.kaliTambah ?? 0);
  const saatWaktuHabis = useRef<() => void>(() => {});
  const sisaDetik = useHitungMundur(tahap === 'mengerjakan' ? batasWaktu : null, () => saatWaktuHabis.current());
  const [disetujui, setDisetujui] = useState(false);
  const [pelanggaran, setPelanggaran] = useState(pulih?.sesi.pelanggaran ?? 0);
  const [pesan, setPesan] = useState<string | null>(null);
  const [tangguhBaru, setTangguh] = useState<string | null>(null);
  const tangguh = tangguhBaru ?? server.ditangguhkanSampai;
  const [disiapkan, setDisiapkan] = useState(false);
  const [dihentikan, setDihentikan] = useState<{ sampai: string | null } | null>(null);
  const [sedangKirim, setSedangKirim] = useState(false);
  const [gagalKirim, setGagalKirim] = useState(false);
  const belumTerkirim = useRef(new Set(pulih?.sesi.belumTerkirim));
  const [versiKirim, setVersiKirim] = useState(0);
  const sedangMulai = useRef(false);
  const diawasi = mode === 'akhir' && !ulangiSalah;
  const hukuman = cara === 'ujian';
  // "Ulangi yang salah" sesudah tryout/ujian berwaktu di perangkat, tanpa sesi server.
  const [dariServer, setDariServer] = useState(!!pulih?.sesi.akun);
  const resmi = dariServer && !ulangiSalah;
  const bisaUjian = akun && !tangguh;

  usePenjaga(tahap === 'mengerjakan', {
    berlaku: () => true,
    judul: t('latihan.keluar_dari_kuis'),
    isi: mode === 'akhir' && !ulangiSalah ? <p>{t('latihan.ujian_keluar_isi')}</p> : <p>{t('latihan.jawabanmu_di_sesi_ini_terjawab_dari', { terjawab: pilihan.filter(isi => isi !== undefined).length, total: daftarSoal.length })}</p>,
    labelTetap: t('latihan.lanjut_mengerjakan'),
    labelPergi: t('latihan.keluar'),
  });

  // Sesi yang sedang dikerjakan tersimpan di perangkat supaya muncul di kartu Lanjutkan (sesi "ulangi yang salah" tidak).
  useEffect(() => {
    if (tahap !== 'mengerjakan' || ulangiSalah) return;
    simpanSesiKuisTertunda({
      idSesi, paket, modulTerkunci: modulPaket(paket), mode, kodeSoal: daftarSoal.map(soal => soal.kode), ...(soalTampil ? { soalTampil } : {}),
      pilihan: daftarSoal.map((soal, urutan) => kodeTerpilih(soal, pilihan[urutan])), posisi, diubahPada: Date.now(),
      ...(batasWaktu === null ? {} : { batasPada: batasWaktu, kaliTambah }),
      ...(mode === 'akhir' ? { sifat: cara === 'ujian' ? 'ujian' as const : 'tryout' as const } : {}),
      ...(resmi ? { akun: true, belumTerkirim: [...belumTerkirim.current], pelanggaran } : {}),
    });
  }, [tahap, ulangiSalah, dariServer, idSesi, paket, cara, daftarSoal, pilihan, posisi, batasWaktu, kaliTambah, pelanggaran, versiKirim]);

  const jawabanServer = () => Object.fromEntries(daftarSoal.flatMap((soal, urutan): [string, string][] => {
    const kode = kodeTerpilih(soal, pilihan[urutan]);
    return kode ? [[soal.kode, kode]] : [];
  }));
  /** Balasan server: tenggat dan pelanggaran mengikuti; bila sudah ditutup, hasilnya dicatat dari jawaban yang dinilai server. */
  const terima = (balasan: BalasanUjian | null) => {
    const sesi = balasan?.sesi;
    if (!balasan || sesi?.id !== idSesi) return;
    if (!sesi.selesaiPada) {
      setBatasWaktu(keJamPerangkat(sesi.batasPada, balasan.sekarang));
      setKaliTambah(sesi.kaliTambah);
      if (sesi.sifat === 'ujian') setPelanggaran(sesi.pelanggaran);
      return;
    }
    // Server menutup sesi tetapi nilainya belum jadi: sesi tertunda dibiarkan sampai nilainya datang.
    const sudahDinilai = !!(sesi.rahasia ? sesi.ringkasanHasil : sesi.hasil);
    setDisiapkan(!sudahDinilai);
    if (!sudahDinilai || tahap === 'hasil') return;
    const dinilai = daftarSoal.map(soal => indeksTersimpan(soal, sesi.jawaban[soal.kode]));
    setPilihan(dinilai);
    if (sesi.alasanSelesai === 'dihentikan') setDihentikan({ sampai: balasan.ditangguhkanSampai });
    if (sesi.ringkasanHasil) tutupUjian(sesi.ringkasanHasil);
    else tutupSesi(dinilai);
  };
  const jadwalkanDraf = usePengirimDraf(resmi && tahap === 'mengerjakan', async () => {
    terima(await kirimPelanggaran());
    const kode = [...belumTerkirim.current];
    if (kode.length === 0) return;
    const semua = jawabanServer();
    terima(await panggilUjian({ aksi: 'simpan', id: idSesi, jawaban: Object.fromEntries(kode.map(satu => [satu, semua[satu]])) }));
    kode.forEach(satu => belumTerkirim.current.delete(satu));
    setVersiKirim(versi => versi + 1);
  });
  // Ujian yang ditutup server saat halaman ini tidak terbuka.
  useEffect(() => { if (server.ditutup && tahap === 'mengerjakan') terima({ sekarang: server.ditutup.selesaiPada!, sesi: server.ditutup, ditangguhkanSampai: server.ditangguhkanSampai }); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const jaga = useJagaUjian(idSesi, diawasi && tahap === 'mengerjakan', pelanggaran, (jenis: JenisPelanggaran, detik) => {
    if (!hukuman) return setPelanggaran(jumlah => jumlah + 1);
    void laporkanPelanggaran(idSesi, jenis, detik).then(terima).catch(() => undefined);
  });

  if (daftarSoal.length === 0) return <p role="alert">{t('latihan.kuis_ini_tidak_ada')} <a href={tautanLatihan('kuis')}>{t('latihan.kembali_ke_daftar_kuis')}</a></p>;

  const mulai = async (caraBaru: CaraKerja) => {
    if (sedangMulai.current) return;
    const modeBaru: ModePembahasan = caraBaru === 'latihan' ? 'langsung' : 'akhir';
    simpanPilihan(KUNCI_MODE, caraBaru === 'ujian' ? 'ujian' : modeBaru);
    // Waktu ujian dari paket yang benar-benar dikerjakan, bukan dari daftar sebelumnya (sesudah "ulangi yang belum benar" isinya lebih sedikit).
    let soalBaru = soalPaket(paket);
    let tampilBaru: SoalTampil[] | undefined;
    const id = idAcak();
    let batas = modeBaru === 'akhir' ? Date.now() + durasiUjian(soalBaru.length) * 1000 : null;
    // Tryout dan ujian hanya untuk akun, ujian hanya bila tidak ditangguhkan; layar awal menjelaskannya.
    if (modeBaru === 'akhir' && (!akun || (caraBaru === 'ujian' && !bisaUjian))) { setCara(caraBaru); setTahap('awal'); return; }
    saatMulaiKerja();
    if (modeBaru === 'akhir') {
      masukLayarPenuh();
      sedangMulai.current = true;
      try {
        const modul = modulPaket(paket);
        const balasan = await panggilUjian({
          aksi: 'mulai', id, sifat: caraBaru === 'ujian' ? 'ujian' : 'tryout', jenis: 'kuis', kodePaket: paket, ...(modul === null ? {} : { modulTerkunci: modul }),
          ...(caraBaru === 'ujian' ? isiUjian(paket) : { soal: soalBaru.map(soal => ({ kode: soal.kode, idSesiSoal: '', revisiSoal: null })) }),
        });
        tampilBaru = balasan.sesi!.soalTampil ?? undefined;
        if (tampilBaru) soalBaru = tampilBaru.map(jadiSoalKuis);
        batas = keJamPerangkat(balasan.sesi!.batasPada, balasan.sekarang);
      } catch (galat) {
        if (galat instanceof GalatPercobaan && galat.ditangguhkanSampai) setTangguh(galat.ditangguhkanSampai);
        else setPesan(teksGagalMulai(galat));
        setBelumCukup(galat instanceof GalatPercobaan && galat.kode === 'SOAL_BELUM_CUKUP');
        setCara(caraBaru);
        setTahap('awal');
        if (galat instanceof GalatPercobaan && galat.kode === 'SESI_MASIH_BERJALAN') await selaraskanUjian().catch(() => undefined);
        return;
      } finally {
        sedangMulai.current = false;
      }
    }
    setCara(caraBaru);
    setDariServer(modeBaru === 'akhir');
    setDisiapkan(false);
    setDaftarSoal(soalBaru);
    setSoalTampil(tampilBaru);
    setRingkasan(null);
    setBelumCukup(false);
    setPosisi(0);
    setPilihan([]);
    setBatasWaktu(batas);
    setKaliTambah(0);
    setPelanggaran(0);
    belumTerkirim.current.clear();
    setPesan(null);
    setDihentikan(null);
    setGagalKirim(false);
    setDisetujui(true);
    setIdSesi(id);
    setUlangiSalah(false);
    setTahap('mengerjakan');
  };

  const mulaiUlangiSalah = () => {
    const salah = daftarSoal.filter((soal, urutan) => pilihan[urutan] !== soal.indeksBenar);
    setDaftarSoal(salah);
    setPosisi(0);
    setPilihan([]);
    setBatasWaktu(mode === 'akhir' ? Date.now() + durasiUjian(salah.length) * 1000 : null);
    setKaliTambah(0);
    setUlangiSalah(true);
    setTahap('mengerjakan');
  };

  const judulTampil = ulangiSalah ? t('latihan.judul_ulangi_yang_salah', { judul }) : judul;
  const penandaWaktu = tahap === 'mengerjakan' && sisaDetik !== null && (
    <SisaWaktu sisaDetik={sisaDetik} kaliTambah={kaliTambah} saatTambah={() => {
      if (resmi) {
        void panggilUjian({ aksi: 'tambah', id: idSesi, urutan: kaliTambah + 1 }).then(terima).catch(() => setPesan(t('latihan.ujian_tambah_gagal')));
        return;
      }
      setBatasWaktu(batas => (batas === null ? batas : batas + TAMBAHAN_WAKTU_MS));
      setKaliTambah(kali => kali + 1);
    }} />
  );
  const kepala = (
    <div className="bar-ujian">
      <a className="keluar-ujian" href={tautanLatihan('kuis')}><Ikon nama="keluar" ukuran={18} />{t('latihan.keluar')}</a>
      {penandaWaktu}
    </div>
  );

  const jumlahUjian = isiUjian(paket).jumlah;
  if (tahap === 'awal') {
    return (
      <Rangka kepala={kepala} hero={<div className="judul-hero-sesi"><h1>{judul}</h1><p>{t('latihan.jumlah_soal', { jumlah: cara === 'ujian' ? jumlahUjian : jumlahBiasa })}</p></div>}>
        <div className="awal-ujian">
          <fieldset className="pilihan-mode">
            <legend>{t('latihan.pilih_mode')}</legend>
            <label className={cara === 'latihan' ? 'opsi-mode dipilih' : 'opsi-mode'}>
              <input type="radio" name="mode" checked={cara === 'latihan'} onChange={() => setCara('latihan')} />
              <span className="ikon-mode" aria-hidden="true"><Ikon nama="pensil" ukuran={22} /></span>
              <span className="teks-mode"><b>{t('latihan.mode_latihan')}</b><small>{t('latihan.jawaban_yang_tepat_dan_pembahasannya_muncul')}</small></span>
            </label>
            <label className={cara === 'tryout' ? 'opsi-mode dipilih' : 'opsi-mode'}>
              <input type="radio" name="mode" checked={cara === 'tryout'} onChange={() => setCara('tryout')} />
              <span className="ikon-mode" aria-hidden="true"><Ikon nama="jam" ukuran={22} /></span>
              <span className="teks-mode"><b>{t('latihan.tryout_judul')}</b><small>{t('latihan.waktunya_durasi_jawaban_yang_tepat_baru', { durasi: formatDurasi(durasiUjian(jumlahBiasa)) })}</small></span>
            </label>
            <label className={cara === 'ujian' ? 'opsi-mode dipilih' : 'opsi-mode'}>
              <input type="radio" name="mode" checked={cara === 'ujian'} onChange={() => setCara('ujian')} />
              <span className="ikon-mode" aria-hidden="true"><Ikon nama="jam" ukuran={22} /></span>
              <span className="teks-mode"><b>{t('latihan.mode_ujian')}</b><small>{t('latihan.ujian_kuis_ket', { jumlah: jumlahUjian, durasi: formatDurasi(jumlahUjian * DETIK_PER_SOAL_UJIAN) })}</small></span>
            </label>
          </fieldset>
          {cara === 'tryout' && akun && <AturanUjian sifat="tryout" />}
          {cara === 'ujian' && bisaUjian && <AturanUjian sifat="ujian" />}
          {cara === 'ujian' && tangguh && <p className="umpan-tabel kurang" role="alert">{teksDitangguhkan(tangguh)}</p>}
          {pesan && <p className="umpan-tabel kurang" role="alert">{pesan}</p>}
          {belumCukup && <button type="button" className="tautan-aksi" onClick={() => void mulai('tryout')}>{t('latihan.ujian_pakai_tryout')}</button>}
          {cara !== 'latihan' && !akun ? <AjakanMasuk /> : (
            <button type="button" className="aw-btn aw-btn-primary tombol-mulai" onClick={() => void mulai(cara === 'ujian' && !bisaUjian ? 'tryout' : cara)}>
              {cara === 'latihan' ? t('latihan.mulai_kuis') : cara === 'ujian' && bisaUjian ? t('latihan.ujian_mulai') : t('latihan.tryout_mulai')}
            </button>
          )}
        </div>
      </Rangka>
    );
  }

  if (tahap === 'hasil' && ringkasan) {
    return <HasilUjian kepala={kepala} ringkasan={ringkasan} capaian={capaian} saatUlang={() => void mulai('ujian')}
      catatan={dihentikan && <CatatanDihentikan sampai={dihentikan.sampai} />} />;
  }
  if (tahap === 'hasil') {
    return <HasilKuis kepala={kepala} daftarSoal={daftarSoal} pilihan={pilihan} capaian={capaian} ulangiSalah={ulangiSalah} saatUlang={() => void mulai(cara)} saatUlangiSalah={mulaiUlangiSalah}
      catatan={<>
        {dihentikan && <CatatanDihentikan sampai={dihentikan.sampai} />}
        {cara === 'tryout' && !ulangiSalah && <CatatanKepergian jumlah={pelanggaran} />}
      </>} />;
  }

  const soal = daftarSoal[posisi]!;
  const sudahDijawab = pilihan[posisi] !== undefined;
  const benarSejauhIni = pilihan.filter((indeks, urutan) => indeks === daftarSoal[urutan]!.indeksBenar).length;
  const jawab = (indeks: number) => {
    const baru = [...pilihan];
    baru[posisi] = indeks;
    setPilihan(baru);
    if (resmi) { belumTerkirim.current.add(soal.kode); jadwalkanDraf(); }
  };
  // Penilaian dicatat saat sesi diselesaikan, karena di mode ujian jawaban masih bisa diganti sampai saat itu.
  const tutupSesi = (akhir: Array<number | undefined>) => {
    putar('selesai', 'belajar');
    // Jawaban membawa sesinya (kejadian kuis server); sesi "ulangi yang salah" hanya melatih, tidak jadi sesi.
    const sesiServer = ulangiSalah ? undefined : { id: idSesi, kodePaket: paket, modulTerkunci: modulPaket(paket), jumlahSoal: daftarSoal.length, mode, tutup: true };
    daftarSoal.forEach((soalIni, urutan) => catatLatihan('kuis', soalIni.kode, akhir[urutan] === soalIni.indeksBenar, kodeTerpilih(soalIni, akhir[urutan]), sesiServer));
    const benarAkhir = akhir.filter((indeks, urutan) => indeks === daftarSoal[urutan]!.indeksBenar).length;
    const skor = `${benarAkhir}/${daftarSoal.length}`;
    if (!ulangiSalah) {
      hapusSesiKuisTertunda(paket);
      catatSesiKuisSelesai({
        id: idSesi, paket, modulTerkunci: modulPaket(paket), mode, jumlah: daftarSoal.length, benar: benarAkhir, selesai: Date.now(),
        jawaban: daftarSoal.map((soalIni, urutan) => ({ kode: soalIni.kode, pilihan: kodeTerpilih(soalIni, akhir[urutan]) })),
      });
    }
    if (ulangiSalah) setCapaian(null);
    else catatSkor(skor);
    setTahap('hasil');
  };
  const catatSkor = (skor: string) => {
    // Capaian dihitung sebelum rekor diperbarui, karena yang dibandingkan adalah nilai terbaik sebelum sesi ini.
    setCapaian(paket === PAKET_ACAK ? null : capaianKuis(bacaRekorPaket()[paket]?.terbaik, skor));
    simpanSkorPaket(paket, skor);
    catatAktivitas({ jenis: 'kuis', kode: paket, judul, waktu: Date.now(), hasil: skor });
  };
  // Ujian rahasia: benar/salah per soal tidak pernah ada di perangkat, jadi tidak ada progres per soal yang dicatat.
  const tutupUjian = (hasil: RingkasanUjianRahasia) => {
    putar('selesai', 'belajar');
    hapusSesiKuisTertunda(paket);
    catatSesiKuisSelesai({
      id: idSesi, paket, modulTerkunci: modulPaket(paket), mode: 'akhir', jumlah: hasil.total, benar: hasil.benar, selesai: Date.now(), jawaban: [], pelajaranUlang: hasil.pelajaranUlang,
    });
    catatSkor(`${hasil.benar}/${hasil.total}`);
    setRingkasan(hasil);
    setTahap('hasil');
  };
  const selesaikan = async () => {
    if (!resmi) return tutupSesi(pilihan);
    setSedangKirim(true);
    try {
      terima(await kirimPelanggaran());
      terima(await panggilUjian({ aksi: 'kirim', id: idSesi, jawaban: jawabanServer() }));
      setGagalKirim(false);
    } catch (galat) {
      if (galat instanceof GalatPercobaan && galat.kode === 'SESI_TIDAK_ADA') {
        hapusSesiKuisTertunda(paket);
        setPesan(t('latihan.ujian_tidak_ada'));
        setTahap('awal');
      } else setGagalKirim(true);
    } finally {
      setSedangKirim(false);
    }
  };
  saatWaktuHabis.current = () => void selesaikan();
  const terakhir = posisi + 1 === daftarSoal.length;

  // Soal yang sudah dijawab boleh dibuka lagi di kedua mode (mode latihan menampilkan pembahasannya lagi); soal berikutnya baru terbuka setelah soal sebelumnya dijawab.
  const bolehLoncat = (urutan: number) => urutan <= posisi || pilihan[urutan - 1] !== undefined;
  const jenisNomor = (urutan: number) => {
    const dipilih = pilihan[urutan];
    if (dipilih === undefined) return undefined;
    if (mode === 'akhir') return 'terjawab';
    return dipilih === daftarSoal[urutan]!.indeksBenar ? 'terjawab benar' : 'terjawab salah';
  };
  return (
    <Rangka kepala={kepala} hero={<>
      <div className="judul-hero-sesi berjalan">
        <h1>{judulTampil}</h1>
        <div className="progres-sesi">
          <span className="angka-progres">{t('umum.soal_nomor_dari_total', { nomor: posisi + 1, total: daftarSoal.length })}</span>
          {mode === 'langsung' && <span className="angka-progres">{t('latihan.benar_jumlah', { jumlah: benarSejauhIni })}</span>}
        </div>
      </div>
      {(!diawasi || disetujui) && <nav className="nomor-ujian" aria-label={t('latihan.navigasi_soal')}>
          <ol className="kotak-nomor">
            {daftarSoal.map((soalIni, urutan) => {
              const terjawab = pilihan[urutan] !== undefined;
              return (
                <li key={`${soalIni.kode}-${urutan}`}>
                  <button type="button" ref={el => { if (urutan === posisi) el?.scrollIntoView?.({ inline: 'center', block: 'nearest' }); }} className={jenisNomor(urutan)} aria-current={urutan === posisi}
                    aria-label={t('latihan.soal_nomor_status', { nomor: urutan + 1, status: terjawab ? t('latihan.terjawab') : t('latihan.belum_dijawab') })}
                    disabled={!bolehLoncat(urutan)} onClick={() => setPosisi(urutan)}>{angka(String(urutan + 1))}</button>
                </li>
              );
            })}
          </ol>
        </nav>}
    </>}>
      {disiapkan && <NilaiDisiapkan saatCoba={() => void panggilUjian({ aksi: 'keadaan' }).then(terima).catch(() => undefined)} />}
      {gagalKirim && <BelumTerkirim sedangKirim={sedangKirim} saatKirim={() => void selesaikan()} />}
      {pesan && <p className="umpan-tabel kurang" role="alert">{pesan}</p>}
      {diawasi && !disetujui ? (
        <PembukaUjian label={t('latihan.ujian_lanjutkan')} saatMulai={() => { saatMulaiKerja(); masukLayarPenuh(); setDisetujui(true); }}><AturanUjian sifat={hukuman ? 'ujian' : 'tryout'} /></PembukaUjian>
      ) : <>
      <KartuSoalKuis key={`${soal.kode}-${posisi}`} soal={soal} label={t('latihan.soal_nomor', { nomor: posisi + 1 })} sembunyikanLabel mode={mode} saatDijawab={jawab} dipilihAwal={pilihan[posisi]} fokusSaatPasang={pernahPindah.current} />
      <div className="nav-langkah">
        {posisi > 0
          ? <button type="button" className="tautan-aksi" onClick={() => setPosisi(posisi - 1)}>{t('latihan.soal_sebelumnya')}</button>
          : <span />}
        <button type="button" className="aw-btn aw-btn-primary" aria-disabled={!sudahDijawab || undefined} onClick={() => (!sudahDijawab ? setMintaJawab(true) : terakhir ? void selesaikan() : setPosisi(posisi + 1))}>
          {sedangKirim ? t('latihan.ujian_mengirim') : terakhir ? (mode === 'akhir' ? t('latihan.selesaikan') : t('hitung.lihat_hasil')) : t('latihan.soal_berikutnya')}
        </button>
      </div>
      {mintaJawab && !sudahDijawab && <p className="kecil redup" role="status">{t('latihan.pilih_jawaban_dulu')}</p>}
      </>}
      <LapisanUjian sifat={hukuman ? 'ujian' : 'tryout'} jaga={jaga} />
    </Rangka>
  );
}

function HasilKuis({ kepala, daftarSoal, pilihan, capaian, ulangiSalah, saatUlang, saatUlangiSalah, tinjau, catatan }: {
  kepala: React.ReactNode; daftarSoal: SoalKuis[]; pilihan: Array<number | undefined>; capaian: Capaian | null; ulangiSalah: boolean;
  saatUlang: () => void; saatUlangiSalah: () => void;
  /** Hasil sesi lama dari Riwayat: tanpa tombol ulang; hanya tautan ke kuisnya. */
  tinjau?: { tautanUlang: string };
  catatan?: React.ReactNode;
}) {
  const benar = daftarSoal.filter((soal, urutan) => pilihan[urutan] === soal.indeksBenar).length;
  const persen = persenBulat({ benar, total: daftarSoal.length });
  const tidakDijawab = daftarSoal.filter((_, urutan) => pilihan[urutan] === undefined).length;
  // Fokus ke judul skor supaya pembaca layar langsung membaca hasil (LAT-003).
  const judulSkor = useRef<HTMLHeadingElement>(null);
  useEffect(() => { judulSkor.current?.focus(); }, []);
  return (
    <Rangka kepala={kepala} hero={<div className="judul-hero-sesi"><h1 ref={judulSkor} tabIndex={-1}>{t('latihan.skor')}</h1></div>}>
      {catatan}
      <div className="kartu ringkasan-kuis">
        <div>
          <p className="label-langkah">{t('latihan.skor')}</p>
          <p className="skor-besar">{angka(String(benar))}<small>/{angka(String(daftarSoal.length))}</small></p>
        </div>
        <dl className="rincian-skor">
          <div className="skor-benar"><dt>{t('latihan.benar')}</dt><dd>{angka(String(benar))}</dd></div>
          <div className="skor-salah"><dt>{t('latihan.salah')}</dt><dd>{angka(String(daftarSoal.length - benar - tidakDijawab))}</dd></div>
          {tidakDijawab > 0 && <div><dt>{t('latihan.tidak_dijawab')}</dt><dd>{angka(String(tidakDijawab))}</dd></div>}
          <div><dt>{t('latihan.nilai')}</dt><dd>{angka(String(persen))}%</dd></div>
        </dl>
        {capaian && <CapaianKuis capaian={capaian} />}
        {ulangiSalah && <p className="capaian-kuis keterangan">{t('latihan.nilai_terbaik_paket_tidak_berubah')}</p>}
        <div className="aksi-hasil">
          {tinjau
            ? <a className="tautan-aksi" href={tinjau.tautanUlang}>{t('latihan.kerjakan_lagi')}</a>
            : benar < daftarSoal.length
              ? <button type="button" className="aw-btn aw-btn-primary" onClick={saatUlangiSalah}>{t('latihan.ulangi_soal_belum_benar')}</button>
              : <button type="button" className="aw-btn aw-btn-primary" onClick={saatUlang}>{t('latihan.kerjakan_lagi')}</button>}
          {!tinjau && benar < daftarSoal.length && <button type="button" className="tautan-aksi" onClick={saatUlang}>{t('latihan.kerjakan_lagi')}</button>}
          <a className="tautan-aksi" href={tinjau ? tautanRiwayatLatihan() : tautanLatihan('kuis')}>{tinjau ? t('latihan.riw_judul') : t('latihan.pilih_kuis_lain')}</a>
        </div>
      </div>

      <section className="tumpuk-rapat" aria-labelledby="judul-pembahasan">
        <h2 id="judul-pembahasan">{t('hitung.pembahasan')}</h2>
        <ol className="daftar-polos tumpuk-rapat">
          {daftarSoal.map((soal, urutan) => {
            const dipilih = pilihan[urutan];
            const tepat = dipilih === soal.indeksBenar;
            return (
              <li key={soal.kode}>
                <details className={tepat ? 'butir-pembahasan benar' : 'butir-pembahasan salah'} open={!tepat}>
                  <summary>
                    <span className="status-butir"><Ikon nama={tepat ? 'benar' : 'salah'} ukuran={16} />{tepat ? t('latihan.benar') : dipilih === undefined ? t('latihan.tidak_dijawab') : t('latihan.salah')}</span>
                    <span className="soal-butir"><b>{t('latihan.soal_nomor_2', { nomor: urutan + 1 })}</b> <Sebaris isi={soal.pertanyaan} /></span>
                    <Ikon nama="kembali" ukuran={18} />
                  </summary>
                  <div className="isi-butir">
                    <div className={tepat ? 'jawab-butir tepat' : 'jawab-butir salah'}>
                      <span className="label-butir">{t('hitung.jawabanmu')}</span>
                      {dipilih === undefined ? <span>{t('latihan.tidak_dijawab_waktu_habis')}</span>
                        : <span><b>{hurufPilihan(dipilih)}.</b> <Sebaris isi={soal.pilihan[dipilih]!} /></span>}
                    </div>
                    {!tepat && (
                      <div className="jawab-butir tepat">
                        <span className="label-butir">{t('latihan.jawaban_tepat')}</span>
                        <span><b>{hurufPilihan(soal.indeksBenar)}.</b> <Sebaris isi={soal.pilihan[soal.indeksBenar]!} /></span>
                      </div>
                    )}
                    <div className="teks-butir">
                      <span className="label-butir">{t('hitung.pembahasan')}</span>
                      <p><Sebaris isi={soal.pembahasan} /></p>
                      <PembahasanTambahan soal={soal} dipilih={dipilih} />
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>
    </Rangka>
  );
}

/** Hasil ujian: soal mana yang salah, jawaban tepat, dan pembahasan sengaja tidak ada. */
function HasilUjian({ kepala, ringkasan: { benar, total, pelajaranUlang }, capaian, catatan, saatUlang, tinjau }: {
  kepala: React.ReactNode; ringkasan: RingkasanUjianRahasia; capaian: Capaian | null; catatan?: React.ReactNode;
  saatUlang?: () => void; tinjau?: { tautanUlang: string };
}) {
  const persen = persenBulat({ benar, total });
  const judulSkor = useRef<HTMLHeadingElement>(null);
  useEffect(() => { judulSkor.current?.focus(); }, []);
  return (
    <Rangka kepala={kepala} hero={<div className="judul-hero-sesi"><h1 ref={judulSkor} tabIndex={-1}>{t('latihan.skor')}</h1></div>}>
      {catatan}
      <div className="kartu ringkasan-kuis">
        <div>
          <p className="label-langkah">{t('latihan.skor')}</p>
          <p className="skor-besar">{angka(String(benar))}<small>/{angka(String(total))}</small></p>
        </div>
        <dl className="rincian-skor">
          <div className="skor-benar"><dt>{t('latihan.benar')}</dt><dd>{angka(String(benar))}</dd></div>
          <div><dt>{t('latihan.nilai')}</dt><dd>{angka(String(persen))}%</dd></div>
          <div><dt>{t('latihan.ujian_predikat')}</dt><dd>{teksPredikat(predikatDari(persen))}</dd></div>
        </dl>
        {capaian && <CapaianKuis capaian={capaian} />}
        <div className="aksi-hasil">
          {tinjau ? <a className="tautan-aksi" href={tinjau.tautanUlang}>{t('latihan.kerjakan_lagi')}</a>
            : <button type="button" className="tautan-aksi" onClick={saatUlang}>{t('latihan.kerjakan_lagi')}</button>}
          <a className="tautan-aksi" href={tinjau ? tautanRiwayatLatihan() : tautanLatihan('kuis')}>{tinjau ? t('latihan.riw_judul') : t('latihan.pilih_kuis_lain')}</a>
        </div>
      </div>
      {pelajaranUlang.length > 0 && (
        <section className="tumpuk-rapat" aria-labelledby="judul-ulangi">
          <h2 id="judul-ulangi">{t('latihan.ujian_ulangi_pelajaran')}</h2>
          <ul className="daftar-polos tumpuk-rapat">
            {pelajaranUlang.map(slug => {
              const pelajaran = cariPelajaran(slug);
              return <li key={slug}>{pelajaran ? <a className="tautan-aksi" href={tautanBelajar(slug)}>{pelajaran.judul}</a> : slug}</li>;
            })}
          </ul>
        </section>
      )}
      {benar < total && <p className="keterangan">{t('latihan.ujian_tanpa_kunci')}</p>}
    </Rangka>
  );
}

/**
 * Hasil satu sesi kuis yang sudah selesai (skor + pembahasan tiap soal), dibuka dari Riwayat. Jawaban dari perangkat bila ada,
 * selain itu dari server (akun). Soal yang tak lagi dikenal dilewati.
 */
export function TinjauSesiKuis({ idSesi, sesi, repo }: { idSesi: string; sesi?: Sesi | null | undefined; repo?: RepoAkun | null | undefined }) {
  const lokal = bacaSesiKuisSelesai().find(isi => isi.id === idSesi);
  const [dariServer, setDariServer] = useState<Array<{ kode: string; pilihan: unknown }> | null>(null);
  const [gagal, setGagal] = useState(false);
  useEffect(() => {
    if (lokal || !sesi || !repo) return;
    let dipakai = true;
    repo.pengguna.bacaJawabanKuis(idSesi).then(baris => { if (dipakai) setDariServer(baris.map(isi => ({ kode: isi.soalKode, pilihan: isi.pilihan }))); })
      .catch(() => { if (dipakai) setGagal(true); });
    return () => { dipakai = false; };
  }, [idSesi, lokal, sesi?.userId, repo]);
  const jawaban = lokal?.jawaban ?? dariServer;
  const semua = daftarSoalKuis();
  const gabung = (jawaban ?? []).flatMap(isi => { const soal = semua.find(lain => lain.kode === isi.kode); return soal ? [{ soal, pilihan: indeksTersimpan(soal, isi.pilihan) }] : []; });
  const kepala = <div className="bar-ujian"><a className="keluar-ujian" href={tautanRiwayatLatihan()}><Ikon nama="kembali" ukuran={18} />{t('latihan.riw_judul')}</a></div>;
  if (lokal?.pelajaranUlang) {
    return <HasilUjian kepala={kepala} ringkasan={{ benar: lokal.benar, total: lokal.jumlah, pelajaranUlang: lokal.pelajaranUlang }} capaian={null} tinjau={{ tautanUlang: tautanLatihan('kuis', lokal.paket) }} />;
  }
  if (gabung.length === 0) {
    return <Rangka kepala={kepala} hero={<div className="judul-hero-sesi"><h1>{t('latihan.skor')}</h1></div>}><p role={gagal || jawaban ? 'alert' : 'status'}>{t('latihan.riw_hasil_tidak_ada')}</p></Rangka>;
  }
  return (
    <HasilKuis kepala={kepala} daftarSoal={gabung.map(isi => isi.soal)} pilihan={gabung.map(isi => isi.pilihan)} capaian={null} ulangiSalah={false}
      saatUlang={() => {}} saatUlangiSalah={() => {}} tinjau={{ tautanUlang: lokal ? tautanLatihan('kuis', lokal.paket) : tautanLatihan() }} />
  );
}

/** Rangka halaman sesi: hero gelap (bar atas, judul/nomor soal) lalu lembar terang berujung membulat yang menimpa hero dan mengisi sisa layar. */
export function Rangka({ kepala, hero, children, kelasIsi = 'sesi-kuis ruang-ujian tumpuk' }: { kepala: React.ReactNode; hero: React.ReactNode; children: React.ReactNode; kelasIsi?: string }) {
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  return (
    <main className="halaman-beranda halaman-sesi">
      <div className="hero-beranda latar-sesi" aria-hidden="true" />
      {kepala}
      <div className="hero-sesi">{hero}</div>
      <div className="lembar-sesi">
        <div className={kelasIsi}>{children}</div>
      </div>
    </main>
  );
}

/** Nilai terbaik di paket ini setelah sesi barusan: apakah naik, dan seberapa jauh lagi ke predikat berikutnya. */
function CapaianKuis({ capaian }: { capaian: Capaian }) {
  const { persenTerbaik, persenSebelumnya, terbaikBaru, predikatNaik } = capaian;
  const target = teksTarget(persenTerbaik);
  return (
    <div className="capaian-kuis">
      <p><b>{t('latihan.nilai_terbaikmu_persen_predikat', { persen: angka(String(persenTerbaik)), predikat: teksPredikat(predikatDari(persenTerbaik)) })}</b></p>
      <p className="keterangan">
        {terbaikBaru
          ? (persenSebelumnya === null ? t('latihan.percobaan_pertama_di_paket_ini') : t('latihan.nilai_terbaik_baru_naik_dari', { persen: angka(String(persenSebelumnya)) }))
          : t('latihan.belum_melampaui_nilai_terbaikmu')}
        {predikatNaik && persenSebelumnya !== null && <> {t('latihan.predikat_naik_ke', { predikat: teksPredikat(predikatNaik) })}</>}
        {target && <> {target}.</>}
      </p>
    </div>
  );
}
