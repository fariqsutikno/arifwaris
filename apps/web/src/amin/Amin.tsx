// AMIN di sisi klien: satu komponen yang dipasang sekali di <Aplikasi/>. Memegang keadaan percakapan layar ini,
// menyusun kartu konteks (dipangkas bila belum ada izin), memanggil repositori, dan memutuskan mana yang tampil:
// pintu, panel, atau tidak sama sekali (layar soal). Tidak memanggil fetch/Supabase langsung.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { JawabanAmin as Jawaban, KartuKonteks, Lanjutan, PermintaanAmin, Sesi, TabelContoh } from '@waris/data';
import type { RepoAkun } from '../akun/klien';
import type { Kasus } from '../kasus';
import { t } from '../terjemah';
import type { Rute } from '../rute';
import { aminTersedia } from './ketersediaan';
import { judulLayar } from './judulLayar';
import { kasusDariContoh } from './kasusContoh';
import { idKasus, susunKartuKonteks } from './kartuKonteks';
import { useSoalMateriTampil } from './layarSoal';
import { MenuSorot } from './MenuSorot';
import { PanelAmin, type KeadaanKonteks } from './PanelAmin';
import type { PesanTampil } from './pesanTampil';
import { cariPercakapanLanjut, kePesanTampil } from './lanjutPercakapan';
import { denganSaranBelajar, pelajaranBerikutnya } from './saranBelajar';
import { daftarPelajaran } from '../konten/sumber';
import { bacaPelajaranSelesai } from '../progres';
import { PintuAmin } from './PintuAmin';
import { kabarkanIzinKonteks, useSumberAmin } from './sumberAmin';

interface Props {
  rute: Rute;
  sesi: Sesi | null;
  repoAkun: RepoAkun | null;
  /** Kasus yang sedang tampil di layar Hasil; kosong di layar lain. */
  kasusTampil: Kasus | undefined;
  soalHitungAktif: boolean;
  saatMasuk: (() => void) | undefined;
  /** Contoh dari AMIN → kasus baru milik pengguna di Lab (tidak menimpa kasus yang sedang dibuka). */
  saatBukaDiLab: (kasus: Kasus) => void;
}

export function Amin({ rute, sesi, repoAkun, kasusTampil, soalHitungAktif, saatMasuk, saatBukaDiLab }: Props) {
  const soalMateriTampil = useSoalMateriTampil();
  const tersedia = aminTersedia(rute, { soalHitungAktif, soalMateriTampil });
  const sumber = useSumberAmin(sesi, repoAkun);
  const [terbuka, setTerbuka] = useState(false);
  const [pesan, setPesan] = useState<PesanTampil[]>([]);
  const [menunggu, setMenunggu] = useState(false);
  const [saldo, setSaldo] = useState<number | null>(null);
  const [kutipan, setKutipan] = useState<string | null>(null);
  const idPercakapan = useRef<string | undefined>(undefined);
  const jumlahPesan = useRef(0);
  const sedangMenunggu = useRef(false);
  const pintu = useRef<HTMLButtonElement>(null);
  const kembaliKePintu = useRef(false);
  const urut = useRef(0);
  const kunciBaru = (awalan: string) => `${awalan}${++urut.current}`;

  const judul = judulLayar(rute, !!kasusTampil);
  const kartuLengkap = useMemo(() => susunKartuKonteks(rute, { judul, ...(kasusTampil ? { kasus: kasusTampil } : {}) }), [rute, judul, kasusTampil]);
  // Tanpa izin `ai_konteks` hanya halaman + judul yang boleh keluar dari perangkat (spec AMIN 2 langkah 4); dipangkas di sini juga, bukan hanya di server.
  const kartu: KartuKonteks = sumber.izinKonteks || kartuLengkap.halaman === 'umum' ? kartuLengkap : { halaman: 'umum', judul, rute: rute.halaman };
  // Kunci dari kartu LENGKAP (bukan yang dipangkas), supaya "Izinkan" tidak menghapus percakapan; id kasus ikut agar kasus A dan B tidak berbagi riwayat.
  const kunciHalaman = `${kartuLengkap.halaman}|${judul}|${idKasus(rute)}`;
  jumlahPesan.current = pesan.length;

  // Pindah halaman = percakapan baru; layar soal menutup panel.
  useEffect(() => { setPesan([]); setKutipan(null); idPercakapan.current = undefined; }, [kunciHalaman]);
  // Dibuka lagi di halaman yang sama dalam 1 jam: lanjutkan percakapan terakhir (jawaban lama ditampilkan lagi).
  useEffect(() => {
    const { repo } = sumber;
    // Halaman berkasus tidak dilanjutkan otomatis: riwayat hanya mencatat judul, bukan kasus mana (kasus A tak boleh ikut ke kasus B).
    if (!terbuka || !repo || idPercakapan.current || HALAMAN_BERKASUS.includes(kartu.halaman)) return;
    let batal = false;
    void (async () => {
      const lanjut = cariPercakapanLanjut(await repo.bacaDaftarPercakapanAmin(), kartu.halaman, judul, Date.now());
      const isi = lanjut && await repo.bacaPercakapanAmin(lanjut.id);
      if (batal || !isi || idPercakapan.current || jumlahPesan.current) return;
      idPercakapan.current = isi.id;
      setPesan(kePesanTampil(isi));
    })().catch(() => undefined);
    return () => { batal = true; };
  }, [terbuka, sumber.repo, kunciHalaman]);
  // Halaman Percakapan AMIN sudah memuat percakapannya sendiri, jadi panel ikut menutup di sana.
  useEffect(() => { if (!tersedia || rute.halaman === 'amin') setTerbuka(false); }, [tersedia, rute.halaman]);
  useEffect(() => {
    if (!terbuka || !sumber.repo) return;
    let batal = false;
    sumber.repo.bacaSaldoKoin().then(hasil => { if (!batal) setSaldo(hasil.saldo); }).catch(() => undefined);
    return () => { batal = true; };
  }, [terbuka, sumber.repo]);
  // Panel samping di laptop mendorong isi halaman, jadi tidak menutupi apa yang sedang dibaca.
  useEffect(() => { document.body.classList.toggle('amin-terbuka', terbuka); return () => document.body.classList.remove('amin-terbuka'); }, [terbuka]);

  const tutupPanel = useCallback(() => { kembaliKePintu.current = true; setTerbuka(false); }, []);
  useEffect(() => { if (!terbuka && kembaliKePintu.current) { kembaliKePintu.current = false; pintu.current?.focus(); } }, [terbuka]);

  const tanya = useCallback(async (pertanyaan: string, lanjutan?: Lanjutan) => {
    if (!sumber.repo || !sumber.izinKonteks || sedangMenunggu.current) return;   // satu pintu klien; server menolak juga (SEC-018)
    sedangMenunggu.current = true;
    const kutipanKirim = kutipan ?? undefined;
    setPesan(daftar => [...daftar, { kunci: kunciBaru('t'), jenis: 'tanya', pertanyaan, ...(kutipanKirim ? { kutipan: kutipanKirim } : {}) }]);
    setKutipan(null);
    setMenunggu(true);
    const permintaan: PermintaanAmin = { pertanyaan, kartu, ...(kutipanKirim ? { kutipan: kutipanKirim } : {}),
      ...(idPercakapan.current ? { idPercakapan: idPercakapan.current } : {}), ...(lanjutan ? { lanjutan } : {}) };
    const balasan = await sumber.repo.tanyaAmin(permintaan);
    sedangMenunggu.current = false;
    setMenunggu(false);
    if (balasan.ok) {
      setSaldo(balasan.saldo);
      if (balasan.jenis === 'jawaban') {
        idPercakapan.current = balasan.idPercakapan;
        const saran = denganSaranBelajar(balasan, pelajaranBerikutnya(daftarPelajaran().map(pelajaran => pelajaran.slug), bacaPelajaranSelesai()));
        setPesan(daftar => [...daftar, { kunci: balasan.idPesan || kunciBaru('j'), jenis: 'jawab', jawaban: saran, nilai: null }]);
      } else {
        if (balasan.idPercakapan) idPercakapan.current = balasan.idPercakapan;
        setPesan(daftar => [...daftar, { kunci: kunciBaru('x'), jenis: 'tetap', sebab: balasan.jenis }]);
      }
      return;
    }
    if (balasan.saldo !== undefined) setSaldo(balasan.saldo);
    if (balasan.galat === 'PERLU_PERSETUJUAN') kabarkanIzinKonteks(false);   // dicabut di perangkat lain: panel meminta izin lagi
    const galat = balasan.galat === 'AMIN_MATI' ? 'GAGAL_AI' : balasan.galat === 'PERLU_PERSETUJUAN' ? 'IZIN_GAGAL' : balasan.galat;   // saklar dimatikan saat panel terbuka: tampil sebagai AMIN tak tersedia
    setPesan(daftar => [...daftar, { kunci: kunciBaru('g'), jenis: 'galat', galat, ...(balasan.terisiPada ? { terisiPada: balasan.terisiPada } : {}), ...(galat === 'KOIN_HABIS' && (balasan.saldo ?? 0) > 0 ? { batas: true } : {}) }]);
  }, [sumber.repo, sumber.izinKonteks, kutipan, kartu]);

  const nilai = useCallback((jawaban: Jawaban, isi: 1 | -1 | null) => {
    setPesan(daftar => daftar.map(butir => butir.jenis === 'jawab' && butir.jawaban.idPesan === jawaban.idPesan ? { ...butir, nilai: isi } : butir));
    void sumber.repo?.nilaiPesanAmin(jawaban.idPesan, isi).catch(() => undefined);
  }, [sumber.repo]);

  if (!tersedia) return null;
  const konteks: KeadaanKonteks = kartu.halaman === 'umum' && kartuLengkap.halaman !== 'umum' ? { jenis: 'terbatas', judul }
    : kartu.halaman === 'hasil' || kartu.halaman === 'contoh' || kartu.halaman === 'dibagikan'
      ? { jenis: 'kasus', judul, jumlahOrang: kartu.kasus.ahliWaris.reduce((jumlah, isi) => jumlah + isi.jumlah, 0) }
      : { jenis: 'halaman', judul };
  const placeholder = kartuLengkap.halaman === 'materi' ? t('amin.placeholder_pelajaran') : kasusTampil ? t('amin.placeholder_kasus') : t('amin.placeholder_umum');
  const bukaContoh = (contoh: TabelContoh) => { setTerbuka(false); saatBukaDiLab(kasusDariContoh(contoh)); };

  return (
    <>
      <MenuSorot saatTanya={kutipanBaru => { setKutipan(kutipanBaru); setTerbuka(true); }} />
      {terbuka
        ? <PanelAmin saldo={saldo} konteks={konteks} placeholder={placeholder} pesan={pesan} menunggu={menunggu} perluMasuk={!sumber.repo} izinKonteks={sumber.izinKonteks}
            kutipan={kutipan} saatHapusKutipan={() => setKutipan(null)} saatTanya={isi => void tanya(isi)}
            saatLanjutan={lanjutan => void tanya(teksLanjutan(lanjutan), lanjutan)} saatNilai={nilai} saatBukaContoh={bukaContoh}
            saatIzinKonteks={() => void sumber.setIzinKonteks(true).catch(() => setPesan(daftar => [...daftar, { kunci: kunciBaru('g'), jenis: 'galat', galat: 'IZIN_GAGAL' }]))} saatMasuk={saatMasuk} saatTutup={tutupPanel} />
        : <PintuAmin ref={pintu} saatBuka={() => setTerbuka(true)} />}
    </>
  );
}

const HALAMAN_BERKASUS: readonly KartuKonteks['halaman'][] = ['hasil', 'contoh', 'dibagikan'];

const teksLanjutan = (lanjutan: Lanjutan): string =>
  lanjutan === 'lebih_rinci' ? t('amin.lebih_rinci') : lanjutan === 'beri_contoh' ? t('amin.beri_contoh') : t('amin.contoh_lain');
