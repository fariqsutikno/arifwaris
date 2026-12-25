// Ubin pendamping daftar di layar Hasil (acuan-hasil-final.html): Jenis masalah, Tentang kasus ini (KASUS + HITUNGAN),
// Langkah selanjutnya. Semua angka dari ringkasan (engine); ubin tanpa isi tidak dirender pemanggil.

import { useState, type ReactNode } from 'react';
import { adalahDzawilArham } from './ringkasan';
import { formatRupiah } from '../format';
import { Ikon, type NamaIkon } from '../ui/Ikon';
import { LANGKAH_SELANJUTNYA } from '../konten/ahwal';
import { PILIHAN_PEMBULATAN } from '../konten/harta';
import { Istilah } from '../ui/Tooltip';
import { ModalPembulatan } from './KartuPembagian';
import type { KeadaanGharqa } from '@waris/engine';
import type { JenisBelumPasti, RingkasanHasil, TentangKasus } from './ringkasan';
import { angka, bahasaArab, panah, t } from '../terjemah';

// Bagian tertentu = fardh (1/2, 1/4, 1/8, 2/3, 1/3, 1/6): besarnya sudah ditentukan nash.
const JENIS_KASUS: Record<NonNullable<TentangKasus['kelas']>, { nama: string; istilah: string; arti: string }> = {
  adilah: { nama: t('hitung.normal_adilah'), istilah: 'adilah', arti: t('hitung.jumlah_bagian_tertentu_fardh_tidak_melebihi') },
  ailah: { nama: t('hitung.aul'), istilah: 'aul', arti: t('hitung.jumlah_bagian_tertentu_melebihi_harta_jadi') },
  raddA: { nama: t('hitung.radd'), istilah: 'radd', arti: t('hitung.ada_sisa_tanpa_ashabah_sisa_dikembalikan') },
  raddB: { nama: t('hitung.radd_dengan_suami_istri'), istilah: 'radd', arti: t('hitung.ada_sisa_tanpa_ashabah_sisa_dikembalikan_2') },
};
const ARTI_NISBAH: Record<string, string> = {
  tamatsul: t('hitung.sama_besar'), tadakhul: t('hitung.yang_besar_habis_dibagi_yang_kecil'),
  tawafuq: t('hitung.punya_faktor_persekutuan'), tabayun: t('hitung.tidak_punya_faktor_persekutuan'), habis: t('hitung.sudah_habis_dibagi'),
};
const Nisbah = ({ hubungan }: { hubungan: string }) =>
  hubungan === 'habis' ? <>{ARTI_NISBAH.habis}</> : <>{ARTI_NISBAH[hubungan] ?? hubungan} (<Istilah id={hubungan}>{hubungan}</Istilah>)</>;

/** Baris info: label abu · nilai tebal · keterangan kecil. */
/** `ubah`: ikon pensil di ujung baris (mockup Hasil); tanpa teks supaya baris tetap tenang, nama aksinya jadi label aksesibilitas. */
function BarisInfo({ label, nilai, keterangan, ubah }: { label: ReactNode; nilai: ReactNode; keterangan?: ReactNode; ubah?: { nama: string; saat: () => void } | undefined }) {
  return (
    <div className="baris-info"><span className="lbl">{label}</span><b>{nilai}</b>{keterangan && <small>{keterangan}</small>}
      {ubah && <button type="button" className="pensil-baris" aria-label={ubah.nama} onClick={ubah.saat}><Ikon nama="pensil" ukuran={18} /></button>}
    </div>
  );
}

export function UbinJenisMasalah({ ringkasan, daftarMayit }: { ringkasan: RingkasanHasil; daftarMayit: string[] }) {
  const jenis = ringkasan.tentang.kelas ? JENIS_KASUS[ringkasan.tentang.kelas] : undefined;
  return (
    <section className="ubin-h" aria-labelledby="judul-jenis-masalah">
      <h2 id="judul-jenis-masalah">{t('hasil.judul_kasus_apa')}</h2>
      <div className="daftar-info">
        {ringkasan.taqdir ? <BarisBelumPasti ringkasan={ringkasan} />
          : ringkasan.gharqa ? <BarisGharqa ringkasan={ringkasan} daftarMayit={daftarMayit} />
          : <>
            <BarisInfo label={t('hitung.jenis_kasus')} nilai={jenisKasus(ringkasan)} />
            {jenis && <BarisInfo label={t('hasil.kondisi')} nilai={<Istilah id={jenis.istilah}>{jenis.nama}</Istilah>} keterangan={jenis.arti} />}
            <BarisInfo label={t('hasil.mayit')} nilai={daftarMayit.map((nama, urutan) => angka(`${urutan + 1}: ${nama}`)).join(' · ')} />
            <BarisInfo label={t('hasil.yang_dibagi')} nilai={t('hitung.harta_nama', { nama: daftarMayit[0] ?? '' })} />
          </>}
      </div>
    </section>
  );
}

const JENIS_BELUM_PASTI: Record<JenisBelumPasti, string> = { haml: 'haml', mafqud: 'mafqud', khuntsa: 'khuntsa' };

/** Taqdir / menunggu (13a–c): sumber yang belum pasti, jumlah kemungkinan, dan cara pemberiannya. */
function BarisBelumPasti({ ringkasan }: { ringkasan: RingkasanHasil }) {
  const { sumber, daftarDunia, adaBagianTurunan } = ringkasan.taqdir!;
  const jenisAda = [...new Set(sumber.map(s => s.jenis))];
  const menunggu = ringkasan.jenis === 'menunggu';
  return (
    <>
      <BarisInfo label={t('hitung.jenis_kasus')} nilai={jenisAda.map((jenis, indeks) => <span key={jenis}>{indeks > 0 && ' · '}<Istilah id={JENIS_BELUM_PASTI[jenis]}>{JENIS_BELUM_PASTI[jenis]}</Istilah></span>)} />
      <BarisInfo label={t('hasil.kondisi')} nilai={menunggu ? t('hasil.ditahan.kondisi_menunggu') : t('hasil.ditahan.jumlah_kemungkinan', { jumlah: angka(String(daftarDunia.length)) })} />
      <BarisInfo label={t('hasil.ditahan.yang_belum_pasti')} nilai={sumber.map(s => s.nama).join(' · ')} />
      <BarisInfo label={t('hasil.yang_dibagi')} nilai={menunggu ? t('hasil.ditahan.belum_dibagi')
        : <><Istilah id="aqall">{adaBagianTurunan ? t('hasil.ditahan.bagian_pasti') : t('hasil.ditahan.bagian_terkecil')}</Istilah>{t('hasil.ditahan.sisanya')}<Istilah id="mauquf">{t('hasil.ditahan.ditahan_kecil')}</Istilah></>} />
    </>
  );
}

const KONDISI_GHARQA: Record<KeadaanGharqa, () => string> = {
  serentak: () => t('hasil.gharqa.keadaan_serentak'),
  terlupakan: () => t('hasil.gharqa.keadaan_terlupakan'),
  berurutanTakDiketahui: () => t('hasil.gharqa.keadaan_berurutan'),
  tidakDiketahui: () => t('hasil.gharqa.keadaan_tidak_diketahui'),
};

function BarisGharqa({ ringkasan, daftarMayit }: { ringkasan: RingkasanHasil; daftarMayit: string[] }) {
  const { keadaan } = ringkasan.gharqa!;
  return (
    <>
      <BarisInfo label={t('hitung.jenis_kasus')} nilai={<><Istilah id="gharqa">gharqa</Istilah> {t('hasil.gharqa.meninggal_bersamaan')}</>} />
      <BarisInfo label={t('hasil.kondisi')} nilai={KONDISI_GHARQA[keadaan]()} />
      <BarisInfo label={t('hasil.mayit')} nilai={daftarMayit.join(' · ')} />
      {ringkasan.meninggalSebelumDibagi && <BarisInfo label={t('hasil.munasakhat.meninggal_sebelum_dibagi')} nilai={ringkasan.meninggalSebelumDibagi.join(' · ')} />}
      <BarisInfo label={t('hasil.yang_dibagi')} nilai={keadaan === 'terlupakan' ? t('hasil.gharqa.ditahan_dulu') : t('hasil.gharqa.harta_terpisah', { jumlah: angka(String(ringkasan.gharqa!.harta.length)) })} />
    </>
  );
}

/** Nama aksi pensil: "Ubah ahli waris" (nama baris ditulis huruf kecil di tengah kalimat). */
const namaUbah = (baris: string) => t('hasil.ubah_baris', { nama: baris.toLowerCase() });

export function UbinTentang({ namaMadzhab, ringkasan, satuanPembulatan, sembunyiNominal, saatUbahHarta, saatUbahMadzhab, saatUbahAhliWaris, saatUbahPembulatan, waktuHitung }: {
  /** Selain Syafi'i (bawaan, terverifikasi); sumbernya sekunder. */ namaMadzhab?: string | undefined; ringkasan: RingkasanHasil; satuanPembulatan: bigint; sembunyiNominal: boolean; saatUbahHarta?: (() => void) | undefined; saatUbahMadzhab?: (() => void) | undefined; saatUbahAhliWaris?: (() => void) | undefined;
  saatUbahPembulatan?: ((satuan: bigint) => void) | undefined;
  /** Waktu (ms) hasil dihitung; diberikan pemanggil supaya tes tidak bergantung jam. */ waktuHitung: number;
}) {
  const [bukaBulat, setBukaBulat] = useState(false);
  const { tirkah, tentang } = ringkasan;
  const uang = (nilai: bigint) => (sembunyiNominal ? t('hitung.rp') : formatRupiah(nilai));
  return (
    <section className="ubin-h" aria-labelledby="judul-tentang">
      <h2 id="judul-tentang">{t('hasil.judul_yang_dipakai')}</h2>
      <h3 className="kepala-info">{t('hasil.kasus')}</h3>
      <div className="daftar-info">
        <BarisInfo label={t('hasil.madzhab')} nilai={namaMadzhab ?? t('hasil.syafii')} keterangan={namaMadzhab ? t('hitung.madzhab_sumber_kitab', { nama: namaMadzhab }) : t('hasil.syafii_ket')}
          ubah={saatUbahMadzhab && { nama: namaUbah(t('hasil.madzhab')), saat: saatUbahMadzhab }} />
        <BarisInfo label={t('hitung.harta_yang_dibagi')} nilai={uang(tirkah.bersih)} ubah={saatUbahHarta && { nama: t('hitung.ubah_harta'), saat: saatUbahHarta }}
          keterangan={<>{t('hasil.rincian_harta', { kotor: uang(tirkah.kotor), jenazah: uang(tirkah.tajhizTerbayar), hutang: uang(tirkah.hutangTerbayar), wasiat: uang(tirkah.wasiatDipakai) })}
            {tirkah.wasiatButuhIjazah > 0n && <> · {t('hitung.wasiat_dipangkas_ke_batas_1_3', { lebih: uang(tirkah.wasiatButuhIjazah) })}</>}</>} />
        <BarisInfo label={t('hitung.ahli_waris')} nilai={ringkasan.terhalang.length > 0 ? t('hasil.ringkas_ahli_waris', { penerima: angka(String(ringkasan.penerima.length)), tidak: angka(String(ringkasan.terhalang.length)) }) : t('hasil.ringkas_ahli_waris_semua', { penerima: angka(String(ringkasan.penerima.length)) })}
          ubah={saatUbahAhliWaris && { nama: namaUbah(t('hitung.ahli_waris')), saat: saatUbahAhliWaris }} />
        <BarisInfo label={t('hasil.pembulatan')} nilai={t('hasil.ke_satuan', { satuan: PILIHAN_PEMBULATAN.find(pilihan => pilihan.satuan === satuanPembulatan)?.judul ?? formatRupiah(satuanPembulatan) })}
          keterangan={t('hasil.dibulatkan_ke_bawah')} ubah={saatUbahPembulatan && { nama: namaUbah(t('hasil.pembulatan')), saat: () => setBukaBulat(true) }} />
        <BarisInfo label={t('hasil.dihitung')} nilai={new Date(waktuHitung).toLocaleDateString(bahasaArab() ? 'ar-u-nu-arab' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} />
      </div>
      {bukaBulat && saatUbahPembulatan && <ModalPembulatan satuan={satuanPembulatan} saatPilih={satuan => { saatUbahPembulatan(satuan); setBukaBulat(false); }} saatTutup={() => setBukaBulat(false)} />}
      {Object.keys(tentang).length > 0 && <>
        <h3 className="kepala-info">{t('hasil.hitungan')}</h3>
        <div className="daftar-info"><BarisHitungan tentang={tentang} /></div>
      </>}
    </section>
  );
}

function BarisHitungan({ tentang }: { tentang: TentangKasus }) {
  if (tentang.kemungkinan) {
    const { jumlah, jamiah, diberikan, mauquf } = tentang.kemungkinan;
    return (
      <>
        <BarisInfo label={t('hasil.ditahan.masalah_tiap_kemungkinan')} nilai={t('hasil.ditahan.jumlah_kemungkinan', { jumlah: angka(String(jumlah)) })} />
        <BarisInfo label={<Istilah id="jamiah">{t('hitung.jami_ah')}</Istilah>} nilai={angka(String(jamiah))} keterangan={t('hasil.ditahan.jamiah_ket')} />
        <BarisInfo label={t('hasil.ditahan.diberi_sekarang')} nilai={angka(String(diberikan))} keterangan={t('hasil.ditahan.dari_jamiah', { jamiah: angka(String(jamiah)) })} />
        <BarisInfo label={t('hasil.ditahan.ditahan')} nilai={angka(String(mauquf))} keterangan={t('hasil.ditahan.dari_jamiah', { jamiah: angka(String(jamiah)) })} />
      </>
    );
  }
  if (tentang.perHarta) {
    return <>{tentang.perHarta.map(harta => <BarisInfo key={harta.nama} label={t('hasil.munasakhat.masalah_nama', { nama: harta.nama })} nilai={angka(String(harta.jamiah))} />)}</>;
  }
  return (
    <>
      {tentang.ashl && (
        <BarisInfo label={<Istilah id="ashlul-masalah">{t('hitung.asal_masalah')}</Istilah>} nilai={angka(String(tentang.ashl.nilai))}
          keterangan={tentang.ashl.penyebut.length > 1
            ? <>{t('hitung.dari_penyebut_daftar', { daftar: angka(tentang.ashl.penyebut.map(String).join(t('umum.dan'))) })} <Nisbah hubungan={tentang.ashl.hubungan ?? ''} /></>
            : t('hitung.penyebut_bagian_yang_ada')} />
      )}
      {tentang.tashih && (
        <BarisInfo label={<Istilah id="tashih">{t('hitung.tashih')}</Istilah>} nilai={angka(`${tentang.tashih.dari} ${panah()} ${tentang.tashih.jadi}`)}
          keterangan={<>{t('hitung.bagian_sekelompok_ahli_waris_belum_habis')}{tentang.tashih.hubungan ? <>, <Nisbah hubungan={tentang.tashih.hubungan} /></> : ''}{t('hitung.jadi_semua_dikali_kali', { kali: String(tentang.tashih.jadi / tentang.tashih.dari) })}</>} />
      )}
      <BarisInfo label={t('hasil.aul_radd')}
        nilai={tentang.tahapPenyesuaian ? (tentang.tahapPenyesuaian.length ? tentang.tahapPenyesuaian.map(({ tahap, aul }) => aul
            ? t('hasil.tahap_aul', { tahap: angka(String(tahap)), dari: angka(String(aul.dari)), menjadi: angka(String(aul.menjadi)) })
            : t('hasil.tahap_radd', { tahap: angka(String(tahap)) })).join(' · ') : t('hasil.tidak_ada'))
          : tentang.aul ? <><Istilah id="aul">{t('hitung.aul')}</Istilah> {angka(`${tentang.aul.dari} ${panah()} ${tentang.aul.menjadi}`)}</>
          : tentang.kelas === 'raddA' || tentang.kelas === 'raddB' ? <Istilah id="radd">{t('hitung.radd')}</Istilah> : t('hasil.tidak_ada')}
        keterangan={tentang.aul ? t('hitung.asal_masalah_dinaikkan_supaya_semua_bagian') : undefined} />
      {tentang.jamiah !== undefined && <BarisInfo label={<Istilah id="jamiah">{t('hitung.jami_ah')}</Istilah>} nilai={angka(String(tentang.jamiah))} keterangan={t('hitung.mas_alah_gabungan_untuk_semua_mayit')} />}
    </>
  );
}

export interface AksiUbin { ikon: NamaIkon; judul: string; keterangan: string; saatPilih: () => void }

/** Daftar aksi berupa baris ikon + judul + keterangan (bukan tombol berbingkai). */
export function DaftarAksi({ daftar }: { daftar: AksiUbin[] }) {
  return (
    <div className="daftar-aksi-ubin">
      {daftar.map(aksi => (
        <button key={aksi.judul} type="button" onClick={aksi.saatPilih}>
          <span className="ikon-bulat"><Ikon nama={aksi.ikon} /></span><span><b>{aksi.judul}</b><small>{aksi.keterangan}</small></span>
        </button>
      ))}
    </div>
  );
}

export function UbinSelanjutnya() {
  return (
    <section className="ubin-h mint" aria-labelledby="judul-selanjutnya">
      <h2 id="judul-selanjutnya">{t('hasil.langkah_selanjutnya')}</h2>
      <ol className="urutan-selanjutnya">
        {LANGKAH_SELANJUTNYA.map(langkah => <li key={langkah.judul}><b>{langkah.judul}</b><span>{langkah.isi}</span></li>)}
      </ol>
    </section>
  );
}

function jenisKasus(ringkasan: RingkasanHasil) {
  if (ringkasan.jenis === 'munasakhat') return <Istilah id="munasakhat">{t('hitung.munasakhat')}</Istilah>;
  const lewatDzawilArham = ringkasan.penerima.some(orang => adalahDzawilArham(ringkasan.statusOrang[orang.id]));
  return lewatDzawilArham ? <Istilah id="dzawil-arham">{t('hitung.dzawil_arham')}</Istilah> : t('hasil.biasa');
}
