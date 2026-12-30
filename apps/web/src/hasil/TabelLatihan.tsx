// Tabel faraidh isian soal latihan (spec B2–B6, B9; acuan: mockup-tabel-faraidh-final.html, tab "Soal biasa").
//   Menerima: TabelSoal (kunci dari engine, @waris/latihan), mode, jangkar dari luar, dan aksi ke kartu induk.
//   Memutuskan: tampilan sel (pilih/angka/terisi/0/–), sel bersama saat pelajar memilih, penilaian lewat nilaiSemuaKolom.
//   Menyerahkan: PercobaanTabel ke Hasil tiap Periksa yang lolos "belum lengkap" (XP, confetti, pencatatan diputuskan Hasil).
//   Mode ujian: tanpa Periksa dan tanpa bantuan; isian dilaporkan ke UjianSoal, yang mengirim dan mengembalikan nilainya.
//   Tangga bantuan (spec tangga-bantuan-soal): umpan salah menunjuk kolom; setelah 2 usaha ada petunjuk 1/2 di kolom
//   pertama yang belum benar, lalu buka jawaban kolom itu saja (XP soal hangus, dikonfirmasi dengan mengetik "hangus").

import { Fragment, useEffect, useRef, useState } from 'react';
import { Confetti } from '../ui/Confetti';
import { fpb } from '@waris/math';
import { DialogKonfirmasi } from '../ui/Dialog';
import { BantuanKolom } from './BantuanKolom';
import { kalimatPetunjuk } from './kalimatPetunjuk';
import { Tebal } from './Tebal';
import { ID_KOLOM_PENGALI, KATA_HANGUS, isianDenganKolomDibuka, kolomSasaran, penandaXp, semuaKolomTabel, USAHA_SEBELUM_PETUNJUK } from '../tanggaBantuan';
import { angka, angkaLatin, t } from '../terjemah';
import { jenisDari } from '../checklist';
import { bacaTanggaSoal, simpanTanggaSoal } from '../bantuanSoal';
import { bacaIsianSoal, hapusIsianSoal, hitungTerisi, simpanIsianSoal } from '../isianSoal';
import { LABEL_SEHARI } from '../konten/ahliWaris';
import { ID_BARIS_MAUQUF, INDEKS_KONTRAS, nilaiSemuaKolom, petunjukKolom, satukanIsianPerOrang, PILIHAN_BAGIAN, putusanLatihan, type BarisSoal, type HasilKolom, type HasilNilai, type IsianTabel, type Jangkar, type KolomSoal, type KonteksPetunjuk, type ModeSoal, type PercobaanTabel, type TabelSoal } from '@waris/latihan';

// Id kolom tabel soal biasa (packages/latihan/src/tabel/susunBiasa.ts).
const ID_KOLOM_BAGIAN = 'bagian';
const ID_KOLOM_ASHL = 'ashl';
const ID_KOLOM_AKHIR = 'akhir';
// Nama kelompok dari engine untuk akdariyyah (packages/engine, tabel.baris[].kelompok).
const KELOMPOK_AKDARIYYAH = 'AKDARIYYAH';

interface Props {
  tabel: TabelSoal;
  mode: ModeSoal;
  /** Dipilih pemanggil sekali per sesi soal (di server: dari sesi); komponen tidak mengacak sendiri (B5). */
  jangkar: Jangkar | null;
  /** Mode latihan: tiap Periksa. */
  saatPercobaan?: (percobaan: PercobaanTabel) => void;
  /** Mode ujian: isian terkini, untuk dikirim UjianSoal. */
  saatIsian?: (isian: IsianTabel) => void;
  /** Mode ujian sesudah Kirim: sel yang salah ditandai. */
  hasilUjian?: readonly HasilKolom[] | undefined;
  /** Soal sudah selesai (benar atau semua kolom dibuka): semua kolom tampil sebagai kunci, tanpa tangga. */
  terbuka: boolean;
  /** Tangga bantuan soal latihan; tanpa ini tabel tidak punya bantuan. */
  bantuan?: BantuanTabel | undefined;
  /** Isian dikunci dari luar (Ujian sesudah Kirim, tugas kelas yang ditutup). */
  terkunci?: boolean;
  /** Nama mayit untuk judul kolom munasakhat; tanpa ini id dipakai apa adanya. */
  namaDari?: (id: string) => string;
  /** Soal latihan: isian tersimpan per kode soal supaya soal yang terputus bisa dilanjutkan (spec siklus kasus dan soal). */
  kodeSoal?: string | undefined;
  revisiSoal?: string | undefined;
  /** Kosongkan pada isian yang sudah terisi = percobaan baru (jangkar diacak ulang oleh pemanggil). */
  saatKosongkan?: (() => void) | undefined;
  /** Kotak Cara mengisi tidak ditampilkan (tabel kedua dan seterusnya dalam satu soal, mis. gharqa). */
  tanpaCara?: boolean;
}

/** Hubungan tabel dengan layar induk untuk tangga bantuan; pencatatan, XP, dan penyelesaian soal milik induk. */
export interface BantuanTabel {
  konteks: KonteksPetunjuk;
  /** tamu = belum masuk akun: XP tidak tersimpan, jadi tidak dijanjikan (LAT-028). */
  xp: { bobot: number; masihAda: boolean; hangus: boolean; tamu?: boolean };
  saatPetunjuk: (idKolom: string, tingkat: 1 | 2) => void;
  saatBukaKolom: (idKolom: string) => void;
}

const MAKS_DIGIT_ISIAN = 6;
const BATAS_DIGIT = new RegExp(`^\\d{0,${MAKS_DIGIT_ISIAN}}$`);
const BAGIAN_TERHALANG = 'Terhalang';
const adalahAshabah = (bagian: string | undefined) => bagian === 'Ashabah' || bagian === '1/6 + Ashabah';

const hurufAwalBesar = (teks: string) => teks.charAt(0).toUpperCase() + teks.slice(1);
const namaKemungkinan = (kemungkinan: string | undefined): string => (
  kemungkinan === 'hidup' ? t('hitung.tabel.kemungkinan.hidup') : kemungkinan === 'mati' ? t('hitung.tabel.kemungkinan.mati')
  : kemungkinan === 'lk' ? t('hitung.tabel.kemungkinan.lk') : kemungkinan === 'pr' ? t('hitung.tabel.kemungkinan.pr')
  : kemungkinan === 'haml.mati' ? t('hitung.tabel.kemungkinan.haml_mati') : kemungkinan === 'haml.lk' ? t('hitung.tabel.kemungkinan.haml_lk')
  : kemungkinan === 'haml.duaLk' ? t('hitung.tabel.kemungkinan.haml_dua_lk')
  : kemungkinan === 'haml.pr' ? t('hitung.tabel.kemungkinan.haml_pr') : kemungkinan === 'haml.duaPr' ? t('hitung.tabel.kemungkinan.haml_dua_pr')
  : kemungkinan === 'hamlHnb.mati' ? t('hitung.tabel.kemungkinan.haml_hnb_mati') : kemungkinan === 'hamlHnb.lk' ? t('hitung.tabel.kemungkinan.haml_hnb_lk')
  : kemungkinan === 'hamlHnb.pr' ? t('hitung.tabel.kemungkinan.haml_hnb_pr') : kemungkinan === 'hamlHnb.duaLk' ? t('hitung.tabel.kemungkinan.haml_hnb_dua_lk')
  : kemungkinan === 'hamlHnb.duaPr' || kemungkinan === 'haml.tepatDuaPr' ? t('hitung.tabel.kemungkinan.haml_hnb_dua_pr') : kemungkinan === 'hamlHnb.lkPr' ? t('hitung.tabel.kemungkinan.haml_hnb_lk_pr') : kemungkinan ?? '');

// Munasakhat: kolom mas'alah dinomori dari id ('m2' → 2); nama mayit dari pemanggil (`namaDari`).
export const judulKolomDari = (kolom: KolomSoal, namaDari: (id: string) => string): string => {
  const nama = kolom.mayit ? namaDari(kolom.mayit) : '';
  const nomor = kolom.id.replace(/^m/, '');
  return ({
    bagian: () => (kolom.mayit ? t('hitung.tabel.judul_bagian_mayit', { nama }) : t('hitung.bagian')),
    asalMasalah: () => t('hitung.asal_masalah'), asalMasalahAkhir: () => t('hitung.tabel.asal_masalah_akhir'),
    masalahPertama: () => t('hitung.tabel.judul_masalah', { nomor, nama }), masalahLanjutan: () => t('hitung.tabel.judul_masalah', { nomor, nama }),
    jamiah: () => t('hitung.jami_ah'),
    bagianKemungkinan: () => t('hitung.tabel.judul_bagian_kemungkinan', { kemungkinan: namaKemungkinan(kolom.kemungkinan) }),
    sahamKemungkinan: () => hurufAwalBesar(namaKemungkinan(kolom.kemungkinan)), jamiahSekarang: () => t('hitung.tabel.jamiah_diberikan'),
    didudukkanSebagai: () => t('hitung.tabel.didudukkan_sebagai'), bagianPerantara: () => t('hitung.tabel.bagian_perantara'),
  } as Record<string, () => string>)[kolom.idJudul]?.() ?? kolom.idJudul;
};

function labelPilihan(bagian: string): string {
  if (bagian === 'Ashabah') return t('hitung.ashabah');
  if (bagian === BAGIAN_TERHALANG) return t('hitung.terhalang');
  return bagian.split(' + ').map(potong => (potong === 'Ashabah' ? t('hitung.ashabah') : angka(potong))).join(' + ');
}

/** Kursi dzawil arham (kunci ahli waris dari engine) → nama sehari-hari. */
const labelKursi = (kunci: string): string => (LABEL_SEHARI as Record<string, string>)[kunci] ?? jenisDari(kunci as never)?.label ?? kunci;
const labelUntuk = (kolom: KolomSoal, nilai: string): string => (kolom.idJudul === 'didudukkanSebagai' ? labelKursi(nilai) : labelPilihan(nilai));

export function TabelLatihan({ tabel, mode, jangkar, saatPercobaan, saatIsian, hasilUjian, terbuka, bantuan, terkunci = false, namaDari = id => id, tanpaCara = false, kodeSoal, revisiSoal, saatKosongkan }: Props) {
  const judul = (kolom: KolomSoal) => judulKolomDari(kolom, namaDari);
  const ujian = mode === 'ujian';
  const [isian, setIsian] = useState<IsianTabel>(() => satukanIsianPerOrang(tabel, (kodeSoal && bacaIsianSoal(kodeSoal, revisiSoal)?.isian) || { kepala: {}, sel: {} }));
  const isianAwal = useRef(isian);
  const [hasil, setHasil] = useState<HasilNilai | null>(null);
  // LAT-007: umpan menunjuk kolom salah pertama saja, tapi menyebut berapa kolom lain yang juga belum tepat (tanpa menamainya).
  const [kolomSalahLain, setKolomSalahLain] = useState(0);
  const [tolakBulat, setTolakBulat] = useState<'bukanBulat' | 'terlaluPanjang' | false>(false);
  const sudahBergabung = useRef(new Set<string>());

  // Setiap perubahan isian disimpan; kosong = hapus. Soal benar / jawaban dibuka dihapus oleh Hasil.
  useEffect(() => {
    if (!kodeSoal || isian === isianAwal.current) return;
    if (hitungTerisi(isian) > 0) simpanIsianSoal(kodeSoal, isian, hitungKotak(tabel, jangkar), revisiSoal); else hapusIsianSoal(kodeSoal);
  }, [isian]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { saatIsian?.(isian); }, [isian]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tangga bantuan per percobaan: usaha, kolom yang petunjuknya dibuka, kolom yang jawabannya dibuka, dan kolom sasaran tangga.
  // Dipulihkan dari perangkat supaya muat ulang tidak mengembalikan tangga ke nol sementara isian kembali (LAT-006).
  const tanggaAwal = useRef(kodeSoal && !ujian ? bacaTanggaSoal(kodeSoal, revisiSoal) : undefined).current;
  const [dibuka, setDibuka] = useState<ReadonlySet<string>>(() => new Set(tanggaAwal?.dibuka ?? []));
  const [usaha, setUsaha] = useState(tanggaAwal?.usaha ?? 0);
  const [salah, setSalah] = useState(tanggaAwal?.salah ?? 0);
  const [tingkatPetunjuk, setTingkatPetunjuk] = useState<Record<string, 1 | 2>>(tanggaAwal?.tingkatPetunjuk ?? {});
  // Isian pada Periksa terakhir yang belum benar: Periksa ulang tanpa perubahan tidak dihitung dan tidak dilaporkan (LAT-006).
  const terakhirDiperiksa = useRef(tanggaAwal?.terakhirDiperiksa);
  useEffect(() => {
    if (kodeSoal && !ujian) simpanTanggaSoal(kodeSoal, { revisi: revisiSoal, usaha, salah, dibuka: [...dibuka], tingkatPetunjuk, terakhirDiperiksa: terakhirDiperiksa.current });
  }, [usaha, salah, dibuka, tingkatPetunjuk]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sasaran, setSasaran] = useState<string | null>(null);
  const [dialogBuka, setDialogBuka] = useState<string | 'semua' | null>(null);

  const selesai = hasil?.jenis === 'benar';
  const semuaKunci = terbuka && !selesai;
  const kolomTerbuka = (idKolom: string) => semuaKunci || dibuka.has(idKolom);
  const terkunciIsian = selesai || semuaKunci || terkunci;

  /** Hasil per kolom atas isian pelajar, dengan kolom yang dibuka dianggap benar. */
  const isianEfektif = () => isianDenganKolomDibuka(tabel, isian, dibuka);
  const periksa = () => {
    const efektif = isianEfektif();
    const hasilKolom = nilaiSemuaKolom(tabel, efektif, jangkar);
    const nilai = putusanLatihan(hasilKolom);
    setHasil(nilai);
    setKolomSalahLain(nilai.jenis === 'salah' ? hasilKolom.filter(kolom => kolom.status === 'salah').length - 1 : 0);
    setTolakBulat(false);
    setSasaran(nilai.jenis === 'benar' ? null : kolomSasaran(hasilKolom, dibuka));
    const diperiksa = JSON.stringify(efektif);
    if (nilai.jenis !== 'benar' && terakhirDiperiksa.current === diperiksa) return;
    terakhirDiperiksa.current = diperiksa;
    if (nilai.jenis !== 'benar' && hitungTerisi(isian) > 0) setUsaha(jumlah => jumlah + 1);
    if (nilai.jenis === 'salah') setSalah(jumlah => jumlah + 1);
    if (nilai.jenis === 'belumLengkap') return;
    saatPercobaan?.({ mode, aksi: 'periksa', isian: efektif, jangkar, hasilKolom, benarSemua: nilai.jenis === 'benar' });
  };
  const kosongkan = () => {
    if (hitungTerisi(isian) > 0) saatKosongkan?.();
    setIsian({ kepala: {}, sel: {} }); setHasil(null); setTolakBulat(false); terakhirDiperiksa.current = undefined;
    setDibuka(new Set()); setUsaha(0); setSalah(0); setTingkatPetunjuk({}); setSasaran(null);
  };

  const bukaKolom = (idKolom: string[]) => {
    if (!bantuan) return;
    const baru = new Set([...dibuka, ...idKolom]);
    idKolom.filter(id => !dibuka.has(id)).forEach(id => bantuan.saatBukaKolom(id));
    setDibuka(baru);
    const efektif = isianDenganKolomDibuka(tabel, isian, baru);
    const hasilKolom = nilaiSemuaKolom(tabel, efektif, jangkar);
    const berikut = kolomSasaran(hasilKolom, baru);
    setSasaran(berikut);
    // Tidak ada lagi kolom yang perlu bantuan: soal selesai, dilaporkan sebagai Periksa atas isian efektif (kolom dibuka = kunci).
    if (berikut === null) {
      const nilai = putusanLatihan(hasilKolom);
      setHasil(nilai);
      saatPercobaan?.({ mode, aksi: 'periksa', isian: efektif, jangkar, hasilKolom, benarSemua: nilai.jenis === 'benar' });
    } else setHasil(null); // umpan lama menunjuk kolom yang baru dibuka; seperti mengetik, umpan dibersihkan
  };
  // XP yang masih bisa hangus meminta konfirmasi mengetik sekali; sesudahnya (atau bila XP sudah didapat) langsung buka.
  const mintaBuka = (target: string | 'semua') => {
    if (bantuan && bantuan.xp.masihAda && !bantuan.xp.hangus && dibuka.size === 0) setDialogBuka(target);
    else bukaKolom(target === 'semua' ? semuaKolomTabel(tabel) : [target]);
  };
  const lanjutBuka = () => { const target = dialogBuka!; setDialogBuka(null); bukaKolom(target === 'semua' ? semuaKolomTabel(tabel) : [target]); };

  const isiPilihan = (idBaris: string, idKolom: string, nilai: string) => {
    setIsian(lama => ({ ...lama, sel: { ...lama.sel, [idBaris]: { ...lama.sel[idBaris], [idKolom]: nilai } } }));
    setHasil(null);
  };
  // Hanya bilangan bulat (B2): ketikan lain ditolak utuh, kotak kembali ke isi terakhir yang sah.
  const isiAngka = (teks: string, simpan: (nilai: string) => void) => {
    // Pemisah ribuan ("1.000", "1 000") dibuang, bukan ditolak (LAT-010).
    const latin = angkaLatin(teks).replace(/^(\d{1,3})((?:[.\s]\d{3})+)$/, (_, depan: string, ribuan: string) => depan + ribuan.replace(/[.\s]/g, ''));
    if (BATAS_DIGIT.test(latin)) simpan(latin);
    // Bilangan bulat yang kepanjangan dipotong dengan pesan batasnya; pesan 'hanya bilangan bulat' hanya untuk ketikan lain (LAT-017).
    else if (/^\d+$/.test(latin)) { simpan(latin.slice(0, MAKS_DIGIT_ISIAN)); setTolakBulat('terlaluPanjang'); }
    else setTolakBulat('bukanBulat');
  };

  const namaBaris = (baris: BarisSoal) => (baris.id === ID_BARIS_MAUQUF ? t('hitung.tabel.ditahan') : baris.nama);
  const kunciSel = (baris: BarisSoal, kolom: KolomSoal): string | undefined => {
    const acuan = kolom.jenis === 'bulat' ? acuanPilihan(tabel, kolom) : undefined;
    return baris.kunci[kolom.id] ?? (acuan && baris.kunci[acuan.id] === BAGIAN_TERHALANG ? '0' : undefined);
  };
  const bagianDipilih = (baris: BarisSoal, idKolom: string) => (kolomTerbuka(idKolom) ? baris.kunci[idKolom] : isian.sel[baris.id]?.[idKolom]);
  const memilihTerhalang = (baris: BarisSoal, kolom: KolomSoal) => {
    // Jami'ah menjumlah semua mas'alah: Terhalang di satu mas'alah tidak menolkannya.
    if (kolom.id === tabel.pengali?.kolomJamiah) return false;
    const acuan = acuanPilihan(tabel, kolom);
    return !!acuan && bagianDipilih(baris, acuan.id) === BAGIAN_TERHALANG;
  };

  // B4: baris berurutan yang satu kelompok engine dan dipilih sama oleh pelajar bergabung langsung.
  // LAT-020: setelah kuncinya terbuka, kolom Bagian ikut bergabung (akdariyyah: 2/3 satu sel bersama kakek dan saudari), kelompoknya sama dengan kolom Asal masalah.
  // Saat masih diisi, tiap baris punya pilihannya sendiri, jadi tidak digabung.
  const rentangGabung = (kolom: KolomSoal): Map<number, number> => {
    const rentang = new Map<number, number>();
    const kolomBagian = kolom.id === ID_KOLOM_BAGIAN;
    const idPilihan = kolom.gabungDari ?? (kolomBagian && kolomTerbuka(kolom.id) ? kolom.id : undefined);
    if (!idPilihan) return rentang;
    const idKelompok = kolomBagian ? ID_KOLOM_ASHL : kolom.id;
    const kelas = (baris: BarisSoal) => {
      const bagian = bagianDipilih(baris, idPilihan);
      return !bagian || bagian === BAGIAN_TERHALANG ? undefined : adalahAshabah(bagian) ? 'ashabah' : bagian;
    };
    for (let awal = 0; awal < tabel.baris.length; awal++) {
      const kelompok = tabel.baris[awal]!.kelompok[idKelompok];
      const jenis = kelas(tabel.baris[awal]!);
      if (kelompok === undefined || jenis === undefined) continue;
      let akhir = awal + 1;
      while (akhir < tabel.baris.length && tabel.baris[akhir]!.kelompok[idKelompok] === kelompok && kelas(tabel.baris[akhir]!) === jenis) akhir++;
      if (akhir - awal > 1) { rentang.set(awal, akhir - awal); awal = akhir - 1; }
    }
    return rentang;
  };

  const tandai = new Set<string>();
  if (hasil?.jenis === 'belumLengkap') {
    hasil.idBarisKosong.forEach(id => tandai.add(`${hasil.idKolom}|${id}`));
    if (hasil.kepalaKosong) tandai.add(`${hasil.idKolom}|kepala`);
  }
  // Salah: seluruh kolom merah, tanpa menunjuk baris (kolom dengan dua pilihan jadi langsung tertebak bila baris ditunjuk).
  if (hasil?.jenis === 'salah') {
    const idBaris = hasil.idKolom === ID_KOLOM_PENGALI ? Object.keys(tabel.pengali?.kunci ?? {}) : tabel.baris.map(baris => baris.id);
    idBaris.forEach(id => tandai.add(`${hasil.idKolom}|${id}`));
    tandai.add(`${hasil.idKolom}|kepala`);
  }

  hasilUjian?.forEach(kolom => kolom.sel.filter(sel => !sel.benar).forEach(sel => tandai.add(`${kolom.idKolom}|${sel.idBaris}`)));

  // Ujian: isian yang benar tapi bukan bentuk terkecil (12 untuk 6) tidak dicoret; hanya sel yang ditandai salah.
  const kunciDicoret = (diisi: string | undefined, kunci: string, tampil: (teks: string) => string, idSel: string) => (
    <span className="kunci">{diisi && diisi !== kunci && (!hasilUjian || tandai.has(idSel)) && <s>{tampil(diisi)}</s>}{tampil(kunci)}</span>
  );
  const kotakAngka = (nilai: string | undefined, label: string, simpan: (nilai: string) => void) => (
    <input className="kotak-bulat" inputMode="numeric" pattern="[0-9]*" autoComplete="off" aria-label={label} disabled={terkunciIsian}
      value={nilai ?? ''} onChange={event => isiAngka(event.target.value, simpan)} />
  );

  function isiSel(baris: BarisSoal, kolom: KolomSoal, gabung: boolean) {
    const kunci = kunciSel(baris, kolom);
    // Kepala kolom = asal masalah seluruhnya; sel baris = saham orang itu (LAT-018).
    const label = kolom.idJudul === 'asalMasalah' ? t('hitung.tabel.saham_orang', { nama: namaBaris(baris) })
      : kolom.idJudul === 'asalMasalahAkhir' ? t('hitung.tabel.saham_akhir_orang', { nama: namaBaris(baris) })
      : `${judul(kolom)} ${namaBaris(baris)}`;
    if (kunci === undefined) return '–';
    if (jangkar?.idBaris === baris.id && jangkar.idKolom === kolom.id) return <span className="terisi">{angka(kunci)}</span>;
    if (kolom.terkunci) return <span className="terisi">{angka(kunci)}</span>;
    if (kolom.jenis === 'bulat' && !kolomTerbuka(kolom.id) && memilihTerhalang(baris, kolom)) return <span className="nol">{angka('0')}</span>;
    const diisi = isian.sel[baris.id]?.[kolom.id];
    const bersama = gabung && <span className="bersama">{t('hitung.tabel.bersama')}</span>;
    if (kolomTerbuka(kolom.id)) return <>{kunciDicoret(diisi, kunci, kolom.jenis === 'pilih' ? nilai => labelUntuk(kolom, nilai) : angka, `${kolom.id}|${baris.id}`)}{bersama}</>;
    if (kolom.jenis === 'pilih') {
      return (
        <select aria-label={label} disabled={terkunciIsian} value={diisi ?? ''} onChange={event => isiPilihan(baris.id, kolom.id, event.target.value)}>
          <option value="">–</option>
          {(kolom.pilihan ?? PILIHAN_BAGIAN).map(pilihan => <option key={pilihan} value={pilihan}>{labelUntuk(kolom, pilihan)}</option>)}
        </select>
      );
    }
    return <>{kotakAngka(diisi, gabung ? `${judul(kolom)} ${t('hitung.tabel.bersama')}` : label, nilai => isiPilihan(baris.id, kolom.id, nilai))}{bersama}</>;
  }

  /** [R08-5] akdariyyah: 2/3 digabung lalu dibagi ulang 2 : 1 antara kakek dan saudari; angka dari kolom saham akhir. */
  function catatanAkdariyyah(kolom: KolomSoal, indeks: number, span: number) {
    const kolomAkhir = tabel.kolom.find(lain => lain.id === ID_KOLOM_AKHIR);
    const anggota = tabel.baris.slice(indeks, indeks + span);
    if (kolom.id !== ID_KOLOM_BAGIAN || !kolomTerbuka(kolom.id) || anggota[0]!.kelompok[ID_KOLOM_ASHL] !== KELOMPOK_AKDARIYYAH || kolomAkhir?.kepala === undefined) return null;
    const saham = anggota.map(baris => BigInt(baris.kunci[ID_KOLOM_AKHIR]!));
    const faktor = saham.reduce((a, b) => fpb(a, b));
    return <span className="bersama">{t('hitung.tabel.akdariyyah_dibagi_ulang', {
      rasio: saham.map(isi => String(isi / faktor)).join(' : '), total: String(kolomAkhir.kepala),
      rincian: anggota.map((baris, urut) => `${namaBaris(baris)} ${saham[urut]}`).join(', '),
    })}</span>;
  }

  function sel(kolom: KolomSoal, indeks: number, rentang: Map<number, number>, terlewat: Set<number>) {
    if (terlewat.has(indeks)) return null;
    const span = rentang.get(indeks) ?? 1;
    for (let lanjut = 1; lanjut < span; lanjut++) terlewat.add(indeks + lanjut);
    const baris = tabel.baris[indeks]!;
    const kunciGabung = `${kolom.id}|${indeks}|${span}`;
    const baru = span > 1 && !sudahBergabung.current.has(kunciGabung);
    const kelas = [tabel.baris.slice(indeks, indeks + span).some(anggota => tandai.has(`${kolom.id}|${anggota.id}`)) && 'keliru', baru && 'baru-gabung'].filter(Boolean).join(' ');
    return <td key={kolom.id} className={kelas || undefined} rowSpan={span > 1 ? span : undefined}>{isiSel(baris, kolom, span > 1)}{span > 1 && catatanAkdariyyah(kolom, indeks, span)}</td>;
  }

  const rentangPerKolom = new Map(tabel.kolom.map(kolom => [kolom.id, rentangGabung(kolom)]));
  const terlewatPerKolom = new Map(tabel.kolom.map(kolom => [kolom.id, new Set<number>()]));
  useEffect(() => {
    sudahBergabung.current = new Set(tabel.kolom.flatMap(kolom => [...rentangPerKolom.get(kolom.id)!].filter(([, span]) => span > 1).map(([awal, span]) => `${kolom.id}|${awal}|${span}`)));
  });

  const adaKolomDibuka = semuaKunci || dibuka.size > 0;
  const umpan = ujian ? null : semuaKunci || (selesai && adaKolomDibuka) ? { gaya: 'buka', teks: t('hitung.tabel.jawaban_dibuka') } : hasilUmpan(hasil, tabel, namaDari, kolomSalahLain);
  const judulKolomBantuan = (idKolom: string) => (idKolom === ID_KOLOM_PENGALI ? t('hitung.tabel.pengali') : judul(tabel.kolom.find(kolom => kolom.id === idKolom)!));
  // Tautan muncul di kolom pertama yang belum benar setelah 2 usaha; sesudah ada kolom dibuka, kolom berikutnya langsung dibantu.
  const tampilBantuan = !!bantuan && !selesai && !semuaKunci && !terkunci && sasaran !== null && (usaha >= USAHA_SEBELUM_PETUNJUK || dibuka.size > 0);
  const penanda = bantuan && !tanpaCara ? penandaXp(bantuan.xp.bobot, { xpMasihAda: bantuan.xp.masihAda, xpHangus: bantuan.xp.hangus || dibuka.size > 0, petunjuk: Object.keys(tingkatPetunjuk).length > 0, salah }) : null;
  const isiPetunjuk = (idKolom: string) => {
    const hasilKolom = nilaiSemuaKolom(tabel, isianEfektif(), jangkar).find(kandidat => kandidat.idKolom === idKolom);
    const petunjuk = petunjukKolom({ tabel, hasil: hasilKolom ?? { idKolom, idJudul: idKolom, status: 'belumLengkap', sel: [] }, isian, konteks: bantuan!.konteks, indeksKontras: INDEKS_KONTRAS });
    return (nomor: 1 | 2) => kalimatPetunjuk(nomor, petunjuk, {
      judulKolom: judulKolomBantuan, namaKemungkinan, namaMayit: namaDari, labelPeran: labelKursi, labelBagian: labelPilihan,
    });
  };
  const bukaPetunjuk = (idKolom: string) => {
    const baru = ((tingkatPetunjuk[idKolom] ?? 0) + 1) as 1 | 2;
    setTingkatPetunjuk(lama => ({ ...lama, [idKolom]: baru }));
    bantuan!.saatPetunjuk(idKolom, baru);
  };

  return (
    <div className="bento-s12 tata-tabel-latihan">
      <section className="ubin-h tabel-latihan" aria-labelledby="judul-tabel-latihan">
        <h2 id="judul-tabel-latihan">{t('hitung.tabel.judul')}{penanda && (
          <span className={`penanda-xp ${penanda.jenis === 'bonus' ? '' : penanda.jenis === 'bonusLepas' ? 'lepas' : 'hangus'}`}>
            {bantuan?.xp.tamu ? t('hitung.bantuan.xp_masuk') : penanda.jenis === 'bonus' ? t('hitung.bantuan.xp', { dasar: penanda.dasar, bonus: penanda.bonus })
              : penanda.jenis === 'bonusLepas' ? t('hitung.bantuan.xp_bonus_lepas', { dasar: penanda.dasar }) : t('hitung.bantuan.xp_hangus')}
          </span>
        )}</h2>
        <div className="wadah-tabel-latihan">
          <table className="tabel-kitab">
            <thead>
              <tr>
                <th className="nama" scope="col">{t('hitung.banding_madzhab_orang')}</th>
                {tabel.kolom.map(kolom => (
                  <th key={kolom.id} scope="col" className={tandai.has(`${kolom.id}|kepala`) ? 'keliru' : undefined}>
                    <span className="judul-kolom">{judul(kolom)}</span>
                    {kolom.kepala !== undefined && (kolom.terkunci ? <span className="terisi">{angka(String(kolom.kepala))}</span>
                      : kolomTerbuka(kolom.id) ? kunciDicoret(isian.kepala[kolom.id], String(kolom.kepala), angka, `${kolom.id}|kepala`)
                      : kotakAngka(isian.kepala[kolom.id], judul(kolom), nilai => { setIsian(lama => ({ ...lama, kepala: { ...lama.kepala, [kolom.id]: nilai } })); }))}
                  </th>
                ))}
              </tr>
              {tabel.pengali && (
                <tr className="baris-pengali">
                  <th className="nama" scope="row"><i>{t('hitung.tabel.pengali')}</i></th>
                  {tabel.kolom.map(kolom => {
                    const kunci = tabel.pengali!.kunci[kolom.id];
                    const diisi = isian.pengali?.[kolom.id];
                    return (
                      <td key={kolom.id} className={tandai.has(`pengali|${kolom.id}`) ? 'keliru' : undefined}>
                        {kunci === undefined ? null : kolomTerbuka(ID_KOLOM_PENGALI) ? kunciDicoret(diisi, String(kunci), angka, `${ID_KOLOM_PENGALI}|${kolom.id}`)
                          : kotakAngka(diisi, `${t('hitung.tabel.pengali')} ${judul(kolom)}`, nilai => { setIsian(lama => ({ ...lama, pengali: { ...lama.pengali, [kolom.id]: nilai } })); setHasil(null); })}
                      </td>
                    );
                  })}
                </tr>
              )}
            </thead>
            <tbody>
              {tabel.baris.map((baris, indeks) => (
                <tr key={baris.id} className={baris.id === ID_BARIS_MAUQUF ? 'baris-ditahan' : undefined}>
                  <th className="nama" scope="row">{namaBaris(baris)}</th>
                  {tabel.kolom.map(kolom => <Fragment key={kolom.id}>{sel(kolom, indeks, rentangPerKolom.get(kolom.id)!, terlewatPerKolom.get(kolom.id)!)}</Fragment>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {tolakBulat && <p className="petunjuk-bulat" role="status">{tolakBulat === 'terlaluPanjang' ? t('hitung.tabel.paling_banyak_angka', { jumlah: MAKS_DIGIT_ISIAN }) : t('hitung.tabel.hanya_bilangan_bulat')}</p>}
        {!selesai && !semuaKunci && (
          <div className="aksi-tabel">
            {!ujian && <button type="button" className="aw-btn aw-btn-primary" onClick={periksa}>{t('hitung.langkah_periksa')}</button>}
            <button type="button" className="tautan-aksi" onClick={kosongkan}>{t('hitung.kosongkan')}</button>
            {bantuan && dibuka.size > 0 && <button type="button" className="tautan-aksi tautan-bahaya" onClick={() => mintaBuka('semua')}>{t('hitung.bantuan.buka_semua')}</button>}
          </div>
        )}
        {umpan && <div className={`umpan-tabel ${umpan.gaya}`} role="status"><Tebal teks={umpan.teks} /></div>}
        {tampilBantuan && sasaran && (
          <BantuanKolom judulKolom={judulKolomBantuan(sasaran)} tingkat={tingkatPetunjuk[sasaran] ?? 0} isi={isiPetunjuk(sasaran)}
            saatPetunjuk={() => bukaPetunjuk(sasaran)} saatTunjukkan={() => mintaBuka(sasaran)} />
        )}
        {selesai && !adaKolomDibuka && <Confetti />}
        {dialogBuka && (
          <DialogKonfirmasi bahaya kataKunci={KATA_HANGUS} judul={t('hitung.bantuan.hangus_judul', { judul: dialogBuka === 'semua' ? t('hitung.bantuan.buka_semua') : judulKolomBantuan(dialogBuka) })}
            labelBatal={t('hitung.bantuan.hangus_batal')} labelLanjut={t('hitung.bantuan.hangus_lanjut')} saatBatal={() => setDialogBuka(null)} saatLanjut={lanjutBuka}>
            <p>{t('hitung.bantuan.hangus_isi')}</p>
          </DialogKonfirmasi>
        )}
      </section>
      {!tanpaCara && <section className="ubin-h cara-mengisi" aria-labelledby="judul-cara-mengisi">
        <h2 id="judul-cara-mengisi">{t('hitung.tabel.cara_mengisi')}</h2>
        <ol>
          {[...(tabel.kolom[0]?.kemungkinan?.startsWith('hamlHnb.')
            ? [t('hitung.tabel.cara.haml_hnb_1'), t('hitung.tabel.cara.haml_hnb_2'), t('hitung.tabel.cara.haml_hnb_3'), t('hitung.tabel.cara.haml_hnb_4')]
            : tabel.kolom[0]?.kemungkinan?.startsWith('haml.')
            ? [t('hitung.tabel.cara.haml_1'), t('hitung.tabel.cara.haml_2'), t('hitung.tabel.cara.haml_3'), t('hitung.tabel.cara.haml_4')]
            : tabel.kolom[0]?.idJudul === 'bagianKemungkinan'
            ? [tabel.kolom[0]!.kemungkinan === 'lk' ? t('hitung.tabel.cara.khuntsa_1') : t('hitung.tabel.cara.mafqud_1'), t('hitung.tabel.cara.mafqud_2'), t('hitung.tabel.cara.mafqud_3'), t('hitung.tabel.cara.mafqud_4')]
            : tabel.pengali
            ? [t('hitung.tabel.cara.munasakhat_1'), t('hitung.tabel.cara.munasakhat_2'), t('hitung.tabel.cara.munasakhat_3'), t('hitung.tabel.cara.munasakhat_4')]
            : tabel.kolom[0]?.idJudul === 'didudukkanSebagai'
            ? [t('hitung.tabel.cara.dzawil_arham_1'), t('hitung.tabel.cara.dzawil_arham_2'), t('hitung.tabel.cara.dzawil_arham_3')]
            : [t('hitung.tabel.cara.biasa_1'), t('hitung.tabel.cara.biasa_2'), t('hitung.tabel.cara.biasa_3'), t('hitung.tabel.cara.biasa_4')]),
            t('hitung.tabel.cara.umum_boleh_bukan_terkecil')].map(teks => (
            <li key={teks}><Tebal teks={teks} /></li>
          ))}
        </ol>
      </section>}
    </div>
  );
}

/** Kolom pilihan (Bagian) yang menentukan kolom angka sesudahnya. */
const acuanPilihan = (tabel: TabelSoal, kolom: KolomSoal): KolomSoal | undefined =>
  tabel.kolom.slice(0, tabel.kolom.indexOf(kolom)).filter(lain => lain.jenis === 'pilih').pop();

/** Sel angka yang di layar tampil 0 karena pelajar memilih Terhalang: tidak terisi, tapi bukan kotak kosong. */
export function selTertutupTerhalang(tabel: TabelSoal, isian: IsianTabel, idBaris: string, idKolom: string): boolean {
  const kolom = tabel.kolom.find(kandidat => kandidat.id === idKolom);
  if (!kolom || kolom.jenis !== 'bulat' || kolom.id === tabel.pengali?.kolomJamiah) return false;
  const acuan = acuanPilihan(tabel, kolom);
  return !!acuan && isian.sel[idBaris]?.[acuan.id] === BAGIAN_TERHALANG;
}

/** Kotak yang harus diisi pelajar: kepala kolom, baris pengali, dan sel yang bukan petunjuk (jangkar/terkunci). */
function hitungKotak(tabel: TabelSoal, jangkar: Jangkar | null): number {
  const kepala = tabel.kolom.filter(kolom => kolom.kepala !== undefined && !kolom.terkunci).length;
  const pengali = tabel.pengali ? Object.keys(tabel.pengali.kunci).length : 0;
  const sel = tabel.baris.reduce((jumlah, baris) => jumlah + tabel.kolom.filter(kolom => baris.kunci[kolom.id] !== undefined && !kolom.terkunci
    && !(jangkar?.idBaris === baris.id && jangkar.idKolom === kolom.id)).length, 0);
  return kepala + pengali + sel;
}

function hasilUmpan(hasil: HasilNilai | null, tabel: TabelSoal, namaDari: (id: string) => string, kolomSalahLain = 0): { gaya: string; teks: string } | null {
  if (!hasil) return null;
  const judul = (idKolom: string) => judulKolomDari(tabel.kolom.find(kolom => kolom.id === idKolom)!, namaDari);
  // Baris Pengali bukan kolom di `tabel.kolom`; kalimatnya sendiri (B6 langkah 6).
  if (hasil.jenis !== 'benar' && hasil.idKolom === 'pengali') return hasil.jenis === 'belumLengkap'
    ? { gaya: 'kurang', teks: t('hitung.tabel.pengali_belum_lengkap') } : { gaya: 'salah', teks: t('hitung.tabel.pengali_belum_tepat') };
  if (hasil.jenis === 'belumLengkap') return { gaya: 'kurang', teks: t('hitung.tabel.kolom_belum_lengkap', { judul: judul(hasil.idKolom) }) };
  if (hasil.jenis === 'salah') return { gaya: 'salah', teks: [t('hitung.bantuan.umpan_kolom_salah', { judul: judul(hasil.idKolom) }),
    kolomSalahLain > 0 ? t('hitung.bantuan.umpan_kolom_salah_lain', { jumlah: angka(String(kolomSalahLain)) }) : ''].filter(Boolean).join(' ') };
  if (hasil.bentukTerkecil.length === 0) return { gaya: 'benar', teks: t('hitung.tabel.benar_semua') };
  const daftar = hasil.bentukTerkecil.map(bentuk => t('hitung.tabel.butir_terkecil', { judul: judul(bentuk.idKolom), diisi: angka(String(bentuk.diisi)), terkecil: angka(String(bentuk.terkecil)) })).join(', ');
  return { gaya: 'benar', teks: t('hitung.tabel.benar_semua_terkecil', { daftar }) };
}

export { Tebal };
