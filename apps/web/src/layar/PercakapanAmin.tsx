// Halaman `#/amin`: daftar percakapan AMIN per tanggal, buka (hanya baca; lanjut lewat panel AMIN di halaman yang sama dalam 1 jam),
// hapus (satu dengan konfirmasi ringan, atau semua), jempol, saldo dan riwayat koin.
// Disimpan selama akun ada; hanya pemiliknya yang bisa melihat (RLS). Aksi sekunder berupa tautan, bukan tombol berbingkai.

import { useEffect, useState } from 'react';
import type { PercakapanAmin, RepositoriAmin, RingkasPercakapan, SaldoKoin } from '@waris/data';
import { HeroMini } from '../ui/Hero';
import { JawabanAmin } from '../amin/JawabanAmin';
import { useAminDinyalakan } from '../amin/saklar';
import { useSumberAmin } from '../amin/sumberAmin';
import type { Sesi } from '@waris/data';
import type { RepoAkun } from '../akun/klien';
import { t } from '../terjemah';

type Daftar = { status: 'memuat' } | { status: 'gagal' } | { status: 'siap'; daftar: RingkasPercakapan[]; koin: SaldoKoin };

export function PercakapanAmin({ sesi, repoAkun, saatMasuk }: { sesi: Sesi | null; repoAkun: RepoAkun | null; saatMasuk: (() => void) | undefined }) {
  const { repo } = useSumberAmin(sesi, repoAkun);
  const aminHidup = useAminDinyalakan();
  const [data, setData] = useState<Daftar>({ status: 'memuat' });
  const [dibuka, setDibuka] = useState<string | null>(null);
  const [konfirmasiSemua, setKonfirmasiSemua] = useState(false);
  const [versi, setVersi] = useState(0);
  const [gagalHapus, setGagalHapus] = useState(false);
  useEffect(() => {
    if (!repo) return;
    let batal = false;
    Promise.all([repo.bacaDaftarPercakapanAmin(), repo.bacaSaldoKoin()])
      .then(([daftar, koin]) => { if (!batal) setData({ status: 'siap', daftar, koin }); })
      .catch(() => { if (!batal) setData({ status: 'gagal' }); });
    return () => { batal = true; };
  }, [repo, versi]);
  const hapus = async (id?: string) => {
    try { await repo?.hapusPercakapanAmin(id); setGagalHapus(false); } catch { setGagalHapus(true); return; }
    setKonfirmasiSemua(false); setDibuka(null); setVersi(isi => isi + 1);
  };

  return (
    <main className="halaman-beranda halaman-materi">
      <HeroMini judul={t('amin.pc_judul')} keterangan={t('amin.pc_ket')} ikon="tanya" />
      <div className="halaman tumpuk">
      {!aminHidup && <p role="note">{t('amin.pc_nonaktif')}</p>}
      {!repo ? (
        <section className="kartu tumpuk-rapat">
          <p>{t('amin.pc_belum_masuk')}</p>
          {saatMasuk && <p><button type="button" className="aw-btn aw-btn-primary" onClick={saatMasuk}>{t('amin.masuk_tombol')}</button></p>}
        </section>
      ) : dibuka ? <Detail repo={repo} id={dibuka} gagalHapus={gagalHapus} saatKembali={() => { setDibuka(null); setGagalHapus(false); }} saatHapus={() => void hapus(dibuka)} />
        : data.status === 'memuat' ? <p role="status">{t('amin.pc_memuat')}</p>
        : data.status === 'gagal' ? <p role="alert">{t('amin.pc_gagal')}</p>
        : (
          <>
            <section className="kartu tumpuk-rapat">
              {gagalHapus && <p role="alert">{t('amin.pc_hapus_gagal')}</p>}
              {data.daftar.length === 0 ? <p>{t('amin.pc_kosong')}</p> : (
                <>
                  <p className="amin-pc-aksi">
                    {konfirmasiSemua ? (
                      <>
                        <span>{t('amin.pc_konfirmasi_semua')}</span>{' '}
                        <button type="button" className="tautan-teks amin-bahaya" onClick={() => void hapus()}>{t('amin.pc_ya')}</button>{' '}
                        <button type="button" className="tautan-teks" onClick={() => setKonfirmasiSemua(false)}>{t('amin.pc_batal')}</button>
                      </>
                    ) : <button type="button" className="tautan-teks amin-bahaya" onClick={() => setKonfirmasiSemua(true)}>{t('amin.pc_hapus_semua')}</button>}
                  </p>
                  {kelompokPerTanggal(data.daftar).map(([tanggal, isi]) => (
                    <div key={tanggal}>
                      <h2 className="amin-pc-tanggal">{tanggal}</h2>
                      <ul className="amin-pc-daftar">
                        {isi.map(pc => (
                          <li key={pc.id}>
                            <b>{pc.pertanyaanPertama}</b>
                            <span className="amin-sub">{t('amin.pc_dari', { halaman: pc.judulHalaman, jumlah: pc.jumlahPertanyaan })}{pc.adaContoh ? ` · ${t('amin.pc_ada_contoh')}` : ''}</span>
                            <button type="button" className="tautan-teks" onClick={() => setDibuka(pc.id)}>{t('amin.pc_buka')}</button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </>
              )}
            </section>
            {aminHidup && <Koin koin={data.koin} />}
          </>
        )}
      </div>
    </main>
  );
}

function Detail({ repo, id, gagalHapus, saatKembali, saatHapus }: { repo: RepositoriAmin; id: string; gagalHapus: boolean; saatKembali: () => void; saatHapus: () => void }) {
  const [percakapan, setPercakapan] = useState<PercakapanAmin | null | undefined>(undefined);
  const [konfirmasi, setKonfirmasi] = useState(false);
  useEffect(() => { void repo.bacaPercakapanAmin(id).then(setPercakapan).catch(() => setPercakapan(null)); }, [repo, id]);
  return (
    <section className="kartu tumpuk-rapat">
      <p className="amin-pc-aksi">
        <button type="button" className="tautan-teks" onClick={saatKembali}>{t('amin.pc_kembali')}</button>{' '}
        {konfirmasi ? (
          <>
            <span>{t('amin.pc_konfirmasi_satu')}</span>{' '}
            <button type="button" className="tautan-teks amin-bahaya" onClick={saatHapus}>{t('amin.pc_ya')}</button>{' '}
            <button type="button" className="tautan-teks" onClick={() => setKonfirmasi(false)}>{t('amin.pc_batal')}</button>
          </>
        ) : <button type="button" className="tautan-teks amin-bahaya" onClick={() => setKonfirmasi(true)}>{t('amin.pc_hapus')}</button>}
      </p>
      {gagalHapus && <p role="alert">{t('amin.pc_hapus_gagal')}</p>}
      {percakapan === undefined ? <p role="status">{t('amin.pc_memuat')}</p> : percakapan === null ? <p role="alert">{t('amin.pc_tidak_ada')}</p> : (
        <div className="amin-pc-isi">
          <p className="amin-sub">{percakapan.judulHalaman}</p>
          {percakapan.pesan.map(pesan => pesan.peran === 'pengguna' && 'pertanyaan' in pesan.isi
            ? <div key={pesan.id} className="amin-tanya">{pesan.isi.kutipan && <q>{pesan.isi.kutipan}</q>}{pesan.isi.pertanyaan}</div>
            : 'jenis' in pesan.isi && pesan.isi.jenis === 'jawaban'
              ? <JawabanAmin key={pesan.id} jawaban={{ ...pesan.isi, idPesan: pesan.id, biaya: pesan.biaya }} nilai={pesan.nilai}
                  saatNilai={nilai => void repo.nilaiPesanAmin(pesan.id, nilai).then(() => setPercakapan(isi => isi && ({ ...isi, pesan: isi.pesan.map(p => p.id === pesan.id ? { ...p, nilai } : p) })))} />
              : <p key={pesan.id} className="amin-sub">{'jenis' in pesan.isi && pesan.isi.jenis === 'soal_latihan' ? t('amin.soal_latihan_judul') : t('amin.luar_cakupan_judul')}</p>)}
        </div>
      )}
    </section>
  );
}

function Koin({ koin }: { koin: SaldoKoin }) {
  return (
    <section className="kartu tumpuk-rapat">
      <h2>{t('amin.koin_judul')}</h2>
      {koin.saldo !== null && <p className="amin-sub">{koin.jatah !== null && koin.saldo >= koin.jatah ? t('amin.koin_ringkas_penuh', { saldo: koin.saldo }) : t('amin.koin_ringkas', { saldo: koin.saldo })}</p>}
      <ul className="amin-pc-daftar">
        {koin.mutasi.map(mutasi => (
          <li key={mutasi.id}>
            <b>{`${mutasi.jumlah > 0 ? '+' : '−'}${Math.abs(mutasi.jumlah)} · ${labelMutasi(mutasi.jenis)}`}</b>
            <span className="amin-sub">{new Date(mutasi.pada).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const labelMutasi = (jenis: SaldoKoin['mutasi'][number]['jenis']): string =>
  jenis === 'jatah' ? t('amin.koin_jatah') : jenis === 'pakai' ? t('amin.koin_pakai') : t('amin.koin_koreksi');

/** Daftar sudah terbaru-dulu; "Hari ini" dipakai untuk hari ini, selain itu tanggal panjang. */
function kelompokPerTanggal(daftar: RingkasPercakapan[]): [string, RingkasPercakapan[]][] {
  const hariIni = new Date().toDateString();
  const kelompok = new Map<string, RingkasPercakapan[]>();
  for (const pc of daftar) {
    const tanggal = new Date(pc.diperbaruiPada);
    const kunci = tanggal.toDateString() === hariIni ? t('amin.pc_hari_ini') : tanggal.toLocaleDateString('id-ID', { dateStyle: 'long' });
    kelompok.set(kunci, [...(kelompok.get(kunci) ?? []), pc]);
  }
  return [...kelompok];
}
