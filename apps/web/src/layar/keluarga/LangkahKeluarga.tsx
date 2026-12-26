// Langkah Keluarga kasus nyata: satu kartu per almarhum, satu pertanyaan terbuka. Menerima Kasus; menyerahkan Kasus baru
// lewat `ubah`. Yang ditanya dan yang kurang hanya dari daftarKartu; tiap perubahan jawaban lewat rapikanOrang, dan
// kalau ada yang ikut hilang selain yang sengaja dihapus, ditanyakan dulu.

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { IdOrang } from '@waris/engine';
import { keJson, rapikanKeadaan, TANDA_DARI_LUAR, type Kasus } from '../../kasus';
import { daftarPemilikHarta } from '../../keadaanDasar';
import { daftarKartu, nilaiPilihan, ringkasKelengkapan, type Pertanyaan, sesuaikanLama } from '../../isian/pertanyaan';
import { tentangKehamilan } from '../../isian/kerabat';
import { catatTawaranLama, rapikanOrang } from '../../isian/perubahan';
import { sebutan } from '../../isian/sebutan';
import { t } from '../../terjemah';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { gulirKe } from './gulir';
import { KartuAlmarhum } from './KartuAlmarhum';
import { KemajuanIsian } from './KemajuanIsian';
import { PertanyaanTerbuka } from './PertanyaanTerbuka';

interface Props {
  kasus: Kasus;
  ubah: (f: (k: Kasus) => Kasus) => void;
  /** Bertambah tiap "Lanjut: Periksa" ditekan saat belum lengkap. */
  tertahan: number;
  fokusOrang?: { id: IdOrang; kali: number } | undefined;
  fokusTanya?: string | undefined;
  /** Tempat kemajuan di bar bawah. */
  tempatKemajuan?: HTMLElement | null;
  /** Kartu almarhum yang sedang diisi, untuk pohon di sampingnya. */
  saatKartu?: (milik: IdOrang) => void;
}

/** Perubahan yang menghapus lebih dari yang sengaja dihapus, menunggu persetujuan. */
interface Ditunda { kasus: Kasus; ikutHilang: string[]; dihapus: IdOrang | undefined }

export function LangkahKeluarga({ kasus: tersimpan, ubah, tertahan, fokusOrang, fokusTanya, tempatKemajuan, saatKartu }: Props) {
  /** Pertanyaan yang sengaja dibuka lewat "Ubah"; selain itu yang terbuka = yang pertama belum lengkap. */
  const [dibuka, setDibuka] = useState<string | null>(fokusTanya ?? null);
  const [tandai, setTandai] = useState(false);
  const [disorot, setDisorot] = useState<IdOrang | null>(null);
  const [ditahan, setDitahan] = useState(false);
  const [gerak, setGerak] = useState(0);
  /** Pertanyaan yang muncul akibat mengubah jawaban lama → kalimat sebabnya. */
  const [baru, setBaru] = useState<Record<string, string>>({});
  const [ditunda, setDitunda] = useState<Ditunda | null>(null);
  const [dipakai, setDipakai] = useState(0);
  // Kasus lama disesuaikan dulu, lalu diisi seperti kasus biasa; penandanya baru benar-benar lepas bila ada jawaban yang diubah.
  const kasus = useMemo(() => catatTawaranLama(tanpaTandaDariLuar(sesuaikanLama(tersimpan))), [tersimpan]);

  const kartu = daftarKartu(kasus);
  const semua = kartu.flatMap(satu => satu.daftar);
  const belum = semua.filter(p => p.kurang !== null);
  const aktif = semua.find(p => p.id === dibuka) ?? belum[0] ?? semua.find(p => p.menunggu);
  const kartuAktif = kartu.find(satu => satu.daftar.includes(aktif!));
  const keTanya = () => setGerak(kali => kali + 1);
  const buka = (idTanya: string) => { setDibuka(idTanya); setTandai(false); setDisorot(null); keTanya(); };

  useEffect(tahanPosisi, []);
  useEffect(() => { saatKartu?.(kartuAktif?.milik ?? kasus.graf.idPewaris); }, [kartuAktif?.milik]);
  useEffect(() => {
    if (!gerak) return;
    perlihatkan(document.querySelector<HTMLElement>('.orang[aria-invalid="true"]') ?? document.getElementById('tanya-aktif') ?? document.getElementById('semua-terjawab'));
  }, [gerak]);
  useEffect(() => { if (disorot) perlihatkan(document.getElementById(`baris-${disorot}`)); }, [disorot, dibuka]);
  useEffect(() => {
    const p = fokusOrang && semua.find(satu => satu.orang.includes(fokusOrang.id));
    if (p) { setDibuka(p.id); setDisorot(fokusOrang.id); }
  }, [fokusOrang?.id, fokusOrang?.kali]);
  // Yang ditekan bisa ikut hilang (Hapus, "−"); fokusnya jangan jatuh ke body.
  useEffect(() => {
    const fokus = document.activeElement;
    if (dipakai && (fokus === document.body || fokus?.closest('[hidden]'))) document.getElementById('tanya-aktif')?.focus({ preventScroll: true });
  }, [dipakai]);
  const tertahanAwal = useRef(tertahan);
  useEffect(() => {
    if (tertahan === tertahanAwal.current) return;
    tertahanAwal.current = tertahan;
    const pertama = belum[0];
    if (!pertama) return;
    setDitahan(true);
    if (pertama.id !== aktif?.id) { setDibuka(pertama.id); setTandai(false); } else setTandai(true);
    keTanya();
  }, [tertahan]);

  const lanjut = () => {
    if (aktif?.kurang) { setTandai(true); return keTanya(); }
    setDibuka(null); setTandai(false); setDisorot(null); keTanya();
  };
  const pakai = (sesudah: Kasus) => {
    // Tanda merah tetap sampai barisnya dibenahi; kalau hilang serentak, baris di bawahnya bergeser.
    // Ketukan yang tidak mengubah apa pun tidak boleh menahan kasus lama dengan aturan baru.
    if (isiKasus(sesudah) !== isiKasus(kasus)) ubah(() => sesudah);
    setDitahan(false); setDisorot(null);
    setDipakai(kali => kali + 1);
    if (!aktif) return;
    const daftarBaru = daftarKartu(sesudah).flatMap(satu => satu.daftar);
    setBaru(lama => sebabPertanyaanBaru(semua, daftarBaru, aktif, lama));
    if (selesaiSekaliKetuk(aktif, daftarBaru, kasus, sesudah)) { setDibuka(null); setTandai(false); keTanya(); } else setDibuka(aktif.id);
  };
  const ubahJawaban = (mentah: Kasus, dihapus?: IdOrang) => {
    const { kasus: rapi, lenyap } = rapikanOrang(kasus, mentah);
    const ikutHilang = daftarIkutHilang(kasus, rapi, lenyap, aktif, dihapus);
    if (ikutHilang.length) setDitunda({ kasus: rapi, ikutHilang, dihapus }); else pakai(rapi);
  };
  // Memberi nama bukan menjawab: jawaban tersimpan, termasuk penanda kasus lama, tidak disentuh.
  // "Kamu siapanya" juga lewat sini: kasus lama tidak boleh ditagih lengkap hanya karena menjawabnya.
  const simpanNama = (bernama: Kasus) => {
    const kamu = bernama.jawaban?.['kamu'];
    const jawaban = { ...tersimpan.jawaban, ...(kamu ? { kamu } : {}) };
    ubah(() => ({ ...bernama, ...(Object.keys(jawaban).length ? { jawaban } : {}) }));
  };

  const banyakBaru = belum.filter(p => baru[p.id]).length;
  const pesan = belum.length
    ? (ditahan ? t('hitung.isian.bar.tertahan', { n: belum.length }) : banyakBaru ? t('hitung.isian.bar.baru', { n: banyakBaru }) : null)
    : ringkasKelengkapan(kasus).adaKerabatHidup ? t('hitung.isian.bar.lengkap') : t('hitung.isian.bar.tanpa_kerabat');
  const kartuKemajuan = kartuAktif ?? kartu.at(-1);
  return (
    <div className="kanvas-keluarga">
      {kartu.map((satu, nomor) => satu.daftar.length > 0 && (
        <KartuAlmarhum key={satu.milik} kasus={kasus} daftarKartu={kartu} nomor={nomor} aktif={satu === kartuAktif ? aktif : undefined} saatUbah={buka} simpanNama={simpanNama}
          gambarAktif={p => {
            const berikut = belum.find(lain => lain.id !== p.id) ?? semua.find(lain => lain.menunggu && lain.id !== p.id);
            const kartuBerikut = berikut && kartu.find(k => k.daftar.includes(berikut))!;
            return <PertanyaanTerbuka key={p.id} kasus={kasus} p={p} mayit={daftarPemilikHarta(kasus).includes(p.milik) ? p.milik : satu.milik} baru={baru[p.id]}
              tandai={tandai} disorot={disorot} bukaTanya={buka} ubahJawaban={ubahJawaban} simpanNama={simpanNama} saatLanjut={lanjut}
              labelLanjut={!kartuBerikut ? t('hitung.isian.selesai') : kartuBerikut === satu ? t('hitung.isian.lanjut') : t('hitung.isian.lanjut_keluarga', { nama: sebutan(kasus, kartuBerikut.milik) })} />;
          }} />
      ))}
      {!aktif && <p className="pengantar" id="semua-terjawab" tabIndex={-1}><b>{t('hitung.isian.bar.lengkap')}</b> {t('hitung.isian.semua_terjawab_saran')}</p>}
      {tempatKemajuan && kartuKemajuan && createPortal(<KemajuanIsian kasus={kasus} kartu={kartuKemajuan} pesan={pesan} />, tempatKemajuan)}
      {ditunda && (
        <DialogKonfirmasi bahaya judul={ditunda.dihapus ? t('hitung.isian.dialog.hapus_judul', { nama: sebutan(kasus, ditunda.dihapus) }) : t('hitung.isian.dialog.ganti_judul')}
          labelLanjut={ditunda.dihapus ? t('hitung.isian.dialog.ya_hapus') : t('hitung.isian.dialog.ya_ganti')}
          saatBatal={() => setDitunda(null)} saatLanjut={() => { pakai(ditunda.kasus); setDitunda(null); }}>
          <p>{t('hitung.isian.dialog.ikut_terhapus', { daftar: ditunda.ikutHilang.join(', ') })}</p>
        </DialogKonfirmasi>
      )}
    </div>
  );
}

function tanpaTandaDariLuar(kasus: Kasus): Kasus {
  if (kasus.jawaban?.[TANDA_DARI_LUAR] === undefined) return kasus;
  const { [TANDA_DARI_LUAR]: _lama, ...jawaban } = kasus.jawaban;
  return { ...kasus, jawaban };
}

/** Bentuk baku, supaya perbedaan urutan kunci tidak terbaca sebagai perubahan. */
const isiKasus = (kasus: Kasus): string => keJson(rapikanKeadaan(kasus));

/** Yang akan hilang selain yang sengaja dihapus: orang, kehamilan, harta yang wafat bersamaan, penyebab wafat, dan catatan nikah. */
function daftarIkutHilang(lama: Kasus, baru: Kasus, lenyap: IdOrang[], dijawab: Pertanyaan | undefined, dihapus: IdOrang | undefined): string[] {
  const jenis = dijawab?.id.split(':')[0];
  // Melepas centang hamil atau "Tidak ada" memang membatalkan kehamilannya; centang yang sedang tersembunyi karena ditanyakan ulang tetap disebut.
  const membatalkanKehamilan = !!dijawab && tentangKehamilan(dijawab.id) && nilaiPilihan(lama, dijawab) === 'ada';
  const orang = lenyap.filter(id => id !== dihapus).flatMap(id => {
    const { statusHidup, idIbu } = lama.graf.orang[id]!;
    if (statusHidup !== 'dalamKandungan') return [sebutan(lama, id)];
    return membatalkanKehamilan ? [] : [t('hitung.isian.pendek.kehamilan', { orang: sebutan(lama, idIbu!) })];
  });
  const harta = Object.entries(lama.gharqa?.tirkah ?? {})
    .filter(([id, isi]) => Object.values(isi).some(nilai => typeof nilai === 'bigint' && nilai > 0n) && !baru.gharqa?.tirkah[id])
    .map(([id]) => t('hitung.isian.dialog.harta', { orang: sebutan(lama, id) }));
  // Penyebab yang ikut lenyap sudah tersebut lewat orangnya; mencentang sendiri bukan kehilangan.
  const sebab = jenis === 'sebab' ? [] : Object.entries(lama.penyebabWafat ?? {})
    .filter(([mayit, daftar]) => daftar.some(id => !lenyap.includes(id) && id !== dihapus) && !baru.penyebabWafat?.[mayit]?.length)
    .map(([mayit]) => t('hitung.isian.dialog.sebab', { orang: sebutan(lama, mayit) }));
  return [...orang, ...harta, ...sebab, ...catatanIkutHilang(lama, baru, id => id !== dihapus && !lenyap.includes(id))];
}

/** Catatan tentang orang yang tetap ada; yang orangnya ikut hilang sudah tersebut lewat namanya. */
function catatanIkutHilang(lama: Kasus, baru: Kasus, tinggal: (id: IdOrang) => boolean): string[] {
  const nikah = (lama.peristiwa ?? []).flatMap(e => (e.jenis !== 'lahir' && tinggal(e.idOrang)
    && !baru.peristiwa?.some(s => s.jenis === e.jenis && s.idOrang === e.idOrang && s.sesudahWafat === e.sesudahWafat)
    ? [t('hitung.isian.dialog.pernikahan', { orang: sebutan(lama, e.idOrang) })] : []));
  return nikah;
}

/** "Baru" = menyelip di atas pertanyaan yang sudah dijawab, atau jawabannya terhapus sehingga perlu dijawab lagi; yang muncul paling bawah memang giliran berikutnya. */
function sebabPertanyaanBaru(lama: Pertanyaan[], daftar: Pertanyaan[], diubah: Pertanyaan, sebab: Record<string, string>): Record<string, string> {
  // Yang sedang diubah ikut dihitung sebagai sudah dilewati, walau orang barunya belum lengkap.
  const terakhirDijawab = Math.max(daftar.map(p => p.kurang === null).lastIndexOf(true), daftar.findIndex(p => p.id === diubah.id));
  const hal = diubah.pendek.charAt(0).toLowerCase() + diubah.pendek.slice(1);
  const semula = (id: string) => lama.find(satu => satu.id === id);
  const perluDijawabLagi = (p: Pertanyaan) => p.id !== diubah.id && semula(p.id)?.kurang === null;
  return Object.fromEntries(daftar
    .filter((p, i) => p.kurang !== null && (sebab[p.id] || perluDijawabLagi(p) || (i < terakhirDijawab && !semula(p.id))))
    .map(p => [p.id, sebab[p.id] ?? (perluDijawabLagi(p) ? t('hitung.isian.ulang', { hal }) : t('hitung.isian.baru', { hal }))]));
}

/** Jawaban sekali ketuk (Ya/Tidak tanpa isian lanjutan) langsung maju; yang berisi orang tetap terbuka sampai "Lanjut". */
function selesaiSekaliKetuk(p: Pertanyaan, daftarBaru: Pertanyaan[], lama: Kasus, baru: Kasus): boolean {
  const sesudah = daftarBaru.find(satu => satu.id === p.id);
  if (sesudah?.kurang !== null || nilaiPilihan(baru, sesudah) === nilaiPilihan(lama, p)) return false;
  return p.bentuk === 'yaTidak' || p.bentuk === 'pilih' || (p.bentuk === 'orang' && !sesudah.orang.length)
    || (p.bentuk === 'centang' && nilaiPilihan(baru, sesudah) === p.pilihan![0]![0]);
}

/** Menggulir hanya bila sasarannya belum terlihat jelas; gulir yang tidak perlu membuat ketukan berikutnya meleset. */
const BATAS_ATAS_PX = 60;
const BATAS_BAWAH_BAGIAN = 0.55;
function perlihatkan(sasaran: HTMLElement | null) {
  if (!sasaran) return;
  sasaran.focus({ preventScroll: true });
  const { top } = sasaran.getBoundingClientRect();
  if (top < BATAS_ATAS_PX || top > window.innerHeight * BATAS_BAWAH_BAGIAN) gulirKe(sasaran);
}

/** Di HP pohon ada di atas isian; saat tingginya berubah, halaman digulir sebesar itu supaya tombol yang ditekan tetap di tempatnya. */
function tahanPosisi(): (() => void) | undefined {
  const pohon = document.querySelector<HTMLElement>('.kerangka-samping');
  if (!pohon || typeof ResizeObserver === 'undefined') return undefined;
  let tinggi = pohon.offsetHeight;
  const pengamat = new ResizeObserver(() => {
    const selisih = pohon.offsetHeight - tinggi;
    tinggi = pohon.offsetHeight;
    const isian = document.querySelector('.kanvas-keluarga');
    if (selisih && isian && pohon.getBoundingClientRect().bottom <= isian.getBoundingClientRect().top) window.scrollBy({ top: selisih, behavior: 'instant' });
  });
  pengamat.observe(pohon);
  return () => pengamat.disconnect();
}
