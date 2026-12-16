// Papan peringkat, konsep K1 "Pekanmu" (docs/design/riset-ux-peringkat-2026-12-11.md bagian 8–9, mockup
// docs/design/mockup-peringkat-alternatif.html). Hero membandingkan pengguna dengan dirinya pekan lalu, memberi satu target
// ambang tanpa nama orang, dan satu aksi ke pelajaran berikutnya. Di bawahnya daftar publik (sampai 50 besar, baris sendiri
// menyusul) dan asal XP yang hanya terlihat oleh pemiliknya. Tampil di papan tetap pilihan pengguna (UU PDP).

import { useEffect, useState } from 'react';
import type { BarisPeringkat, PekanSaya, PeriodePeringkat, Profil, Sesi } from '@waris/data';
import { ModalProfil } from '../akun/ModalProfil';
import { pekanPapan, perubahanPeringkat, targetTerdekat } from '../akun/pekanPeringkat';
import { VERSI_KEBIJAKAN_PRIVASI } from '../akun/persetujuan';
import { useRingkasanSaya } from '../akun/ringkasan';
import type { RepoAkun } from '../akun/sinkron';
import { daftarPelajaran } from '../konten/sumber';
import { bacaPelajaranSelesai } from '../progres';
import { tautanBelajar, tautanLatihan } from '../rute';
import { bahasaArab, t } from '../terjemah';
import { Ikon } from '../ui/Ikon';

// Tanda kurung di sekitar Promise: tes diksi membaca ">Kata<" sebagai teks JSX.
type Pemuat<T> = () => (Promise<T>);
type Muatan<T> = { status: 'memuat' } | { status: 'gagal' } | { status: 'siap'; isi: T };

export function Peringkat({ sesi, repo }: { sesi: Sesi | null; repo: RepoAkun | null }) {
  const [periode, setPeriode] = useState<PeriodePeringkat>('minggu');
  const [profil, setProfil] = useState<Profil | null>(null);
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [versi, setVersi] = useState(0);
  const [sedangMenyimpan, setSedangMenyimpan] = useState(false);
  const [gagalMenyimpan, setGagalMenyimpan] = useState(false);
  const muatUlang = () => setVersi(lama => lama + 1);

  // Papan pekan ini selalu dimuat karena target di hero dihitung darinya, apa pun tab yang dibuka.
  const papanPekan = useMuat(repo ? () => repo.peringkat.papan('minggu') : null, [repo, sesi?.userId, versi]);
  const papanSemua = useMuat(repo && periode === 'semua' ? () => repo.peringkat.papan('semua') : null, [repo, sesi?.userId, versi, periode]);
  const pekan = useMuat(repo && sesi ? () => repo.peringkat.pekanSaya() : null, [repo, sesi?.userId, versi]);

  // Penanda halaman: latar krem dan nav menyatu dengan hero gelap (CSS body.layar-beranda), sama dengan Beranda dan Belajar.
  useEffect(() => { document.body.classList.add('layar-beranda'); return () => document.body.classList.remove('layar-beranda'); }, []);
  useEffect(() => {
    if (sesi && repo) repo.pengguna.bacaProfil().then(setProfil).catch(() => setProfil(null));
  }, [repo, sesi?.userId]);

  // Klik kedua saat penyimpanan berjalan diabaikan: dulu dua klik beruntun menyalakan lalu mencabut persetujuan (BRD-005).
  const aturIkut = async (ikut: boolean) => {
    if (!repo || sedangMenyimpan) return;
    setSedangMenyimpan(true);
    setGagalMenyimpan(false);
    try {
      await repo.pengguna.aturPersetujuan('papan_peringkat', ikut, VERSI_KEBIJAKAN_PRIVASI);
      setProfil(await repo.pengguna.bacaProfil());
      muatUlang();
    } catch { setGagalMenyimpan(true); } finally { setSedangMenyimpan(false); }
  };
  const tersimpan = (baru: Profil) => { setProfil(baru); setModalTerbuka(false); muatUlang(); };
  const papanTampil = periode === 'minggu' ? papanPekan : papanSemua;

  return (
    <main className="halaman-beranda halaman-peringkat">
      <header className="hero-beranda hero-peringkat">
        <div className="bilah-peringkat">
          <h1>{t('akun.papan_peringkat')}</h1>
          <p>{t('akun.rentang_pekan', { rentang: rentangPekanIni() })}</p>
        </div>
        {!repo ? <p className="lead">{t('umum.layanan_akun_tidak_tersedia')}</p>
          : !sesi ? <HeroTamu repo={repo} />
          : pekan.status === 'memuat' ? <p className="lead" role="status">{t('akun.memuat')}</p>
          : pekan.status === 'gagal' ? <p className="lead" role="alert">{t('akun.papan_gagal_dimuat')}</p>
          : <HeroPekan pekan={pekan.isi} papanPekan={papanPekan.status === 'siap' ? papanPekan.isi : []} />}
        {repo && sesi && (
          <p className="privasi-peringkat">
            {profil?.ikutPapanPeringkat ? t('akun.namamu_tampil_sebagai', { nama: profil.namaTampilan }) : `${t('akun.namamu_disembunyikan_dari_papan')} ${t('akun.ikut_papan_hanya_menampilkan_nama')}`}{' '}
            <button type="button" className="tautan-teks" aria-busy={sedangMenyimpan} onClick={() => void aturIkut(!profil?.ikutPapanPeringkat)}>
              {sedangMenyimpan ? t('akun.menyimpan') : profil?.ikutPapanPeringkat ? t('akun.sembunyikan_namaku_dari_papan') : t('akun.tampilkan_namaku_di_papan')}
            </button>{' '}
            <button type="button" className="tautan-teks" onClick={() => setModalTerbuka(true)}>{t('akun.ubah_profil')}</button>
            {gagalMenyimpan && <span role="alert" className="peringatan-isian"> {t('akun.pilihan_gagal_disimpan')}</span>}
          </p>
        )}
      </header>

      {repo && (
        <div className="tata-peringkat">
          <section className="panel-peringkat" aria-labelledby="judul-papan">
            <div className="kepala-panel">
              <h2 id="judul-papan">{papanTampil.status === 'siap' && papanTampil.isi.some(baris => baris.saya) ? t('akun.posisimu_di_papan') : t('akun.peringkat_teratas')}</h2>
              <div className="segmen-peringkat" role="tablist" aria-label={t('akun.periode')}>
                <button type="button" role="tab" aria-selected={periode === 'minggu'} onClick={() => setPeriode('minggu')}>{t('akun.pekan_ini')}</button>
                <button type="button" role="tab" aria-selected={periode === 'semua'} onClick={() => setPeriode('semua')}>{t('akun.sepanjang_waktu')}</button>
              </div>
            </div>
            {papanTampil.status === 'memuat' ? <div className="kerangka-peringkat" role="status" aria-label={t('akun.memuat')}><i /><i /><i /></div>
              : papanTampil.status === 'gagal' ? <p className="peringatan-isian" role="alert">{t('akun.papan_gagal_dimuat')}</p>
              : papanTampil.isi.length === 0 ? <p className="keterangan">{periode === 'minggu' ? t('akun.belum_ada_xp_minggu_ini') : t('akun.belum_ada_peserta')} <a href={tautanLatihan()}>{t('akun.buka_latihan')}</a></p>
              : <DaftarPeringkat key={periode} daftar={papanTampil.isi} />}
          </section>
          <div className="kolom-peringkat">
            {pekan.status === 'siap' && pekan.isi.xp > 0 && <AsalXp pekan={pekan.isi} />}
            {/* Tamu sudah membaca kalimat ini di hero. */}
            {sesi && <details className="panel-peringkat">
              <summary>{t('akun.cara_mendapat_xp')}</summary>
              <p>{t('akun.xp_dari_pelajaran_soal_dan_kuis')}</p>
            </details>}
          </div>
        </div>
      )}

      {modalTerbuka && sesi && repo && (
        <ModalProfil sesi={sesi} repo={repo} saatTutup={() => setModalTerbuka(false)} saatTersimpan={tersimpan} />
      )}
    </main>
  );
}

function HeroTamu({ repo }: { repo: RepoAkun }) {
  const [galatMasuk, setGalatMasuk] = useState(false);
  return (
    <div className="ubin-target ajakan-masuk">
      <p className="label-ubin">{t('akun.xp_dari_pelajaran_soal_dan_kuis')}</p>
      <p>
        <button type="button" className="aw-btn aw-btn-primary" onClick={() => void repo.akun.masukGoogle(window.location.href).catch(() => setGalatMasuk(true))}>
          {t('akun.masuk_untuk_ikut_papan_peringkat')}
        </button>
        {galatMasuk && <span role="alert" className="peringatan-isian"> {t('umum.layanan_akun_tidak_tersedia')}</span>}
      </p>
    </div>
  );
}

function HeroPekan({ pekan, papanPekan }: { pekan: PekanSaya; papanPekan: readonly BarisPeringkat[] }) {
  const streak = useRingkasanSaya()?.streakSekarang ?? 0;
  const perubahan = perubahanPeringkat(pekan.peringkatPekanLalu, pekan.peringkat);
  // BRD-036: di separuh bawah papan, XP sendiri jadi angka besar dan peringkat teks kecil, supaya bukan 'peringkat 140 dari 140' yang pertama terbaca.
  const tampilkanXp = pekan.peringkat === null || pekan.peringkat * 2 > pekan.jumlahPeserta;
  const target = pekan.peringkat === null ? null : targetTerdekat(papanPekan, pekan.peringkat, pekan.xp);
  return (
    <div className="isi-hero-peringkat">
      <div className="sapa-peringkat">
        <p className="label-hero">{tampilkanXp ? t('akun.xp_mu_pekan_ini') : t('akun.peringkatmu_pekan_ini')}</p>
        <p className="angka-hero">
          {tampilkanXp ? pekan.xp : pekan.peringkat}
          <small>{tampilkanXp ? 'XP' : t('akun.dari_jumlah_peserta', { jumlah: pekan.jumlahPeserta })}</small>
        </p>
        <p className="kalimat-hero">
          {perubahan && (
            <span className="chip-perubahan">
              <Ikon nama={perubahan.arah} ukuran={16} />
              {perubahan.arah === 'tetap' ? t('akun.peringkat_sama_pekan_lalu')
                : perubahan.arah === 'naik' ? t('akun.naik_peringkat', { jumlah: perubahan.selisih })
                : t('akun.turun_peringkat', { jumlah: perubahan.selisih })}
            </span>
          )}
          {pekan.peringkat !== null && tampilkanXp && `${t('akun.peringkat_kecil', { peringkat: pekan.peringkat, jumlah: pekan.jumlahPeserta })} `}
          {tampilkanXp ? t('akun.pekan_lalu_xp', { lalu: pekan.xpPekanLalu }) : t('akun.xp_dan_pekan_lalu', { xp: pekan.xp, lalu: pekan.xpPekanLalu })}
        </p>
        <p className="baris-hari">
          <HariPekan hariBelajar={pekan.hariBelajar} />
          {pekan.hariBelajar.length > 0 && <span>{t('akun.hari_belajar_dan_streak', { hari: pekan.hariBelajar.length, streak })}</span>}
        </p>
      </div>
      <div className="ubin-target">
        {target ? (
          <>
            <p className="label-ubin">{t('akun.target_terdekat')}</p>
            <h2>{target.ke === 1 ? t('akun.xp_lagi_peringkat_satu', { xp: target.perlu }) : t('akun.xp_lagi_masuk_besar', { xp: target.perlu, ke: target.ke })}</h2>
            <div className="jalur-target" role="img" aria-label={`${target.persen}%`}><span style={{ width: `${target.persen}%` }} /></div>
            <p className="ujung-target"><span>{t('akun.jumlah_xp', { jumlah: pekan.xp })}</span><span>{t('akun.jumlah_xp', { jumlah: pekan.xp + target.perlu })}</span></p>
          </>
        ) : pekan.peringkat === 1 ? <h2>{t('akun.kamu_peringkat_satu')}</h2>
          : <p className="label-ubin">{t('akun.langkah_berikutnya')}</p>}
        <LanjutBelajar />
      </div>
    </div>
  );
}

/** Aksi satu-satunya di hero: pelajaran berikutnya, bukan soal yang paling banyak XP (penjaga belajar B2). */
function LanjutBelajar() {
  const selesai = bacaPelajaranSelesai();
  const berikutnya = daftarPelajaran().find(pelajaran => !selesai.has(pelajaran.slug));
  return (
    <div className="lanjut-target">
      <span>{berikutnya ? t('akun.pelajaran_berikutnya', { judul: berikutnya.judul }) : t('akun.semua_pelajaran_selesai_asah_latihan')}</span>
      <a className="aw-btn aw-btn-primary" href={berikutnya ? tautanBelajar(berikutnya.slug) : tautanLatihan()}>
        {berikutnya ? t('akun.lanjutkan_belajar') : t('akun.buka_latihan')}
      </a>
    </div>
  );
}

/** Tujuh kotak Senin–Minggu: terisi putih = belajar, kotak redup bertitik = terlewat, putus-putus = belum tiba. */
function HariPekan({ hariBelajar }: { hariBelajar: readonly number[] }) {
  const { senin, hariKe } = pekanPapan(new Date());
  const hurufHari = new Intl.DateTimeFormat(bahasaArab() ? 'ar' : 'id', { weekday: 'narrow', timeZone: 'UTC' });
  return (
    <span className="hari-pekan" role="img" aria-label={t('akun.hari_belajar_dari_hari_lewat', { jumlah: hariBelajar.length, lewat: hariKe })}>
      {HARI_SEPEKAN.map(hari => (
        <i key={hari} className={hari > hariKe ? 'nanti' : hariBelajar.includes(hari) ? 'belajar' : undefined}>
          {hurufHari.format(new Date(senin.getTime() + (hari - 1) * SEHARI_MS))}
        </i>
      ))}
    </span>
  );
}
const HARI_SEPEKAN = [1, 2, 3, 4, 5, 6, 7] as const;
const SEHARI_MS = 86_400_000;

/** Tiga teratas, lalu dua baris di atas dan di bawahmu. Daftar penuh berhenti di 50; baris sendiri menyusul (bagian 8). */
function DaftarPeringkat({ daftar }: { daftar: readonly BarisPeringkat[] }) {
  const [semua, setSemua] = useState(false);
  const posisiSaya = daftar.findIndex(baris => baris.saya);
  const ringkas = new Set([0, 1, 2, ...(posisiSaya < 0 ? [3, 4] : [-2, -1, 0, 1, 2].map(geser => posisiSaya + geser))]);
  const tampil = daftar.map((baris, urutan) => ({ baris, urutan })).filter(({ urutan }) => semua || ringkas.has(urutan));
  const bisaDiperluas = daftar.length > tampil.length || semua;
  return (
    <>
      <ol className="daftar-polos daftar-peringkat">
        {tampil.map(({ baris, urutan }, ke) => (
          <BarisDaftar key={`${baris.peringkat}-${baris.namaTampilan}-${baris.saya}`} baris={baris}
            adaCelah={ke > 0 && urutan > tampil[ke - 1]!.urutan + 1} />
        ))}
      </ol>
      {bisaDiperluas && (
        <button type="button" className="tautan-teks" onClick={() => setSemua(!semua)}>
          {semua ? t('akun.ringkas_daftar') : t('akun.tampilkan_sampai_peringkat_50')}
        </button>
      )}
    </>
  );
}

/** Foto profil yang gagal dimuat (diblokir, kedaluwarsa) jatuh ke huruf awal nama, bukan kotak rusak (BRD-013). */
function AvatarBaris({ avatar, nama }: { avatar: string | null; nama: string }) {
  const [gagal, setGagal] = useState(false);
  return avatar && !gagal
    ? <img className="avatar-peringkat" src={avatar} alt="" referrerPolicy="no-referrer" onError={() => setGagal(true)} />
    : <span className="avatar-peringkat" aria-hidden="true">{nama.slice(0, 1).toUpperCase()}</span>;
}

function BarisDaftar({ baris, adaCelah }: { baris: BarisPeringkat; adaCelah: boolean }) {
  return (
    <>
      {adaCelah && <li className="celah-peringkat" aria-hidden="true">⋮</li>}
      <li className={baris.saya ? 'baris-peringkat baris-saya' : 'baris-peringkat'} aria-current={baris.saya ? 'true' : undefined}>
        <span className="nomor-peringkat">{baris.peringkat}</span>
        <AvatarBaris avatar={baris.avatar} nama={baris.namaTampilan} />
        <span className="nama-peringkat">{baris.namaTampilan}{baris.saya && <small> {t('akun.kamu')}</small>}</span>
        <b className="xp-peringkat">{t('akun.jumlah_xp', { jumlah: baris.xp })}</b>
      </li>
    </>
  );
}

/** Satu bar bertumpuk, urut dari asal terbesar; asal bernilai 0 hanya muncul di keterangan. Warna = gradasi hijau (CSS). */
function AsalXp({ pekan }: { pekan: PekanSaya }) {
  const asal = [
    { kunci: 'pelajaran', label: t('akun.asal_pelajaran'), xp: pekan.asalXp.pelajaran },
    { kunci: 'soal', label: t('akun.asal_soal_hitung'), xp: pekan.asalXp.soal },
    { kunci: 'kuis', label: t('akun.asal_kuis'), xp: pekan.asalXp.kuis },
    { kunci: 'hari', label: t('akun.asal_hari_belajar'), xp: pekan.asalXp.hariAktif },
  ].sort((kiri, kanan) => kanan.xp - kiri.xp).map((butir, urutan) => ({ ...butir, warna: urutan + 1 }));
  const berisi = asal.filter(butir => butir.xp > 0);
  return (
    <section className="panel-peringkat" aria-labelledby="judul-asal">
      <h2 id="judul-asal">{t('akun.asal_xp_pekan_ini')}</h2>
      <p className="keterangan">{t('akun.xp_hanya_terlihat_olehmu', { jumlah: pekan.xp })}</p>
      <div className="bar-asal" role="img" aria-label={berisi.map(butir => `${butir.label} ${butir.xp} XP`).join(', ')}>
        {berisi.map(butir => <span key={butir.kunci} className={`warna-${butir.warna}`} style={{ flexGrow: butir.xp }} />)}
      </div>
      <ul className="daftar-polos keterangan-asal">
        {asal.map(butir => (
          <li key={butir.kunci} className={butir.xp > 0 ? undefined : 'kosong'}>
            <span className={`tanda-warna warna-${butir.warna}`} aria-hidden="true" />{butir.label}<b>{butir.xp}</b>
          </li>
        ))}
      </ul>
      {pekan.asalXp.soal === 0 && <p className="keterangan">{t('akun.belum_ada_soal_hitung_pekan_ini')} <a href={tautanLatihan()}>{t('akun.buka_latihan')}</a></p>}
    </section>
  );
}

/** Data hasil muat async; `muat` null = tidak perlu dimuat (mis. belum login). */
function useMuat<T>(muat: Pemuat<T> | null, kunci: readonly unknown[]): Muatan<T> {
  const [muatan, setMuatan] = useState<Muatan<T>>({ status: 'memuat' });
  useEffect(() => {
    if (!muat) return;
    let masihDipakai = true;
    setMuatan({ status: 'memuat' });
    muat().then(isi => { if (masihDipakai) setMuatan({ status: 'siap', isi }); })
      .catch(() => { if (masihDipakai) setMuatan({ status: 'gagal' }); });
    return () => { masihDipakai = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `muat` dibuat ulang tiap render; yang menentukan adalah `kunci`
  }, kunci);
  return muatan;
}

function rentangPekanIni(): string {
  const { senin, minggu } = pekanPapan(new Date());
  return new Intl.DateTimeFormat(bahasaArab() ? 'ar' : 'id', { day: 'numeric', month: 'long', timeZone: 'UTC' }).formatRange(senin, minggu);
}
