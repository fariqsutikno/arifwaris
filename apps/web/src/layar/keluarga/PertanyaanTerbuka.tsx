// Pertanyaan yang sedang dibuka, menurut bentuknya. Menerima Kasus + Pertanyaan; menyerahkan Kasus baru lewat ubahJawaban
// (yang boleh menghapus orang) atau simpanNama. Aturan kelengkapan dan pilihan terkunci dibaca dari isian/.

import { useEffect, useId, useRef, useState } from 'react';
import type { IdOrang, KunciAhliWaris } from '@waris/engine';
import { ubahNama } from '../../checklist';
import { KETERANGAN_HUBUNGAN, LABEL_SEHARI } from '../../konten/ahliWaris';
import type { Kasus } from '../../kasus';
import { keadaanTerpilih } from '../../keadaanBaris';
import type { KunciHubungan } from '../../hubunganPohon';
import { orangDenganKunci, orangTetap, tentangKehamilan } from '../../isian/kerabat';
import { bolehKhuntsa } from '../../keadaanOrang';
import { daftarKartu, dicentang, kurangOrang, nilaiPilihan, petunjukOrang, sebutCalon, SEBUTAN_TETAP, sebutTetap, type Pertanyaan } from '../../isian/pertanyaan';
import {
  adakanTetap, alasanKehamilanPenuh, alasanKerabatPenuh, alasanPenuh, alasanTetapPenuh, aturHilang, aturKeadaan, aturTetap, aturWaktu, centang, hapusOrang,
  aturKhuntsa, tandaiKhuntsa, jawabAda, jawabAnakSiapa, jawabPilihan, lewati, tambahKerabat, tambahOrang,
} from '../../isian/perubahan';
import { kapital, pecahSebutan, perluNama, sebutan, sebutPeran, tampilkan } from '../../isian/sebutan';
import { alasanWaktu, labelBersama, waktuTerpilih, type Waktu } from '../../isian/waktuWafat';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { Tombol } from '../../ui/komponen';
import { JudulBernama, JudulOrang, Keadaan, Sebutan } from './BarisJawaban';
import { TambahDzawilArham } from './TambahDzawilArham';

interface Dasar {
  kasus: Kasus; p: Pertanyaan;
  /** Almarhum pemilik kartunya; waktu wafat dibandingkan dengan dia, juga di pertanyaan susulan. */
  mayit: IdOrang;
  tandai: boolean; disorot: IdOrang | null;
  bukaTanya: (idTanya: string) => void;
  /** `dihapus` = orang yang memang sengaja dihapus; kalau ada yang lain ikut hilang, layar bertanya dulu. */
  ubahJawaban: (kasus: Kasus, dihapus?: IdOrang) => void;
  simpanNama: (kasus: Kasus) => void;
}
interface Props extends Dasar {
  saatLanjut: () => void; labelLanjut: string;
  /** Sebab pertanyaan ini baru muncul karena jawaban lama diubah. */
  baru?: string | undefined;
}

/** Pertanyaan yang selesai dengan satu ketukan langsung menutup; sisanya menunggu "Lanjut". */
const SEKALI_KETUK = ['yaTidak', 'pilih'];

export function PertanyaanTerbuka({ saatLanjut, labelLanjut, baru, ...dasar }: Props) {
  const { kasus, p, tandai, ubahJawaban } = dasar;
  const jawaban = nilaiPilihan(kasus, p);
  const kurang = tandai ? p.kurang : null;
  const ada = p.orang.length > 0 || jawaban === 'ya';
  // Jawaban yang tidak menyentuh keluarga langsung menutup pertanyaannya.
  const simpanSampingan = (baru: Kasus) => { dasar.simpanNama(baru); saatLanjut(); };
  return (
    <div className="tanya-terbuka" id={`tanya-${p.id}`}>
      {(p.tambahan || baru) && <p className="tanda-tambahan">{p.tambahan?.sebab ?? baru}</p>}
      <h3 tabIndex={-1} id="tanya-aktif">{p.teks}</h3>
      {p.keterangan && <p className="keterangan-kartu">{p.keterangan}</p>}
      {p.bentuk === 'orang' && <AdaOrang {...dasar} />}
      {p.bentuk === 'tetap' && <DaftarTetap {...dasar} />}
      {SEKALI_KETUK.includes(p.bentuk) && <Pilihan label={p.teks} salah={kurang !== null} terpilih={jawaban} pilihan={p.pilihan!}
        terkunci={p.terkunci} saatPilih={nilai => (p.id === 'kamu' ? simpanSampingan(jawabPilihan(kasus, p, nilai)) : ubahJawaban(jawabPilihan(kasus, p, nilai)))} />}
      {p.menunggu && <button type="button" className="tautan-teks" onClick={() => simpanSampingan(lewati(kasus, p))}>{t('hitung.isian.kamu.lewati')}</button>}
      {p.bentuk === 'centang' && <Centang {...dasar} />}
      {p.bentuk === 'anakSiapa' && <AnakSiapa {...dasar} />}
      <div className="kaki-grup">
        <span className="kecil redup" role="status">{kurang && <span className="salah">{kurang}</span>}</span>
        {/* Ya/Tidak yang belum dijawab maju sendiri begitu ditekan, jadi tombolnya tidak ditampilkan dulu. */}
        {(p.bentuk === 'tetap' || p.bentuk === 'anakSiapa' || ada || !!jawaban) && <Tombol onClick={saatLanjut}>{labelLanjut}</Tombol>}
      </div>
    </div>
  );
}

function AdaOrang(props: Dasar) {
  const { kasus, p, tandai, ubahJawaban } = props;
  const jawaban = kasus.jawaban?.[p.id];
  const ada = p.orang.length > 0 || jawaban === 'ya';
  // Satu jenis dan masih kosong: "Ya" langsung menambah orangnya.
  const langsungTambah = p.kunci.length === 1 && !p.orang.length;
  const penuh = langsungTambah ? alasanPenuh(kasus, p, p.kunci[0]!) : null;
  return (
    <>
      <Pilihan label={p.teks} salah={tandai && p.kurang !== null && !ada && !jawaban} terpilih={ada ? 'ya' : jawaban}
        pilihan={[['ya', t('hitung.kanvas.ya')], ['tidak', t('hitung.kanvas.tidak')]]} terkunci={penuh ? { ya: penuh } : undefined}
        saatPilih={nilai => ubahJawaban(nilai === 'ya' && langsungTambah ? tambahOrang(kasus, p, p.kunci[0]!) : jawabAda(kasus, p, nilai === 'ya'))} />
      {ada && <DaftarOrang {...props} />}
      {ada && p.id.startsWith('dzawilArham:') && <TambahKerabat {...props} />}
    </>
  );
}

/** Perantara yang belum tercatat dicatat di pertanyaannya sendiri; dari dialognya bisa langsung ke sana. */
const PERANTARA_KOSONG: Partial<Record<KunciHubungan, { jenis: 'anak' | 'saudara' | 'jauh'; kalimat: () => string }>> = {
  cucu: { jenis: 'anak', kalimat: () => t('hitung.isian.dzawil.catat_anak') },
  cicit: { jenis: 'anak', kalimat: () => t('hitung.isian.dzawil.catat_anak') },
  keponakan: { jenis: 'saudara', kalimat: () => t('hitung.isian.dzawil.catat_saudara') },
  sepupu: { jenis: 'jauh', kalimat: () => t('hitung.isian.dzawil.catat_paman') },
};

function TambahKerabat({ kasus, p, ubahJawaban, bukaTanya }: Dasar) {
  const [penuh, setPenuh] = useState<string | null>(null);
  const petunjukKosong = (hubungan: KunciHubungan, tutup: () => void) => {
    const petunjuk = PERANTARA_KOSONG[hubungan];
    if (!petunjuk) return null;
    const tujuan = daftarKartu(kasus)[0]!.daftar.find(satu => satu.id === `${petunjuk.jenis}:${p.milik}`);
    return (
      <>
        <p className="pesan-galat">{petunjuk.kalimat()}</p>
        {tujuan && <button type="button" className="tautan-teks" onClick={() => { tutup(); bukaTanya(tujuan.id); }}>{t('hitung.isian.dzawil.buka')}</button>}
      </>
    );
  };
  return (
    <>
      <TambahDzawilArham kasus={kasus} idPusat={p.milik} petunjukKosong={petunjukKosong}
        saatSelesai={graf => { const alasan = alasanKerabatPenuh(graf); setPenuh(alasan); if (!alasan) ubahJawaban(tambahKerabat(kasus, p, graf)); }} />
      {penuh && <p className="kecil salah" role="status">{penuh}</p>}
    </>
  );
}

function Centang({ kasus, p, tandai, ubahJawaban }: Dasar) {
  const idPetunjuk = useId();
  const jawaban = nilaiPilihan(kasus, p);
  const terpilih = dicentang(kasus, p);
  const kehamilan = tentangKehamilan(p.id);
  const judul = p.id.startsWith('agama:') ? t('hitung.isian.centang.bukan_islam') : kehamilan ? t('hitung.isian.centang.hamil') : t('hitung.isian.centang.siapa');
  // Janin baru bisa ditolak batas jumlah orang; sebabnya ditulis, supaya centang tidak terasa diam.
  const penuh = kehamilan ? p.calon!.filter(id => !terpilih.includes(id)).map(id => alasanKehamilanPenuh(kasus, id)).find(Boolean) : null;
  return (
    <>
      <Pilihan label={p.teks} salah={tandai && p.kurang !== null && !jawaban} terpilih={jawaban} pilihan={p.pilihan!} saatPilih={nilai => ubahJawaban(jawabPilihan(kasus, p, nilai))} />
      {jawaban === p.pilihan![1]![0] && (
        <ul className="centang-anak" aria-label={judul}>
          <li><b>{judul}</b></li>
          {p.calon!.map(id => <li key={id}><label>
            <input type="checkbox" aria-describedby={p.petunjuk?.[id] ? `${idPetunjuk}-${id}` : undefined} checked={terpilih.includes(id)} onChange={e => ubahJawaban(centang(kasus, p, id, e.target.checked))} />{sebutCalon(kasus, p, id)}
          </label>{p.petunjuk?.[id] && <small id={`${idPetunjuk}-${id}`}>{p.petunjuk[id]}</small>}</li>)}
        </ul>
      )}
      {penuh && jawaban === 'ada' && <p className="kecil salah" role="status">{penuh}</p>}
    </>
  );
}

function AnakSiapa({ kasus, p, tandai, ubahJawaban }: Dasar) {
  const { ya, bukan, label } = p.pilihanAnak!;
  return (
    <>{p.calon!.map(id => {
      const terpilih = kasus.jawaban?.[`anakSiapa:${p.milik}:${id}`];
      const salah = tandai && p.kurang !== null && !terpilih;
      return (
        <div role="group" aria-label={kapital(sebutan(kasus, id))} className={salah ? 'orang kurang' : 'orang'} key={id} {...(salah ? { 'aria-invalid': true } : {})}><div className="kol-orang">
          <JudulOrang {...tampilkan(kasus, id)} />
          <Pilihan kelas="seg" label={label[id]!} terpilih={terpilih} pilihan={[['ya', ya], ['tidak', bukan]]}
            saatPilih={nilai => ubahJawaban(jawabAnakSiapa(kasus, p, id, nilai === 'ya'))} />
        </div></div>
      );
    })}</>
  );
}

/** Pilihan terkunci tetap tampil; alasannya terbaca pembaca layar sejak awal dan muncul di layar begitu ditekan. */
function Pilihan({ label, pilihan, terpilih, saatPilih, salah, kelas = 'ya-tidak', terkunci = {} }: {
  label: string; pilihan: Array<[string, string]>; terpilih: string | undefined; saatPilih: (nilai: string) => void; salah?: boolean; kelas?: string;
  terkunci?: Partial<Record<string, string>> | undefined;
}) {
  const id = useId();
  const [ditekan, setDitekan] = useState<string | null>(null);
  const alasan = [...new Set(Object.values(terkunci) as string[])];
  return <>
    <div className={kelas} role="radiogroup" aria-label={label} {...(salah ? { 'aria-invalid': true } : {})}>
      {pilihan.map(([nilai, teks]) => {
        const kunci = terkunci[nilai];
        return <button key={nilai} type="button" role="radio" aria-checked={terpilih === nilai}
          {...(kunci ? { 'aria-disabled': true, 'aria-describedby': `${id}-${alasan.indexOf(kunci)}` } : {})}
          onClick={() => { setDitekan(kunci ?? null); if (!kunci) saatPilih(nilai); }}>{teks}</button>;
      })}
    </div>
    {alasan.map((satu, nomor) => <p key={satu} id={`${id}-${nomor}`} className="hanya-pembaca">{satu}</p>)}
    {/* Wadahnya sudah ada sebelum ditekan, supaya isinya yang baru diumumkan. */}
    {alasan.length > 0 && <p className="alasan-kunci salah" role="status">{ditekan && alasan.includes(ditekan) ? ditekan : ''}</p>}
  </>;
}

// ─── Daftar orang dan orang tetap ─────────────────────────────────────────────

/** `kunci` baris orang tetap = perannya, karena orangnya baru ada di graf sesudah dijawab. */
interface Baris { kunci: string; id: IdOrang | undefined }

/** Hanya satu orang yang terbuka: yang dipilih lewat Isi/Ubah, atau yang pertama belum lengkap. Begitu lengkap ia menyusut sendiri. */
function useBarisTerbuka({ kasus, p, disorot, ubahJawaban }: Dasar, daftar: Baris[]) {
  const [dipilih, setDipilih] = useState<string | null>(null);
  const lengkap = (satu: Baris) => !!satu.id && kurangOrang(kasus, satu.id) === null;
  const terbuka = daftar.find(satu => satu.kunci === dipilih)?.kunci ?? daftar.find(satu => !lengkap(satu))?.kunci ?? null;
  useEffect(() => { if (disorot) setDipilih(daftar.find(satu => satu.id === disorot)?.kunci ?? null); }, [disorot]);
  // Tombol yang barusan ditekan ikut hilang saat barisnya menyusut; fokus papan ketik dipindah ke baris berikutnya.
  const sudahTampil = useRef(false);
  useEffect(() => {
    if (sudahTampil.current && document.activeElement === document.body) {
      document.querySelector<HTMLElement>('.tanya-terbuka .orang.isi-terbuka, .tanya-terbuka .kaki-grup button')?.focus({ preventScroll: true });
    }
    sudahTampil.current = true;
  }, [terbuka]);
  return (satu: Baris) => ({
    terbuka: satu.kunci === terbuka,
    saatBuka: () => setDipilih(satu.kunci),
    /** Jawaban keadaan: baris tetap terbuka selama masih ada susulannya (kapan wafat, hilang atau tidak). */
    jawab: (baru: Kasus) => {
      const id = satu.id ?? orangTetap(baru, p.milik, satu.kunci as KunciAhliWaris);
      setDipilih(id && kurangOrang(baru, id) === null ? null : satu.kunci);
      ubahJawaban(baru);
    },
  });
}

function DaftarTetap(props: Dasar) {
  const { kasus, p, disorot } = props;
  const daftar = p.kunci.map(kunci => ({ kunci, id: orangTetap(kasus, p.milik, kunci) }));
  const sifat = useBarisTerbuka(props, daftar);
  return <>{daftar.map(satu => <BarisOrang key={satu.kunci} {...props} {...satu} {...sifat(satu)} disorot={!!satu.id && disorot === satu.id} />)}</>;
}

function DaftarOrang(props: Dasar) {
  const { kasus, p, disorot, ubahJawaban } = props;
  // Khuntsa tidak dihitung di kelompok laki-laki atau perempuan [R13-9]; barisnya di bawah.
  const sejenis = (kunci: KunciAhliWaris) => p.orang.filter(id => !kasus.graf.orang[id]!.khuntsa && orangDenganKunci(kasus, p.milik, kunci).includes(id));
  const urutanTampil = [...new Set([...p.kunci.flatMap(sejenis), ...p.orang])];
  const sifat = useBarisTerbuka(props, urutanTampil.map(id => ({ kunci: id, id })));
  const tanpaJenis = p.orang.filter(id => !p.kunci.some(kunci => sejenis(kunci).includes(id)));
  const baris = (id: IdOrang, kunci: KunciAhliWaris) =>
    <BarisOrang key={id} {...props} kunci={kunci} id={id} {...sifat({ kunci: id, id })} disorot={disorot === id} bisaHapus />;
  return (
    <>
      {p.kunci.map(kunci => {
        const orang = sejenis(kunci);
        const label = LABEL_SEHARI[kunci]!;
        const penuh = alasanPenuh(kasus, p, kunci);
        const satuJenis = p.kunci.length === 1;
        const keterangan = KETERANGAN_HUBUNGAN[kunci];
        const kosongTerakhir = [...orang].reverse().find(id => keadaanTerpilih(kasus, id) === null && !kasus.graf.orang[id]!.nama);
        return (
          <div className="kelompok-peran" key={kunci}>
            {/* Suami cukup satu: tidak ada penghitung. */}
            {kunci !== 'SUAMI' && <div className="penghitung">
              <div className="hitung-label hitung-lebar">
                <span className="nama-kontrol">{satuJenis ? t('hitung.isian.hitung.berapa_istri') : label}{keterangan && !satuJenis && <small>{keterangan}</small>}</span>
                <span className="hitung" role="group" aria-label={t('hitung.isian.hitung.jumlah', { jenis: label })}>
                  {/* "−" hanya membuang yang belum diisi; yang sudah diisi dihapus dari barisnya sendiri. */}
                  <button type="button" aria-label={t('hitung.isian.hitung.kurangi', { jenis: label })} {...(kosongTerakhir ? {} : { hidden: true })}
                    onClick={() => kosongTerakhir && ubahJawaban(hapusOrang(kasus, p, kosongTerakhir), kosongTerakhir)}>−</button>
                  <b aria-live="polite">{orang.length}</b>
                  <button type="button" aria-label={t('hitung.isian.hitung.tambah', { jenis: label })} {...(penuh ? { 'aria-disabled': true, 'aria-describedby': `penuh-${p.id}-${kunci}` } : {})}
                    onClick={() => ubahJawaban(tambahOrang(kasus, p, kunci))}>+</button>
                </span>
              </div>
              {penuh && <p className="kecil redup" id={`penuh-${p.id}-${kunci}`}>{penuh}</p>}
              {p.tidakDapat?.[kunci] && <p className="kecil redup" role="status">{p.tidakDapat[kunci]}</p>}
            </div>}
            {orang.map(id => baris(id, kunci))}
          </div>
        );
      })}
      {tanpaJenis.map(id => baris(id, p.kunci[0]!))}
    </>
  );
}

type KeadaanDipilih = 'hidup' | 'wafat' | 'belumTahu';
interface PropsBaris extends Omit<Dasar, 'disorot'> {
  kunci: string; id: IdOrang | undefined; terbuka: boolean; saatBuka: () => void; jawab: (kasus: Kasus) => void; disorot: boolean; bisaHapus?: boolean;
}

function BarisOrang(props: PropsBaris) {
  const { kasus, p, mayit, tandai, id, disorot, terbuka, saatBuka, bisaHapus = false, ubahJawaban, simpanNama } = props;
  const kunci = props.kunci as KunciAhliWaris;
  const orang = id ? kasus.graf.orang[id] : undefined;
  const peran = SEBUTAN_TETAP[kunci] && p.bentuk === 'tetap' ? sebutTetap(kasus, p.milik, kunci) : orang ? sebutPeran(kasus, id!) : LABEL_SEHARI[kunci]!;
  const siapa = orang?.nama || peran;
  const belum = id ? kurangOrang(kasus, id) : 'keadaan';
  const kurang = tandai && belum ? petunjukOrang(kasus, belum, id, mayit) : null;
  const penuh = !id && p.bentuk === 'tetap' ? alasanTetapPenuh(kasus, p, kunci) : null;
  const isiNama = (nama: string) => {
    const [adanya, idnya] = id ? [kasus, id] as const : adakanTetap(kasus, p, kunci);
    // Menamai posisi kosong menambah orang, jadi diperlakukan seperti perubahan jawaban.
    if (idnya) (id ? simpanNama : ubahJawaban)({ ...adanya, graf: ubahNama(adanya.graf, idnya, nama) });
  };
  const [sebutanPendek, asal] = pecahSebutan(peran);
  const judul = orang?.nama || sebutanPendek;
  const hubungan = orang?.nama ? peran : asal;
  const isiJudul = <><b><Sebutan teks={judul} /></b>{hubungan && <span className="peran"><Sebutan teks={hubungan} /></span>}</>;
  return (
    <div className={`orang${terbuka ? ' isi-terbuka' : ''}${kurang ? ' kurang' : ''}${disorot ? ' sorot-baris' : ''}`} role="group" aria-label={siapa} tabIndex={-1}
      {...(id ? { id: `baris-${id}` } : {})} {...(kurang ? { 'aria-invalid': true } : {})}>
      <div className="kol-orang">
        {penuh ? <div className="judul-bernama"><div className="judul">{isiJudul}</div></div>
          : <JudulBernama siapa={peran} minta={!!id && perluNama(kasus, id)} nilai={orang?.nama ?? ''} saatIsi={isiNama}>{isiJudul}</JudulBernama>}
        {terbuka && <><IsianKeadaan {...props} siapa={siapa} penuh={penuh} />{kurang && <span className="salah">{kurang}</span>}</>}
      </div>
      {/* Baris yang terbuka sudah menunjukkan keadaannya lewat pilihan di atas. */}
      {!terbuka && <Keadaan {...(belum === null ? tampilkan(kasus, id!) : { jenis: 'belumDiisi', keadaan: belum === 'keadaan' ? t('hitung.isian.keadaan.belum_diisi') : t('hitung.isian.keadaan.belum_lengkap') })} />}
      {!terbuka && <button type="button" className="aksi-teks buka-baris" onClick={saatBuka}
        aria-label={belum === null ? t('hitung.isian.baris.ubah_orang', { siapa }) : t('hitung.isian.baris.isi_orang', { siapa })}>
        {belum === null ? t('hitung.isian.baris.ubah') : t('hitung.isian.baris.isi')}</button>}
      {terbuka && bisaHapus && <button type="button" className="aksi-teks hapus" aria-label={t('hitung.isian.baris.hapus_orang', { siapa })} onClick={() => ubahJawaban(hapusOrang(kasus, p, id!), id)}>
        <Ikon nama="sampah" ukuran={15} />{t('hitung.isian.baris.hapus')}</button>}
    </div>
  );
}

/** Masih hidup / wafat / belum tahu, beserta susulannya (kapan wafat, hilang atau tidak). */
function IsianKeadaan({ kasus, p, mayit, id, jawab, siapa, penuh, ...sisa }: PropsBaris & { siapa: string; penuh: string | null }) {
  const kunci = sisa.kunci as KunciAhliWaris;
  const mentah = id ? keadaanTerpilih(kasus, id) : null;
  const terpilih = mentah === 'hilang' ? 'belumTahu' : mentah === 'khuntsa' ? 'hidup' : mentah;
  const M = sebutan(kasus, mayit);
  const waktu = id ? waktuTerpilih(kasus, id, mayit) : null;
  const khuntsa = id ? kasus.graf.orang[id]!.khuntsa : undefined;
  const pilih = (nilai: KeadaanDipilih) => jawab(p.bentuk === 'tetap' ? aturTetap(kasus, p, kunci, nilai) : aturKeadaan(kasus, p, id!, nilai));
  return (
    <>
      <Pilihan kelas="seg" label={t('hitung.isian.keadaan.tanya', { siapa })} terpilih={terpilih ?? undefined} saatPilih={nilai => pilih(nilai as KeadaanDipilih)}
        pilihan={[['hidup', t('hitung.isian.keadaan.masih_hidup')], ['wafat', t('hitung.isian.keadaan.sudah_wafat')], ['belumTahu', t('hitung.isian.keadaan.belum_tahu')]]}
        terkunci={penuh ? { hidup: penuh, wafat: penuh, belumTahu: penuh } : undefined} />
      {id && terpilih === 'wafat' && (
        <div className="kapan">
          <span className="keadaan-label">{t('hitung.isian.waktu.tanya', { siapa })}</span>
          <Pilihan kelas="seg" label={t('hitung.isian.waktu.tanya', { siapa })} terpilih={waktu ?? undefined}
            pilihan={[['sebelum', t('hitung.isian.waktu.lebih_dulu', { almarhum: M })], ['sesudah', t('hitung.isian.waktu.sesudah', { almarhum: M })],
              // Tetap tampil bila sudah terpilih, supaya mengubah jawaban "sudah dibagi" tidak menyembunyikan keadaannya.
              ...(kasus.pintu === 'sudah' || waktu === 'sesudahDibagi' ? [['sesudahDibagi', t('hitung.isian.waktu.sesudah_dibagi')] as [string, string]] : []),
              ['serentak', labelBersama('serentak')], ['tidakDiketahui', labelBersama('tidakDiketahui')]]}
            terkunci={Object.fromEntries((['sebelum', 'sesudah', 'serentak', 'tidakDiketahui'] as const).flatMap(satu => { const alasan = alasanWaktu(kasus, id, mayit, satu); return alasan ? [[satu, alasan]] : []; }))}
            saatPilih={nilai => jawab(aturWaktu(kasus, p, id, nilai as Waktu))} />
          {waktu === 'sesudahDibagi' && <p className="kecil redup">{t('hitung.isian.waktu.tetap_menerima', { siapa })}</p>}
          {/* [R13-10] dari kartu ini ia hanya bisa dibandingkan dengan pemilik kartu, bukan dengan almarhum pertama. */}
          {waktu === 'sebelum' && mayit !== kasus.graf.idPewaris && <p className="kecil redup">{t('hitung.isian.waktu.bersamaan_almarhum_pertama', { siapa })}</p>}
          {waktu === 'sesudah' && <p className="kecil redup">{t('hitung.isian.waktu.kartu_berikutnya', { siapa })}</p>}
          {(waktu === 'serentak' || waktu === 'tidakDiketahui') && <p className="kecil redup">{t('hitung.isian.waktu.tidak_saling', { almarhum: kapital(M), siapa })}</p>}
        </div>
      )}
      {id && !khuntsa && (terpilih === null || terpilih === 'hidup') && bolehKhuntsa(kasus, id) && (
        <button type="button" className="tautan-teks" onClick={() => { sisa.saatBuka(); sisa.ubahJawaban(tandaiKhuntsa(kasus, id)); }}>{t('hitung.isian.khuntsa.tautan')}</button>
      )}
      {id && khuntsa && (
        <div className="kapan">
          <p className="kecil redup">{t('hitung.isian.khuntsa.arti')}</p>
          <span className="keadaan-label">{t('hitung.isian.khuntsa.baligh', { siapa })}</span>
          <Pilihan kelas="seg" label={t('hitung.isian.khuntsa.baligh', { siapa })} terpilih={kasus.jawaban?.[`baligh:${id}`] ? undefined : khuntsa}
            pilihan={[['diharapkanJelas', t('hitung.keadaan.belum_baligh')], ['tidakDiharapkanJelas', t('hitung.keadaan.sudah_baligh_tetap')]]}
            saatPilih={nilai => { sisa.saatBuka(); sisa.ubahJawaban(aturKhuntsa(kasus, id, nilai as NonNullable<typeof khuntsa>)); }} />
          <button type="button" className="tautan-teks" onClick={() => { sisa.saatBuka(); sisa.ubahJawaban(aturKhuntsa(kasus, id, null)); }}>{t('hitung.isian.khuntsa.batal')}</button>
        </div>
      )}
      {id && terpilih === 'belumTahu' && (
        <div className="kapan">
          <span className="keadaan-label">{t('hitung.isian.hilang.tanya', { siapa })}</span>
          <Pilihan kelas="seg" label={t('hitung.isian.hilang.tanya', { siapa })} terpilih={kasus.jawaban?.[`hilang:${id}`]}
            pilihan={[['ya', t('hitung.isian.hilang.ya')], ['tidak', t('hitung.isian.hilang.tidak')]]} saatPilih={nilai => jawab(aturHilang(kasus, id, nilai === 'ya'))} />
          {kasus.jawaban?.[`hilang:${id}`] === 'tidak' && <p className="kecil redup">{t('hitung.isian.hilang.nanti')}</p>}
        </div>
      )}
    </>
  );
}
