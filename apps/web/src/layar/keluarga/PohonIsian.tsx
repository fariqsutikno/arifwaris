// Pohon di samping isian. Menerima Kasus + almarhum yang kartunya terbuka; memutuskan isi dan warna tiap kotak
// menurut harta yang dipilih, legendanya, dan tooltip orang. Gambarnya PohonKeluarga.

import { useMemo, useState, type KeyboardEvent } from 'react';
import { orangDalamKejadian, type IdOrang } from '@waris/engine';
import { buatSebutSimpul } from '../../checklist';
import type { Kasus } from '../../kasus';
import { daftarPemilikHarta, keadaanOrang } from '../../keadaanDasar';
import { belumAdaSaatWafat, hasilTiapHarta, kartuLengkap, penerimaHarta } from '../../isian/pembagian';
import { ibuJaninTakTercatat, sudahWafatSaat } from '../../isian/kerabat';
import { jelaskanOrang } from '../../isian/penjelasan';
import { daftarKartu } from '../../isian/pertanyaan';
import { kapital, KEADAAN_RINGKAS, pecahSebutan, sebutan, sebutPeran, type Teks } from '../../isian/sebutan';
import { t } from '../../terjemah';
import { Ikon } from '../../ui/Ikon';
import { Sebutan } from './BarisJawaban';
import { PohonKeluarga, type IsiKotak } from './PohonKeluarga';

type Warna = 'almarhum' | 'dapat' | 'tidak-dapat' | 'tidak-mendapat' | 'belum-pasti' | 'wafat' | 'belum';
/** `pasti` = kartu harta yang dipilih sudah lengkap; sebelum itu yang belum mendapat masih bisa mendapat. */
const LEGENDA: Record<Warna, (pasti: boolean) => string> = {
  almarhum: () => t('hitung.isian.pohon.pemilik_harta'),
  dapat: pasti => (pasti ? t('hitung.isian.hasil.mendapat') : t('hitung.isian.hasil.sementara_mendapat')),
  'tidak-dapat': pasti => (pasti ? t('hitung.tidak_mendapat_bagian') : t('hitung.isian.keadaan.masih_hidup')),
  'tidak-mendapat': () => t('hitung.tidak_mendapat_bagian'),
  'belum-pasti': () => t('hitung.isian.pohon.belum_pasti'), wafat: () => t('hitung.isian.keadaan.sudah_wafat'), belum: () => t('hitung.isian.pohon.belum_lengkap'),
};

/** Tanpa saatPilih (panel Periksa) kotaknya bukan tombol. */
interface Props { kasus: Kasus; sedangDiisi: IdOrang; saatPilih?: (id: IdOrang) => void }

export function PohonIsian({ kasus, sedangDiisi, saatPilih }: Props) {
  const almarhum = daftarPemilikHarta(kasus);
  // Pilihan sendiri berlaku sampai pengguna pindah mengisi kartu lain.
  const [pilihan, setPilihan] = useState<{ saatMengisi: IdOrang; harta: IdOrang } | null>(null);
  if (pilihan && pilihan.saatMengisi !== sedangDiisi) setPilihan(null);
  const harta = pilihan && almarhum.includes(pilihan.harta) ? pilihan.harta
    : almarhum.includes(sedangDiisi) ? sedangDiisi : kasus.graf.idPewaris;
  const { isi, warna, pasti, penerima } = useMemo(() => bacaOrang(kasus, harta), [kasus, harta]);
  const dilipat = useMemo(() => ({
    tetapTampil: (id: IdOrang) => daftarPemilikHarta(kasus).includes(id) || !!penerima?.has(id),
    sudahWafat: (id: IdOrang) => keadaanOrang(kasus, id) === 'wafatSebelum' && !kasus.belumDiisi?.includes(id),
    adaBelumLengkap: (id: IdOrang) => !!kasus.belumDiisi?.includes(id),
  }), [kasus, penerima]);
  if (Object.keys(kasus.graf.orang).length < 2) return null;

  const pilih = (id: IdOrang) => setPilihan({ saatMengisi: sedangDiisi, harta: id });
  // Radiogroup: satu perhentian Tab, panah kiri/kanan berpindah pilihan.
  const saatPanah = (e: KeyboardEvent<HTMLDivElement>) => {
    const arah = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!arah) return;
    e.preventDefault();
    const ke = (almarhum.indexOf(harta) + arah + almarhum.length) % almarhum.length;
    pilih(almarhum[ke]!);
    e.currentTarget.querySelectorAll<HTMLElement>('[role=radio]')[ke]!.focus();
  };
  const pilihHarta = almarhum.length > 1 && (
    <div className="pilih-harta" role="radiogroup" aria-label={t('hitung.isian.pohon.pilih_harta')} onKeyDown={saatPanah}>
      {almarhum.map(id => <button key={id} type="button" role="radio" aria-checked={harta === id} tabIndex={harta === id ? 0 : -1} onClick={() => pilih(id)}>
        {t('hitung.isian.hasil.harta', { almarhum: sebutan(kasus, id) })}</button>)}
    </div>
  );
  const legenda = (tampil: IdOrang[]) => {
    const ada = new Set(tampil.map(warna));
    return <ul className="legenda-pohon">
      {(Object.keys(LEGENDA) as Warna[]).filter(satu => ada.has(satu)).map(satu => <li key={satu}><i className={`contoh w-${satu}`} />{LEGENDA[satu](pasti)}</li>)}
      <li><i className="lambang L" aria-hidden="true">L</i>{t('hitung.laki_laki')}</li><li><i className="lambang P" aria-hidden="true">P</i>{t('hitung.perempuan')}</li>
    </ul>;
  };
  return <PohonKeluarga graf={kasus.graf} isi={isi} {...dilipat} {...(saatPilih ? { saatPilih } : {})} kepala={pilihHarta} legenda={legenda}
    tooltip={(id, bisaDiklik) => <IsiTooltip kasus={kasus} id={id} bisaDiklik={bisaDiklik} />} />;
}

/** Isi kotak tiap orang saat harta `mayit` dibagi: nama besar, hubungannya di bawah, lalu keadaannya. */
function bacaOrang(kasus: Kasus, mayit: IdOrang): { isi: (id: IdOrang) => IsiKotak; warna: (id: IdOrang) => Warna; pasti: boolean; penerima: Set<IdOrang> | null } {
  const { graf } = kasus;
  const penerima = penerimaHarta(kasus, mayit);
  const urutan = [graf.idPewaris, ...orangDalamKejadian(kasus.urutanWafat)];
  const ditanya = new Set(daftarKartu(kasus).flatMap(kartu => kartu.daftar.flatMap(p => p.orang)));
  // Sebutan biasa menambahkan "(sudah wafat)" pada penghubung, padahal keadaannya belum ditanyakan.
  const sebutPenghubung = buatSebutSimpul({ ...graf, orang: Object.fromEntries(Object.entries(graf.orang).map(([id, { nama: _nama, ...orang }]) => [id, orang])) });
  const wafatSaatIni = sudahWafatSaat(kasus, mayit);
  const sudahWafat = (id: IdOrang) => (urutan.includes(id) ? !penerima || wafatSaatIni.has(id)
    : ['wafatSebelum', 'bersamaan'].includes(keadaanOrang(kasus, id)));
  const pasti = !!penerima && kartuLengkap(kasus, mayit);
  const belumAda = new Set(belumAdaSaatWafat(kasus, mayit));
  const warna = (id: IdOrang): Warna => {
    if (id === mayit) return 'almarhum';
    if (ibuJaninTakTercatat(kasus, id)) return 'tidak-dapat';
    if (graf.orang[id]!.penghubung || kasus.belumDiisi?.includes(id)) return 'belum';
    if (sudahWafat(id)) return 'wafat';
    if (penerima?.has(id)) return 'dapat';
    // Saat belum pasti, kotak putih berarti "masih hidup"; yang berikut butuh keterangan lain.
    if (!pasti && belumAda.has(id)) return 'tidak-mendapat';
    if (belumAda.has(id)) return 'tidak-dapat';
    if (!pasti && keadaanOrang(kasus, id) === 'wafatSesudahDibagi') return 'wafat';
    return belumPasti(id) ? 'belum-pasti' : 'tidak-dapat';
  };
  const belumPasti = (id: IdOrang) => graf.orang[id]!.statusHidup === 'dalamKandungan' || ['hilang', 'belumTahu'].includes(keadaanOrang(kasus, id));
  const keadaan = (id: IdOrang) => {
    const { penghubung, statusHidup } = graf.orang[id]!;
    if (id === graf.idPewaris || ibuJaninTakTercatat(kasus, id)) return '';
    if (penghubung) return t('hitung.isian.keadaan.belum_diisi');
    if (kasus.belumDiisi?.includes(id)) return t('hitung.isian.keadaan.belum_lengkap');
    if (statusHidup === 'dalamKandungan') return t('hitung.isian.pohon.dalam_kandungan');
    const ringkas = KEADAAN_RINGKAS[keadaanOrang(kasus, id)];
    // Di pohon, warna kotak sudah mengatakan orangnya masih hidup.
    return ringkas === t('hitung.penutup.status_hidup') ? '' : ringkas;
  };
  const baca = (id: IdOrang): IsiKotak => {
    const { nama, penghubung } = graf.orang[id]!;
    const peran = penghubung && !ibuJaninTakTercatat(kasus, id) ? kapital(sebutPenghubung(id)) : sebutPeran(kasus, id);
    const [judul, asal] = pecahSebutan(peran);
    return { warna: warna(id), judul: nama || judul, hubungan: nama ? (peran === nama ? '' : peran) : asal, keadaan: keadaan(id),
      ...(ditanya.has(id) ? { label: t('hitung.isian.pohon.ke_isian', { nama: sebutan(kasus, id) }) } : {}) };
  };
  const tersimpan = new Map<IdOrang, IsiKotak>();
  const isi = (id: IdOrang) => {
    const ada = tersimpan.get(id) ?? baca(id);
    tersimpan.set(id, ada);
    return ada;
  };
  return { isi, warna, pasti, penerima };
}

/** Siapa dia dan keadaannya, lalu hasilnya per harta. */
function IsiTooltip({ kasus, id, bisaDiklik }: { kasus: Kasus; id: IdOrang; bisaDiklik: boolean }) {
  const penjelasan = useMemo(() => jelaskanOrang(kasus, id), [kasus, id]);
  const harta = useMemo(() => hasilTiapHarta(kasus, id), [kasus, id]);
  if (!penjelasan) return null;
  const { judul, baris, bisaDiubah, adaKosong } = penjelasan;
  const tulis = (teks: Teks) => teks.map((satu, nomor) => (typeof satu === 'string' ? <Sebutan key={nomor} teks={satu} />
    : <span key={nomor} className="sebut" data-jk={kasus.graf.orang[satu.orang]!.jenisKelamin}><Sebutan teks={sebutan(kasus, satu.orang)} /></span>));
  return <>
    <b><Sebutan teks={judul} /></b>
    <dl>{baris.map(({ label, isi, kosong }) => <div key={label}><dt>{label}</dt><dd>{kosong ? <span className="kosong-isi">{tulis(isi)}</span> : tulis(isi)}</dd></div>)}</dl>
    {harta.length > 0 && <ul className="tiap-harta">{harta.map(satu => <li key={satu.harta}><i className={satu.status}>{satu.status === 'ya' && <Ikon nama="benar" ukuran={12} />}</i>
      <div><span><Sebutan teks={satu.harta} /></span><b>{satu.teks}</b>{satu.sebab.length > 0 && <span>{tulis(satu.sebab)}</span>}</div></li>)}</ul>}
    {bisaDiklik && bisaDiubah && <p className={adaKosong ? 'kaki-tooltip ajak' : 'kaki-tooltip'}><Ikon nama="pensil" ukuran={14} />
      {adaKosong ? t('hitung.isian.pohon.klik_menjawab') : t('hitung.isian.pohon.klik_mengubah')}</p>}
  </>;
}
