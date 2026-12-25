// Satu baris orang di kanvas keluarga (spec kanvas 5.3): peran, nama, "Keadaannya sekarang?" (pilihan sesuai peran),
// pertanyaan lanjutan, dan Hapus. Menerima Kasus + id; semua perubahan lewat ubah() ke keadaanBaris. Aturan fikih tidak
// ada di sini. Baris yang belum lengkap menampilkan alasannya bila `tandaiKurang`, dan tanda hilang begitu isian berubah.

import { useId, useState } from 'react';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { BATAS_NAMA_HURUF } from '../../pewaris';
import { jenisDari, labelBawaan, peranDariMayit, ubahNama } from '../../checklist';
import type { Kasus } from '../../kasus';
import { LABEL_SEHARI, sebutAlmarhum } from '../../konten/ahliWaris';
import { hapusBaris, orangDenganKunci, orangYangHilang } from '../../isianBagian';
import {
  alasanBarisKurang, alasanWafatSesudahDitolak, jawabLanjutan, kelaminBisaBelumJelas, keadaanTerpilih, lanjutanDiperlukan, pilihanKeadaan, pilihKeadaan,
  tandaiBelumDiisi, type PilihanKeadaan,
} from '../../keadaanBaris';
import { calonIbuJanin, keadaanOrang, namaSingkat } from '../../keadaanOrang';
import { dampakHapus } from '../../kerabatPohon';
import { sebutanDariSaya } from '../../sebutan';
import { waktuRelatif } from '../../silsilah';
import { urutanKata } from '../../urutanKata';
import { t } from '../../terjemah';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { Ikon } from '../../ui/Ikon';
import { DialogKeadaan } from '../keadaan/DialogKeadaan';
import { PertanyaanHamil } from '../keadaan/PertanyaanHamil';
import { IsianTahun } from './IsianTahun';

interface Props {
  kasus: Kasus; id: IdOrang; /** Kosong untuk dzawil arham. */ kunci?: KunciAhliWaris; milik: IdOrang;
  ubah: (f: (k: Kasus) => Kasus) => void;
  tandaiKurang: boolean; disorot: boolean;
  /** false untuk baris tetap (Ayah, Ibu, kakek, nenek): posisinya selalu ada, hanya keadaannya yang diubah. */
  bisaHapus?: boolean;
  /** Sebutan pengganti label dari kunci peran, misalnya "Paman kandung ayah" di bagian saudara kakek. */
  sebutan?: string;
  /** Membuka kartu pertanyaan lanjutan; tanpa ini catatan hilang/cerai tanpa tautan. */
  keLanjutan?: () => void;
}

/** Kunci diksi harus literal (dicek tes diksi), jadi label tiap keadaan ditulis eksplisit. */
export const LABEL_KEADAAN: Record<PilihanKeadaan, () => string> = {
  hidup: () => t('hitung.kanvas.kd_hidup'), wafat: () => t('hitung.kanvas.kd_wafat'), belumTahu: () => t('hitung.kanvas.kd_belum_tahu'),
  hilang: () => t('hitung.kanvas.kd_hilang'), bercerai: () => t('hitung.kanvas.kd_bercerai'), khuntsa: () => t('hitung.kanvas.kd_khuntsa'),
};
const ARTI_KEADAAN: Partial<Record<PilihanKeadaan, () => string>> = {
  hidup: () => t('hitung.kanvas.arti_hidup'), wafat: () => t('hitung.kanvas.arti_wafat'), belumTahu: () => t('hitung.kanvas.arti_belum_tahu'),
  khuntsa: () => t('hitung.kanvas.arti_khuntsa'),
};
/** Peran yang hanya satu per orang (Ayah, Suami, …) tidak diberi nomor. */
const adalahPeranTunggal = (kunci: KunciAhliWaris) => jenisDari(kunci)?.maksimal === 1;

export function BarisOrang({ kasus, id, kunci, milik, ubah, tandaiKurang, disorot, bisaHapus = true, sebutan, keLanjutan }: Props) {
  const idLabel = useId();
  const [akanHapus, setAkanHapus] = useState(false);
  const orang = kasus.graf.orang[id];
  if (!orang) return null;
  // Pewaris ikut tercatat sebagai anak orang tuanya yang wafat sesudah; jangan tampil sebagai orang lain yang bisa diubah atau dihapus (LAB-061).
  if (id === kasus.graf.idPewaris) {
    return <div className="orang" id={`baris-${id}`} data-baris-orang={id} role="group" aria-label={t('hitung.kanvas.almarhum_sendiri')} tabIndex={-1}>
      <div className="kol-orang"><span className="peran">{orang.nama ? `${orang.nama} · ` : ''}{t('hitung.kanvas.almarhum_sendiri')}</span></div>
    </div>;
  }

  const peran = labelPeran(kasus, id, kunci, milik, sebutan);
  const sebutanMu = sebutanDariSaya(kasus, id);
  const terpilih = keadaanTerpilih(kasus, id);
  // [R13-1] hanya calon ibu janin yang ditanya hamil; ditanya di kartunya sendiri supaya kalimatnya menyebut orangnya.
  const calonHamil = terpilih === 'hidup' && orang.jenisKelamin === 'P' && calonIbuJanin(kasus, milik).some(calon => calon.idIbu === id);
  const diaturDiLanjutan = (terpilih === 'hilang' || terpilih === 'bercerai') && lanjutanDiperlukan(kasus, id) === null;
  const alasan = tandaiKurang ? alasanBarisKurang(kasus, id, milik) : null;
  const pilih = (nilai: PilihanKeadaan) => ubah(k => pilihKeadaan(k, id, nilai, milik));
  const ikutTerhapus = akanHapus ? orangYangHilang(kasus, hapusBaris(kasus, id)).filter(lain => lain !== id) : [];
  const dampak = dampakHapus(kasus.graf, id);
  // Peran bernomor: menghapus satu menggeser nomor yang di bawahnya (Istri 3 jadi Istri 2); disebut di dialog, tidak diam-diam (LAB-065).
  const kembar = !kunci || adalahPeranTunggal(kunci) ? [] : orangDenganKunci(kasus, milik, kunci);
  const urutanDiBawah = kembar.indexOf(id) >= 0 ? kembar.slice(kembar.indexOf(id) + 1).map((_, j) => kembar.indexOf(id) + 2 + j) : [];
  const nomorBergeser = urutanDiBawah.length > 0
    ? t('hitung.kanvas.nomor_bergeser', { dasar: peran.replace(/ \d+$/, ''), lama: urutanDiBawah.join(' dan '), baru: urutanDiBawah.map(nomor => nomor - 1).join(' dan ') }) : null;
  const nama = orang.nama || peran;
  // Baris yang belum diisi apa pun dan tidak menarik orang lain ikut terhapus: langsung dihapus, tanpa dialog (LAB-020).
  const barisKosong = !orang.nama && terpilih === null && !dampak.menjadiPenghubung && orangYangHilang(kasus, hapusBaris(kasus, id)).every(lain => lain === id);

  return (
    <div className={`orang${alasan ? ' kurang' : ''}${disorot ? ' sorot-baris' : ''}`} id={`baris-${id}`} data-baris-orang={id}
      role="group" aria-label={peran} tabIndex={-1} {...(alasan ? { 'aria-invalid': true, 'aria-describedby': `${idLabel}-salah` } : {})}>
      <div className="kol-orang">
        <span className="peran">{peran}{sebutanMu && ` · ${sebutanMu}`}{kasus.saya === id && <span className="lencana-kamu">{t('hitung.kanvas.lencana_kamu')}</span>}</span>
        <input className="nama-isi" maxLength={BATAS_NAMA_HURUF} value={orang.nama ?? ''} placeholder={peran} aria-label={t('hitung.nama_label', { label: peran })}
          onChange={event => ubah(k => ({ ...k, graf: ubahNama(k.graf, id, event.target.value) }))}
          onBlur={event => { if (event.target.value !== event.target.value.trim()) ubah(k => ({ ...k, graf: ubahNama(k.graf, id, event.target.value.trim()) })); }} />
        <span className="keadaan-label" id={idLabel}>{t('hitung.kanvas.keadaan_tanya')}</span>
        <div className="seg" role="radiogroup" aria-labelledby={idLabel}>
          {pilihanKeadaan(kunci).map(nilai => (
            <button key={nilai} type="button" role="radio" aria-checked={terpilih === nilai || (nilai === 'hidup' && terpilih === 'khuntsa')} onClick={() => pilih(nilai)}>
              {LABEL_KEADAAN[nilai]()}
            </button>
          ))}
        </div>
        {/* LAB-024: kelamin pertanyaan sendiri, terpisah dari hidup/wafat; hanya untuk peran yang bisa khuntsa [R13-9]. */}
        {kelaminBisaBelumJelas(kunci) && (terpilih === 'hidup' || terpilih === 'khuntsa') && <>
          <PilihanSegmen label={t('hitung.kanvas.kelamin_tanya')} terpilih={terpilih === 'khuntsa' ? 'belumJelas' : 'jelas'}
            pilihan={[['jelas', orang.jenisKelamin === 'P' ? t('hitung.kanvas.kelamin_pr') : t('hitung.kanvas.kelamin_lk')], ['belumJelas', t('hitung.kanvas.kelamin_belum_jelas')]]}
            saatPilih={nilai => pilih(nilai === 'belumJelas' ? 'khuntsa' : 'hidup')} />
          <p className="kecil redup">{t('hitung.kanvas.kelamin_belum_jelas_alasan')}</p>
        </>}
        {diaturDiLanjutan
          ? <p className="kecil redup">{terpilih === 'hilang' ? t('hitung.kanvas.ditandai_hilang') : t('hitung.kanvas.ditandai_cerai')}{' '}
            {keLanjutan && <button type="button" className="tautan" onClick={keLanjutan}>{t('hitung.kanvas.ubah_di_lanjutan')}</button>}</p>
          : <LanjutanBaris kasus={kasus} id={id} milik={milik} terpilih={terpilih} ubah={ubah} />}
        {calonHamil && <PertanyaanHamil kasus={kasus} idMayit={milik} ubah={ubah} kartu={id} />}
        {alasan && <span className="salah" id={`${idLabel}-salah`}>{alasan}</span>}
      </div>
      {bisaHapus && (
        <button type="button" className="aksi-teks hapus" aria-label={t('hitung.hapus_judul', { judul: nama })} onClick={() => (barisKosong ? ubah(k => hapusBaris(k, id)) : setAkanHapus(true))}>
          <Ikon nama="sampah" ukuran={15} />{t('umum.hapus')}
        </button>
      )}
      {akanHapus && (
        <DialogKonfirmasi bahaya judul={t('hitung.pohon.hapus_judul', { nama })} labelLanjut={t('hitung.pohon.hapus')} labelBatal={t('umum.batal')}
          saatBatal={() => setAkanHapus(false)} saatLanjut={() => { setAkanHapus(false); ubah(k => hapusBaris(k, id)); }}>
          <p>{dampak.menjadiPenghubung ? t('hitung.pohon.hapus_penghubung', { nama }) : t('hitung.pohon.hapus_biasa', { nama })}</p>
          {nomorBergeser && <p>{nomorBergeser}</p>}
          {ikutTerhapus.length > 0 && <p>{t('hitung.kanvas.konfirmasi_tidak_isi', { nama: ikutTerhapus.map(lain => namaSingkat(kasus, lain)).join(', ') })}</p>}
        </DialogKonfirmasi>
      )}
    </div>
  );
}

/** "Ayah", "Anak laki-laki"; dari sisi `milik` (almarhumah bila perempuan). */
export const namaPeran = (kasus: Kasus, kunci: KunciAhliWaris, milik: IdOrang): string =>
  sebutAlmarhum(LABEL_SEHARI[kunci] ?? jenisDari(kunci)?.label ?? kunci, kasus.graf.orang[milik]?.jenisKelamin ?? 'L');

/**
 * "Anak laki-laki kedua" bila perannya bisa lebih dari satu; urutannya menurut posisi di bagian. Keturunan orang lain selain pemilik harta
 * disebut menurut hubungannya ke pemilik ("Cucu laki-laki pertama"), sama dengan pohon, supaya tidak bertabrakan dengan anak pemilik.
 */
export function labelPeran(kasus: Kasus, id: IdOrang, kunci: KunciAhliWaris | undefined, milik: IdOrang, sebutan?: string): string {
  const { idPewaris } = kasus.graf;
  if (!sebutan && milik !== idPewaris && peranDariMayit(kasus.graf, idPewaris, id)) return labelBawaan(kasus.graf, idPewaris, id);
  if (!kunci) return labelBawaan(kasus.graf, milik, id);
  const dasar = sebutan ?? namaPeran(kasus, kunci, milik);
  // Nomor hanya bila ada dua atau lebih dengan peran yang sama; satu-satunya anak perempuan tetap "Anak perempuan", sama dengan pohon dan Hasil (LAB-104).
  const sepeken = orangDenganKunci(kasus, milik, kunci);
  return adalahPeranTunggal(kunci) || sepeken.length < 2 ? dasar : `${dasar} ${urutanKata(sepeken.indexOf(id), sepeken.length)}`;
}

type Segmen = Array<[string, string]>;

function PilihanSegmen({ label, pilihan, terpilih, saatPilih }: { label: string; pilihan: Segmen; terpilih: string | null; saatPilih: (nilai: string) => void }) {
  const idLabel = useId();
  return (
    <>
      <span className="keadaan-label" id={idLabel}>{label}</span>
      <div className="seg" role="radiogroup" aria-labelledby={idLabel}>
        {pilihan.map(([nilai, teks]) => (
          <button key={nilai} type="button" role="radio" aria-checked={terpilih === nilai} onClick={() => saatPilih(nilai)}>{teks}</button>
        ))}
      </div>
    </>
  );
}

/** Satu pertanyaan lanjutan per keadaan (spec 5.3); jawabannya diterapkan keadaanBaris lewat jawabLanjutan. */
export function LanjutanBaris({ kasus, id, milik, terpilih, ubah }: {
  kasus: Kasus; id: IdOrang; milik: IdOrang; terpilih: PilihanKeadaan | null; ubah: (f: (k: Kasus) => Kasus) => void;
}) {
  const rel = namaSingkat(kasus, milik);
  const menunggu = lanjutanDiperlukan(kasus, id) !== null;
  const nikah = kasus.graf.pernikahan.find(satu => satu.idSuami === id || satu.idIstri === id);
  const jawab = (jawaban: Parameters<typeof jawabLanjutan>[3]) => ubah(k => jawabLanjutan(k, id, milik, jawaban));
  switch (terpilih) {
    case 'wafat': return <KapanWafat kasus={kasus} id={id} milik={milik} rel={rel} menunggu={menunggu} jawab={jawab} ubahKasus={ubah} />;
    case 'belumTahu': return <p className="kecil redup">{t('hitung.kanvas.belum_tahu_catatan')}</p>;
    case 'hilang': return <PilihanSegmen label={t('hitung.kanvas.putusan_tanya')} terpilih={menunggu ? null : 'belum'}
      pilihan={[['belum', t('hitung.kanvas.belum_ada')], ['sudah', t('hitung.kanvas.sudah_ada')]]}
      saatPilih={nilai => jawab({ jenis: 'putusan', ada: nilai === 'sudah' })} />;
    case 'bercerai': return <PilihanSegmen label={t('hitung.kanvas.iddah_tanya', { rel })}
      terpilih={nikah?.status === 'talakBain' ? 'sudah' : menunggu ? null : 'belum'}
      pilihan={[['belum', t('hitung.kanvas.belum_selesai')], ['sudah', t('hitung.kanvas.sudah_selesai')]]}
      saatPilih={nilai => jawab({ jenis: 'iddah', selesai: nilai === 'sudah' })} />;
    // [R13-9] [SYF] tidak mengubah hasil; jawaban hanya dipakai [HNB] (sekunder, Lahim), jadi tidak wajib dan alasannya disebut.
    case 'khuntsa': return <>
      <PilihanSegmen label={t('hitung.kanvas.baligh_tanya')}
        terpilih={kasus.graf.orang[id]?.khuntsa === 'tidakDiharapkanJelas' ? 'sudah' : menunggu ? null : 'belum'}
        pilihan={[['belum', t('hitung.kanvas.belum')], ['sudah', t('hitung.kanvas.sudah')]]}
        saatPilih={nilai => jawab({ jenis: 'baligh', sudah: nilai === 'sudah' })} />
      <p className="kecil redup">{t('hitung.kanvas.baligh_alasan')}</p>
    </>;
    default: return null;
  }
}

function KapanWafat({ kasus, id, milik, rel, menunggu, jawab, ubahKasus }: {
  kasus: Kasus; id: IdOrang; milik: IdOrang; rel: string; menunggu: boolean;
  jawab: (jawaban: Parameters<typeof jawabLanjutan>[3]) => void; ubahKasus: (f: (k: Kasus) => Kasus) => void;
}) {
  const tahunMilik = kasus.waktu?.[milik]?.wafat?.tahun;
  const otomatis = waktuRelatif(kasus, id, milik);
  const keadaan = keadaanOrang(kasus, id);
  const sesudah = keadaan === 'wafatSesudah';
  const [dialogBersamaan, setDialogBersamaan] = useState(false);
  const alasanDitolak = alasanWafatSesudahDitolak(kasus, id, milik);
  const [tahunDibuka, setTahunDibuka] = useState(false);
  const tahunTerbuka = tahunDibuka || !!kasus.waktu?.[id]?.wafat;
  // Satu cara menjawab pada satu waktu: bila dua tahun sudah menentukan, pilihan lebih dulu/sesudah tidak ditampilkan.
  return (
    <div className="kapan">
      {otomatis
        ? <span className="kecil redup">{otomatis === 'sebelum'
          ? t('hitung.kanvas.berarti_sebelum', { rel, tahun: tahunMilik! }) : t('hitung.kanvas.berarti_sesudah', { rel, tahun: tahunMilik! })}
          {alasanDitolak && <> {alasanDitolak}</>}</span>
        : <PilihanSegmen label={t('hitung.kanvas.waktu_tanya_rel_kosong', { rel })}
          terpilih={keadaan === 'bersamaan' ? 'bersamaan' : menunggu ? null : sesudah ? 'sesudah' : 'sebelum'}
          pilihan={[['sebelum', t('hitung.kanvas.sebelum')], ['sesudah', t('hitung.kanvas.sesudah')], ['bersamaan', t('hitung.kanvas.bersamaan')]]}
          saatPilih={nilai => (nilai === 'bersamaan' ? setDialogBersamaan(true) : jawab({ jenis: 'wafat', waktu: nilai === 'sesudah' ? 'sesudah' : 'sebelum' }))} />}
      {keadaan === 'bersamaan' && <p className="kecil redup">{t('hitung.kanvas.bersamaan_alasan')}</p>}
      {/* [R13-10] 13d: alur gharqa yang sama dengan dialog keadaan (serentak / lupa / tidak diketahui, lalu harta orang itu). */}
      {dialogBersamaan && <DialogKeadaan kasus={kasus} idOrang={id} mulaiDi="serentak" saatBatal={() => setDialogBersamaan(false)}
        saatSelesai={baru => { setDialogBersamaan(false); ubahKasus(() => tandaiBelumDiisi(baru, id, false)); }} />}
      {tahunTerbuka
        ? <IsianTahun label={t('hitung.kanvas.tahun_wafatnya')} contoh={t('hitung.kanvas.tahun_kalau_ingat')} nilai={kasus.waktu?.[id]?.wafat}
          fokus={tahunDibuka} saatUbah={tahun => jawab({ jenis: 'wafat', tahun: tahun ?? null })} />
        : <button type="button" className="tautan" onClick={() => setTahunDibuka(true)}>{t('hitung.kanvas.ingat_tahun')}</button>}
    </div>
  );
}

/** Satu Details per bagian: hanya pilihan yang benar-benar tampil di baris-barisnya, satu baris per pilihan. */
export function BingungMemilih({ daftarKunci }: { daftarKunci: KunciAhliWaris[] }) {
  if (daftarKunci.length === 0) return null;
  const pilihan = [...new Set(daftarKunci.flatMap(pilihanKeadaan))];
  return (
    <details className="rinci">
      <summary><Ikon nama="kembali" ukuran={14} />{t('hitung.kanvas.bingung')}</summary>
      <div>{pilihan.map(nilai => <span key={nilai}><b>{LABEL_KEADAAN[nilai]()}</b>: {ARTI_KEADAAN[nilai]?.()}</span>)}</div>
    </details>
  );
}
