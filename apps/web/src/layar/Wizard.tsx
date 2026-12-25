// Wizard 4 langkah (Almarhum, Harta, Keluarga, Periksa), satu pertanyaan per layar. Menerima keadaan + kirim(aksi);
// menyerahkan Kasus yang sudah lengkap ke layar hasil lewat KE_LAYAR 'hasil' (atau pilihan menunggu bila ada janin).

import { useEffect, useState } from 'react';
import type { IdOrang } from '@waris/engine';
import { LANGKAH_WIZARD } from '../konten/wizard';
import type { Kasus } from '../kasus';
import { mayitTanpaAhliWaris } from '../latihan';
import { gantiJenisKelaminPewaris, ubahNamaPewaris } from '../pewaris';
import { aturTahunWafat } from '../silsilah';
import { tempatOrang } from '../isian/pertanyaan';
import { statusPeriksa } from '../statusPeriksa';
import { geraknyaDikurangi } from '../tampilan';
import { t } from '../terjemah';
import { TOTAL_LANGKAH, type Aksi, type KeadaanAplikasi } from '../keadaan';
import { Pilihan } from '../ui/komponen';
import { KonfirmasiKasusBaru } from './KonfirmasiKasusBaru';
import { LangkahKeluarga } from './keluarga/LangkahKeluarga';
import { LatihanAhliWaris } from './latihan/LatihanAhliWaris';
import { RingkasanLatihan } from './latihan/RingkasanLatihan';
import { BelumPasti } from './periksa/BelumPasti';
import { KisahHarta } from './periksa/KisahHarta';
import { UbahDipandu } from './periksa/UbahDipandu';
import { gulirKe } from './keluarga/gulir';
import { tahanIsianBermasalah } from '../ui/tahanIsian';
import { LangkahKondisi } from './LangkahKondisi';
import { LangkahHarta } from './wizard/LangkahHarta';
import { KewajibanOpsional } from './wizard/KewajibanOpsional';
import { BarBawah } from './wizard/BarBawah';
import { KerangkaLangkah } from './wizard/KerangkaLangkah';
import { NamaKasus } from './wizard/NamaKasus';
import { LangkahPewaris } from './wizard/LangkahPewaris';
import { PanggungPohon } from './wizard/PanggungPohon';
import { Stepper } from './wizard/Stepper';
import { alasanBelumLengkap, langkahTerjauh, LANGKAH_HASIL } from './wizard/validasi';


export function Wizard({ keadaan, kirim }: { keadaan: KeadaanAplikasi; kirim: (aksi: Aksi) => void }) {
  const { kasus, langkah } = keadaan;
  // Kasus nyata memakai kanvas per bagian; latihan memakai kartu per mayit (rencana 3).
  const nyata = kasus?.jenisKasus === 'nyata';
  const [sedangReset, setSedangReset] = useState(false);
  // Jumlah ketukan yang tertahan, supaya ketukan berikutnya memindahkan fokus lagi.
  const [tertahan, setTertahan] = useState(0);
  // Ketukan "Lanjut: Periksa" yang tertahan, dan tempat kemajuan isian di bar bawah.
  const [tertahanIsian, setTertahanIsian] = useState(0);
  const [tempatKemajuan, setTempatKemajuan] = useState<HTMLElement | null>(null);
  // `kali` bertambah tiap ketukan supaya ketukan berulang pada simpul yang sama tetap memicu gulir.
  const [fokusOrang, setFokusOrang] = useState<{ id: IdOrang; kali: number }>();
  const [sedangDiisi, setSedangDiisi] = useState<IdOrang>();
  const [babakDisunting, setBabakDisunting] = useState<IdOrang | null>(null);
  const [peristiwaTerbuka, setPeristiwaTerbuka] = useState(false);
  const ubah = (fungsiUbah: (kasus: Kasus) => Kasus) => kirim({ jenis: 'UBAH_KASUS', ubah: fungsiUbah });
  const alasan = alasanBelumLengkap(kasus, langkah);
  const isiKeluarga = nyata && langkah === 3;
  const saatLanjut = () => {
    if (tahanIsianBermasalah()) return;
    // Janin belum lahir: pilihan menunggu dulu ([R13-17]), kecuali sudah dipilih.
    if (langkah === TOTAL_LANGKAH) return kirim({ jenis: 'KE_LAYAR', layar: kasus && adaJaninBelumLahir(kasus) && !kasus.pilihanJanin ? 'cerita' : 'hasil' });
    kirim({ jenis: 'KE_LANGKAH', langkah: langkah + 1 });
  };
  const saatKembali = () => {
    kirim(langkah === 1 ? { jenis: 'KE_LAYAR', layar: 'awal' } : { jenis: 'KE_LANGKAH', langkah: langkah - 1 });
  };
  // Tombol lanjut tidak pernah nonaktif: bila isian kurang, klik hanya menahan dan mengumumkan alasannya; tanda hilang saat isian diubah.
  const berikut = LANGKAH_WIZARD[langkah];
  const saatKlikTertahan = () => {
    setTertahan(kali => kali + 1);
    if (isiKeluarga) setTertahanIsian(kali => kali + 1);
    // Latihan: gulir ke kartu mayit yang belum punya ahli waris hidup.
    const kartuKurang = kasus && !nyata && langkah === 3 ? mayitTanpaAhliWaris(kasus) : null;
    if (kartuKurang) document.getElementById(`mayit-${kartuKurang}`)?.scrollIntoView({ block: 'center', behavior: geraknyaDikurangi() ? 'auto' : 'smooth' });
  };
  // Periksa nyata: aksi utama dan status menurut kelengkapan Keluarga dan hal yang belum pasti (rencana 4, P1).
  const periksa = nyata && langkah === TOTAL_LANGKAH && kasus ? statusPeriksa(kasus) : null;
  const dariPeriksa = nyata && (langkah === 2 || langkah === 3) && !!keadaan.dariPeriksa;
  const lihatDiKeluarga = (idTanya?: string, fokus?: IdOrang) => kirim({ jenis: 'KE_LANGKAH', langkah: 3, dariPeriksa: true,
    ...(idTanya ? { fokusTanya: idTanya } : {}), ...(fokus ? { fokus } : {}) });
  const saatKlikPeriksa = () => {
    const aksi = periksa?.aksi;
    if (aksi?.jenis === 'keluarga') return lihatDiKeluarga(aksi.idTanya);
    if (aksi?.jenis === 'pastikan') return gulirKe(document.getElementById(`belum-keadaan-${aksi.orang}`));
    saatLanjut();
  };
  const aksiPeriksa = !periksa ? null : {
    keluarga: { label: t('hitung.periksa.lihat_di_keluarga'), sebagai: 'tautan' as const },
    pastikan: { label: t('hasil.titipan.pastikan'), sebagai: 'tombol' as const },
    kemungkinan: { label: t('hitung.periksa.hitung_kemungkinan'), sebagai: 'tombol' as const },
    hitung: { label: t('hitung.periksa.hitung'), sebagai: 'tombol' as const },
  }[periksa.aksi.jenis];
  const aksiLanjut = dariPeriksa ? { label: t('hitung.periksa.kembali_ke_periksa'), sebagai: 'tombol' as const, saatKlik: () => { if (!tahanIsianBermasalah()) kirim({ jenis: 'KE_LANGKAH', langkah: TOTAL_LANGKAH }); } }
    : aksiPeriksa ? { ...aksiPeriksa, saatKlik: saatKlikPeriksa } : {
    label: berikut ? t('hitung.lanjut_nama', { nama: berikut.nama }) : t('hitung.lihat_hasil'),
    sebagai: 'tombol' as const,
    saatKlik: () => (alasan ? saatKlikTertahan() : saatLanjut()),
  };
  const statusBar = dariPeriksa ? t('hitung.periksa.sedang_dari_periksa') : periksa ? periksa.status
    : isiKeluarga ? <span className="tempat-kemajuan" ref={setTempatKemajuan} /> : tertahan ? alasan : null;
  useEffect(() => setTertahan(0), [kasus, langkah]);
  // Langkah Keluarga mengurus fokusnya sendiri (pindah pertanyaan dulu, baru fokus).
  useEffect(() => {
    if (!tertahan || isiKeluarga) return;
    // Kotak tahun boleh kosong, jadi galatnya bukan yang menahan Lanjut.
    const salah = document.querySelector<HTMLElement>('[aria-invalid="true"]:not(.isian-tahun input)');
    salah?.focus();
    gulirKe(salah);
  }, [tertahan]);
  // Penanda halaman: latar krem dan navbar menyatu dengan hero gelap (CSS body.layar-beranda), sama dengan Awal Lab.
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  const stepper = (
    <Stepper langkahAktif={langkah} terjauh={langkahTerjauh(kasus)}
      saatPilih={tujuan => kirim(tujuan === LANGKAH_HASIL ? { jenis: 'KE_LAYAR', layar: 'hasil' } : { jenis: 'KE_LANGKAH', langkah: tujuan })} />
  );
  return (
    <main className="halaman-beranda halaman-wizard">
      <KerangkaLangkah langkah={langkah} stepper={stepper} subjudul={kasus ? (nyata ? t('hitung.jalan_kasus_keluarga') : t('hitung.jalan_belajar')) : undefined} saatReset={() => setSedangReset(true)} ringkasan={<PanggungPohon kasus={kasus} maksPerBaris={3} sedangDiisi={sedangDiisi}
        {...(langkah === 3 ? (nyata ? { saatPilihOrang: (id: IdOrang) => setFokusOrang(sebelumnya => ({ id, kali: (sebelumnya?.kali ?? 0) + 1 })) } : { ubah }) : {})} />}>
        {langkah === 1 && <LangkahPewaris kasus={kasus} saatPilih={jenisKelamin => kirim({ jenis: 'PILIH_PEWARIS', jenisKelamin })}
          saatGantiDanKosongkan={jenisKelamin => ubah(k => gantiJenisKelaminPewaris(k, jenisKelamin))}
          saatUbahNama={nama => ubah(k => ubahNamaPewaris(k, nama))}
          saatUbahTahun={tahun => ubah(k => aturTahunWafat(k, k.graf.idPewaris, tahun))}
          saatPilihPintu={pintu => ubah(k => ({ ...k, pintu }))} tandaiKurang={tertahan > 0} />}
        {kasus && langkah === 2 && <><LangkahHarta kasus={kasus} ubah={ubah} tandaiKurang={tertahan > 0} fokus={keadaan.fokus} /><KewajibanOpsional kasus={kasus} ubah={ubah} /></>}
        {kasus && isiKeluarga && <LangkahKeluarga kasus={kasus} ubah={ubah} tertahan={tertahanIsian} tempatKemajuan={tempatKemajuan} saatKartu={setSedangDiisi}
          fokusOrang={fokusOrang ?? (keadaan.fokus ? { id: keadaan.fokus, kali: 0 } : undefined)} fokusTanya={keadaan.fokusTanya} />}
        {kasus && langkah === 3 && !nyata && <LatihanAhliWaris kasus={kasus} ubah={ubah} {...(keadaan.fokus ? { fokus: keadaan.fokus } : {})} />}
        {kasus && langkah === 4 && <>
          {nyata && <BelumPasti kasus={kasus} ubah={ubah} saatLihatDiKeluarga={id => lihatDiKeluarga(tempatOrang(kasus, id)?.idTanya, id)} />}
          {nyata && <UbahDipandu kasus={kasus} ubah={ubah} kirim={kirim} saatBukaBabak={setBabakDisunting} saatBukaPeristiwa={() => setPeristiwaTerbuka(true)} />}
          {nyata ? <KisahHarta kasus={kasus} ubah={ubah} kirim={kirim} babakDisunting={babakDisunting} saatSunting={setBabakDisunting}
            peristiwaTerbuka={peristiwaTerbuka} saatPeristiwa={setPeristiwaTerbuka} /> : <RingkasanLatihan kasus={kasus} kirim={kirim} />}
          {!nyata && <>
            <h2 id="tanya-kondisi" className="judul-bagian-kecil">{t('hitung.kondisi_tanya_baru')}</h2>
            <LangkahKondisi kasus={kasus} ubah={ubah} labelId="tanya-kondisi" />
          </>}
          <NamaKasus kasus={kasus} ubah={ubah} />
        </>}
      </KerangkaLangkah>
      {sedangReset && kasus && (
        <KonfirmasiKasusBaru kasus={kasus} saatBatal={() => setSedangReset(false)}
          saatLanjut={() => { setSedangReset(false); kirim({ jenis: 'ULANGI' }); }} />
      )}
      <BarBawah saatKembali={saatKembali} status={statusBar} aksi={aksiLanjut} />
    </main>
  );
}

const adaJaninBelumLahir = (kasus: Kasus): boolean => Object.values(kasus.graf.orang).some(orang => orang.statusHidup === 'dalamKandungan');
