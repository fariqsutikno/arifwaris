// Panel AMIN: panel samping di laptop, lembar bawah di HP (gaya/amin.css). Hanya menampilkan; semua keputusan
// (kapan bertanya, izin, kartu konteks) ada di <Amin/>. Tanpa sapaan atau animasi yang menarik perhatian.

import { useEffect, useRef, useState } from 'react';
import type { JawabanAmin as Jawaban, Lanjutan, TabelContoh } from '@waris/data';
import { BATAS_PERTANYAAN } from '@waris/data';
import { Ikon } from '../ui/Ikon';
import { NAMA_APLIKASI, t } from '../terjemah';
import { tautanAmin } from '../rute';
import { JawabanAmin } from './JawabanAmin';
import type { PesanTampil } from './pesanTampil';
import { labelTujuan, tautanTujuan } from './tujuan';

export interface KeadaanKonteks { jenis: 'kasus' | 'halaman' | 'terbatas'; judul: string; jumlahOrang?: number }

interface Props {
  saldo: number | null;
  konteks: KeadaanKonteks;
  placeholder: string;
  pesan: PesanTampil[];
  menunggu: boolean;
  /** Belum masuk: panel hanya menampilkan ajakan masuk. */
  perluMasuk: boolean;
  kutipan: string | null;
  saatHapusKutipan: () => void;
  saatTanya: (pertanyaan: string) => void;
  saatLanjutan: (lanjutan: Lanjutan) => void;
  saatNilai: (jawaban: Jawaban, nilai: 1 | -1 | null) => void;
  saatBukaContoh: (contoh: TabelContoh) => void;
  /** Persetujuan `ai_konteks`: tanpa ini pertanyaan tidak dikirim (SEC-018). */
  izinKonteks: boolean;
  saatIzinKonteks: () => void;
  saatMasuk: (() => void) | undefined;
  saatTutup: () => void;
}

const SARAN = ['amin.saran_mulai', 'amin.saran_simpan', 'amin.saran_beda'] as const;

export function PanelAmin(props: Props) {
  const { saldo, konteks, pesan, menunggu, perluMasuk, kutipan } = props;
  const [tulisan, setTulisan] = useState('');
  const [cobaTanpaIzin, setCobaTanpaIzin] = useState(false);
  const akhir = useRef<HTMLDivElement>(null);
  const kolom = useRef<HTMLTextAreaElement>(null);
  const terakhirJawab = [...pesan].reverse().find(isi => isi.jenis === 'jawab')?.kunci;
  useEffect(() => { akhir.current?.scrollIntoView?.({ block: 'end' }); }, [pesan.length, menunggu]);
  // Fokus ke kolom tulis saat panel terpasang (pembaca layar dan pengguna keyboard langsung bisa mengetik) dan saat ada kutipan baru.
  useEffect(() => { kolom.current?.focus(); }, []);
  useEffect(() => { if (kutipan) kolom.current?.focus(); }, [kutipan]);
  useEffect(() => {
    const tutupDenganEsc = (event: KeyboardEvent) => { if (event.key === 'Escape') props.saatTutup(); };
    document.addEventListener('keydown', tutupDenganEsc);
    return () => document.removeEventListener('keydown', tutupDenganEsc);
  }, [props.saatTutup]);

  const kirim = (pertanyaan: string) => {
    if (!props.izinKonteks) return setCobaTanpaIzin(true);   // ketikan tetap ada; pesan di blok persetujuan menjelaskan
    props.saatTanya(pertanyaan);
    setTulisan('');
  };
  const kirimTulisan = () => {
    const isi = tulisan.trim() || (kutipan ? t('amin.pertanyaan_bawaan') : '');
    if (isi && !menunggu && !perluMasuk) kirim(isi);
    else kolom.current?.focus();
  };

  return (
    <aside className="amin-panel" aria-label={t('amin.nama')}>
      <div className="amin-kepala">
        <span className="amin-lencana"><Ikon nama="tanya" ukuran={18} /></span>
        <div><h2>{t('amin.nama')}</h2><p>{t('amin.sub')}</p></div>
        {saldo !== null && <span className="amin-koin" title={t('amin.saldo_label')}><Ikon nama="koin" ukuran={16} />{t('amin.saldo', { saldo })}</span>}
        <button type="button" className="amin-tutup" aria-label={t('amin.tutup')} onClick={props.saatTutup}><Ikon nama="salah" ukuran={18} /></button>
      </div>
      <div className="amin-konteks">
        <Ikon nama="mata" ukuran={16} />
        <span>{konteks.jenis === 'kasus' ? t('amin.melihat_kasus', { judul: konteks.judul, jumlah: konteks.jumlahOrang ?? 0 })
          : konteks.jenis === 'halaman' ? t('amin.melihat_halaman', { judul: konteks.judul }) : t('amin.hanya_tahu_halaman', { judul: konteks.judul })}</span>
        {konteks.jenis === 'terbatas' && !perluMasuk && <button type="button" className="amin-tautan amin-redup" onClick={props.saatIzinKonteks}>{t('amin.izinkan')}</button>}
      </div>
      <div className="amin-isi" role="log">
        {!perluMasuk && !props.izinKonteks && <MintaPersetujuan ditolak={cobaTanpaIzin} saatSetuju={props.saatIzinKonteks} />}
        {perluMasuk ? <PerluMasuk saatMasuk={props.saatMasuk} /> : pesan.length === 0 && <Kosong saatSaran={kirim} />}
        {!perluMasuk && pesan.map(isi => <Butir key={isi.kunci} butir={isi} terakhir={isi.kunci === terakhirJawab} {...props} />)}
        {menunggu && <p className="amin-menunggu">{t('amin.menunggu')}</p>}
        <div ref={akhir} />
      </div>
      {kutipan && (
        <div className="amin-kutipan"><q>{kutipan}</q>
          <button type="button" className="amin-tutup" aria-label={t('amin.hapus_kutipan')} onClick={props.saatHapusKutipan}><Ikon nama="salah" ukuran={14} /></button></div>
      )}
      <form className="amin-tulis" onSubmit={event => { event.preventDefault(); kirimTulisan(); }}>
        <textarea ref={kolom} rows={1} value={tulisan} maxLength={BATAS_PERTANYAAN} disabled={perluMasuk} aria-label={t('amin.pertanyaan_label')}
          placeholder={kutipan ? t('amin.pertanyaan_bawaan') : props.placeholder} onChange={event => setTulisan(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); kirimTulisan(); } }} />
        <button type="submit" className="amin-kirim" aria-label={t('amin.kirim')} aria-disabled={menunggu || perluMasuk || undefined}><Ikon nama="kirim" ukuran={18} /></button>
      </form>
      <p className="amin-sub">{t('amin.jangan_nama')}</p>
      <a className="amin-tautan amin-redup amin-percakapan" href={tautanAmin()}>{t('amin.percakapanmu')}</a>
    </aside>
  );
}

function MintaPersetujuan({ ditolak, saatSetuju }: { ditolak: boolean; saatSetuju: () => void }) {
  return (
    <div className="amin-sistem amin-kuning">
      <h3><Ikon nama="kunci" ukuran={18} />{t('amin.persetujuan_judul')}</h3>
      <p>{t('amin.persetujuan_isi')}</p>
      {ditolak && <p role="alert">{t('amin.persetujuan_kirim')}</p>}
      <button type="button" className="amin-btn" onClick={saatSetuju}>{t('amin.persetujuan_setuju')}</button>
    </div>
  );
}

function Kosong({ saatSaran }: { saatSaran: (pertanyaan: string) => void }) {
  return (
    <div className="amin-sistem amin-netral">
      <p>{t('amin.sapa_kosong', { aplikasi: NAMA_APLIKASI })}</p>
      <div className="amin-saran">{SARAN.map(kunci => { const teks = teksSaran(kunci); return <button key={kunci} type="button" className="amin-tautan" onClick={() => saatSaran(teks)}>{teks}</button>; })}</div>
    </div>
  );
}

const teksSaran = (kunci: (typeof SARAN)[number]): string =>
  kunci === 'amin.saran_mulai' ? t('amin.saran_mulai') : kunci === 'amin.saran_simpan' ? t('amin.saran_simpan') : t('amin.saran_beda');

function PerluMasuk({ saatMasuk }: { saatMasuk: (() => void) | undefined }) {
  return (
    <div className="amin-sistem amin-netral">
      <h3><Ikon nama="kunci" ukuran={18} />{t('amin.masuk_judul')}</h3>
      <p>{t('amin.masuk_isi')}</p>
      {saatMasuk && <button type="button" className="amin-btn" onClick={saatMasuk}>{t('amin.masuk_tombol')}</button>}
      <p className="amin-sub">{t('amin.masuk_catatan')}</p>
    </div>
  );
}

function Butir({ butir, terakhir, ...props }: { butir: PesanTampil; terakhir: boolean } & Props) {
  switch (butir.jenis) {
    case 'tanya': return <div className="amin-tanya">{butir.kutipan && <q>{butir.kutipan}</q>}{butir.pertanyaan}</div>;
    case 'jawab': return (
      <JawabanAmin jawaban={butir.jawaban} nilai={butir.nilai} saatNilai={nilai => props.saatNilai(butir.jawaban, nilai)}
        saatLanjutan={terakhir && !props.menunggu ? props.saatLanjutan : undefined} saatBukaContoh={props.saatBukaContoh} saatIzinKonteks={props.saatIzinKonteks} />
    );
    case 'tetap': return (
      <div className="amin-sistem amin-netral">
        <h3><Ikon nama="larang" ukuran={18} />{butir.sebab === 'luar_cakupan' ? t('amin.luar_cakupan_judul') : t('amin.soal_latihan_judul')}</h3>
        <p>{butir.sebab === 'luar_cakupan' ? t('amin.luar_cakupan_isi') : t('amin.soal_latihan_isi')}</p>
        <p className="amin-sub">{t('amin.tanpa_potong')}</p>
      </div>
    );
    case 'galat': return <Galat galat={butir.galat} terisiPada={butir.terisiPada} batas={butir.batas === true} saatMasuk={props.saatMasuk} />;
  }
}

function Galat({ galat, terisiPada, batas, saatMasuk }: { galat: Extract<PesanTampil, { jenis: 'galat' }>['galat']; terisiPada: string | undefined; batas: boolean; saatMasuk: (() => void) | undefined }) {
  if (galat === 'BELUM_MASUK') return <PerluMasuk saatMasuk={saatMasuk} />;
  if (galat === 'KOIN_HABIS') {
    const bantu = [{ id: 'glosarium' }, { id: 'faq' }, { id: 'tanya-jawab' }] as const;
    return (
      <div className="amin-sistem amin-kuning">
        <h3><Ikon nama="koin" ukuran={18} />{batas ? t('amin.batas_judul') : t('amin.habis_judul')}</h3>
        <p>{isiKoin(batas, terisiPada)}</p>
        <div className="amin-tujuan">{bantu.map(tujuan => <a key={tujuan.id} className="amin-tautan" href={tautanTujuan(tujuan) ?? '#/'}><Ikon nama="buka" ukuran={16} />{labelTujuan(tujuan)}</a>)}</div>
      </div>
    );
  }
  return <div className="amin-sistem amin-netral" role="alert"><p>{galat === 'TIDAK_SAH' ? t('amin.tidak_sah') : galat === 'IZIN_GAGAL' ? t('amin.izin_gagal') : t('amin.gagal')}</p></div>;
}

// Kunci t() harus literal (cek cakupan diksi), jadi empat kombinasi ditulis eksplisit.
function isiKoin(batas: boolean, terisiPada: string | undefined): string {
  if (!terisiPada) return batas ? t('amin.batas_isi') : t('amin.habis_isi');
  const waktu = waktuIsiUlang(terisiPada);
  return batas ? t('amin.batas_isi_pada', { waktu }) : t('amin.habis_isi_pada', { waktu });
}

/** Waktu isi ulang dari server, ditampilkan dalam WIB (jatah harian berganti pukul 00.00 WIB). */
const waktuIsiUlang = (iso: string): string =>
  new Date(iso).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) + ' WIB';
