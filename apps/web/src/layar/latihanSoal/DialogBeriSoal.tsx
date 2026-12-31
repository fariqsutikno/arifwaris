// Dialog "Beri aku soal" (spec 2026-12-13 §5, mockup `gambarDialog`): jenis → bab → tingkat (hitung) / mode + jumlah (kuis) →
// pilihan lain → Mulai. Urutan isian mengikuti ketergantungan; yang tidak relevan tidak dirender. Pilihan terakhir diingat di
// perangkat. Menerima: ringkasan bab, bab terkunci (dari halaman bab). Menyerahkan: pilihan lewat `saatMulai`; yang memulai soal
// adalah pemanggil, supaya dialog tetap presentasi.

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { PENDEK_MODUL } from '@waris/content';
import { daftarModul } from '../../konten/sumber';
import { AjakanMasuk } from '../../ujian/jagaUjian';
import { useUjianAkun } from '../../ujian/server';
import { bacaPilihan, simpanPilihan } from '../../preferensi';
import { Ikon } from '../../ui/Ikon';
import { t } from '../../terjemah';
import { babLemah, babTerpilih, PILIHAN_BAWAAN, tingkatBisaDiminta, tingkatUntukBab, type CaraBab, type PilihanDialog, type RiwayatPengguna } from './ambilSoal';
import { jumlahKuisModul, DETIK_PER_SOAL_UJIAN, SOAL_UJIAN_PER_MODUL } from './paketKuis';
import { namaTingkatBab, namaTingkatSoal, namaUtamakan } from './teksTingkat';
import type { BabRingkas } from './penguasaanPerangkat';

const KUNCI_PILIHAN = 'beri-soal';
const MENIT_PER_SOAL_KUIS = 0.6;
const JUMLAH_KUIS = [5, 10, 20] as const;
const JUMLAH_UJIAN = [1, 3, 5, 10] as const;
const BATAS_MENIT = [5, 10, 15] as const;
const TINGKAT_PAHAM = 2;
const SELOROH = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

interface Props {
  ringkasan: readonly BabRingkas[];
  babSedang: number;
  riwayat: RiwayatPengguna;
  /** Dibuka dari halaman bab: bab ini terkunci dan pertanyaan bab disembunyikan. */
  kunci?: number;
  saatMulai: (pilihan: PilihanDialog) => void;
  saatTutup: () => void;
}

function bacaPilihanTersimpan(): PilihanDialog {
  try {
    const nilai = JSON.parse(bacaPilihan(KUNCI_PILIHAN) ?? 'null') as (Partial<PilihanDialog> & { modeHitung?: string; modeKuis?: string }) | null;
    // Pilihan lama "ujian" (sebelum ada ujian diawasi) sama artinya dengan tryout sekarang.
    const lama = (mode: string | undefined) => (mode === 'ujian' ? 'tryout' : 'latihan');
    return { ...PILIHAN_BAWAAN, caraHitung: lama(nilai?.modeHitung), caraKuis: lama(nilai?.modeKuis), ...(nilai ?? {}) };
  } catch {
    return PILIHAN_BAWAAN;
  }
}

const menit = (jumlahSoal: number) => Math.max(1, Math.round(jumlahSoal * MENIT_PER_SOAL_KUIS));
const teksCaraBerwaktu = (cara: 'tryout' | 'ujian') => (cara === 'tryout' ? t('latihan.cara_tryout_ket') : t('latihan.cara_ujian_ket'));
const judulModul = (modul: number) => daftarModul().find(isi => isi.nomor === modul)?.judul ?? '';
const pendek = (modul: number) => PENDEK_MODUL[modul] ?? String(modul);

export function DialogBeriSoal({ ringkasan, babSedang, riwayat, kunci, saatMulai, saatTutup }: Props) {
  const id = useId();
  const kotak = useRef<HTMLDivElement>(null);
  const [p, setP] = useState<PilihanDialog>(bacaPilihanTersimpan);
  const [lainnya, setLainnya] = useState(false);
  const ubah = (bagian: Partial<PilihanDialog>) => setP(sebelumnya => ({ ...sebelumnya, ...bagian }));

  // Fokus masuk ke dialog dan kembali ke pemicunya saat tutup.
  useEffect(() => {
    const pemicu = document.activeElement as HTMLElement | null;
    kotak.current?.querySelector<HTMLElement>(SELOROH)?.focus();
    return () => pemicu?.focus?.();
  }, []);

  const kosong = ringkasan.every(bab => bab.rekap.soalSelesai === 0 && bab.rekap.kuisDikerjakan === 0);
  const konteks = { ringkasan, babSedang, riwayat, ...(kunci !== undefined ? { kunci } : {}) };
  const hitung = p.jenis === 'hitung';
  const akun = useUjianAkun();
  const ujianHitung = hitung && p.caraHitung !== 'latihan';
  // Ujian kuis: soalnya dipilih server, jadi jumlah dan waktunya tidak mengikuti kuis yang ada di aplikasi.
  const jumlahKuisBab = (modul: number) => (p.caraKuis === 'ujian' ? SOAL_UJIAN_PER_MODUL : jumlahKuisModul(modul));
  const menitKuis = (jumlah: number) => (p.caraKuis === 'ujian' ? (jumlah * DETIK_PER_SOAL_UJIAN) / 60 : menit(jumlah));
  const terkunci = kunci !== undefined;
  const rekapDi = (modul: number) => ringkasan.find(bab => bab.modul === modul)!;
  const babTerhitung = babTerpilih(p, konteks);
  // Hanya tingkat yang ada soalnya; pilihan lama yang tidak ada di bab ini kembali ke Otomatis (sama dengan mulaiSoal).
  const tingkatAda = tingkatBisaDiminta(babTerhitung.map(rekapDi));
  const tingkatDipakai = p.tingkat !== 'auto' && tingkatAda.includes(p.tingkat) ? p.tingkat : 'auto';
  const lemah = babLemah(ringkasan, hitung);
  const adaHitung = !terkunci || rekapDi(kunci).rekap.adaSoalHitung;
  const modulHitung = ringkasan.filter(bab => bab.rekap.adaSoalHitung).length;
  const modulKuis = ringkasan.filter(bab => bab.rekap.adaKuis).length;
  const sudahPaham = babTerhitung.length > 0 && babTerhitung.every(modul => rekapDi(modul).tingkat >= TINGKAT_PAHAM);

  // Bab terkunci tanpa soal hitung: hanya kuis (mockup menyembunyikan "Mau latihan apa?").
  const jenisEfektif = adaHitung ? p.jenis : 'kuis';
  const mulai = () => { simpanPilihan(KUNCI_PILIHAN, JSON.stringify(p)); saatMulai({ ...p, jenis: jenisEfektif }); };

  const opsiBab: Array<[CaraBab, string, string]> = [
    ['sedang', kosong ? t('latihan.dlg_bab_sedang_kosong') : t('latihan.dlg_bab_sedang'), pendek(babTerpilih({ ...p, bab: 'sedang' }, konteks)[0]!)],
    ...(kosong ? [] : [['lemah', t('latihan.dlg_bab_lemah'), lemah.length
      ? t('latihan.dlg_bab_lemah_ket', { daftar: lemah.map(modul => `${pendek(modul)} (${namaTingkatBab(rekapDi(modul).tingkat)})`).join(', ') })
      : t('latihan.dlg_bab_lemah_kosong')] as [CaraBab, string, string]]),
    ['pilih', t('latihan.dlg_bab_pilih'), p.bab === 'pilih' ? (babTerhitung.map(pendek).join(', ') || t('latihan.dlg_bab_pilih_kosong')) : t('latihan.dlg_bab_pilih_ket')],
    ['semua', t('latihan.semua_bab'), hitung ? t('latihan.dlg_bab_semua_hitung', { jumlah: modulHitung }) : t('latihan.dlg_bab_semua_kuis', { jumlah: modulKuis })],
  ];
  const otomatis = babTerhitung.length > 0 && babTerhitung.length <= 3
    ? babTerhitung.map(modul => <span key={modul}>{pendek(modul)} <b>{namaTingkatSoal(tingkatUntukBab('auto', rekapDi(modul).rekap))}</b></span>)
    : null;
  const ringkasLain = [
    hitung && !ujianHitung ? (p.waktu === 'stopwatch' ? t('latihan.dlg_stopwatch') : t('latihan.dlg_ringkas_batas', { jumlah: p.batasMenit })) : null,
    hitung && !ujianHitung ? (p.bantuan === 'boleh' ? t('latihan.dlg_ringkas_boleh') : t('latihan.dlg_petunjuk_tanpa')) : null,
    namaUtamakan(p.utamakan),
  ].filter(Boolean).join(' · ');

  const tekanTombol = (kejadian: KeyboardEvent) => {
    if (kejadian.key === 'Escape') return saatTutup();
    if (kejadian.key !== 'Tab' || !kotak.current) return;
    // Fokus berputar di dalam dialog.
    const daftar = [...kotak.current.querySelectorAll<HTMLElement>(SELOROH)].filter(elemen => !elemen.hasAttribute('disabled'));
    const [awal, akhir] = [daftar[0], daftar[daftar.length - 1]];
    if (kejadian.shiftKey && document.activeElement === awal) { kejadian.preventDefault(); akhir?.focus(); }
    else if (!kejadian.shiftKey && document.activeElement === akhir) { kejadian.preventDefault(); awal?.focus(); }
  };

  const seg = <N extends keyof PilihanDialog>(nama: N, nilai: PilihanDialog[N], label: string): ReactNode => (
    <button key={label} type="button" aria-pressed={p[nama] === nilai} onClick={() => ubah({ [nama]: nilai } as Partial<PilihanDialog>)}>{label}</button>
  );

  const pilihanBatas = (
    <div className="ls-seg ls-seg-lanjut" role="group" aria-label={t('latihan.dlg_batas_aria')}>
      {BATAS_MENIT.map(jumlah => seg('batasMenit', jumlah, t('latihan.dlg_batas_menit', { jumlah })))}
    </div>
  );

  return (
    <div className="ls-lapis" onMouseDown={kejadian => { if (kejadian.target === kejadian.currentTarget) saatTutup(); }}>
      <div className="ls-dialog" role="dialog" aria-modal="true" aria-labelledby={`${id}-judul`} ref={kotak} onKeyDown={tekanTombol}>
        <div className="ls-dlg-isi">
          <div className="ls-dlg-kepala">
            <div>
              <h2 id={`${id}-judul`}>{t('latihan.dlg_judul')}</h2>
              {terkunci && <p className="ls-sub">{t('latihan.dlg_bab_terkunci', { nomor: kunci, judul: judulModul(kunci) })}</p>}
            </div>
            <button type="button" className="ls-tutup" aria-label={t('latihan.dlg_tutup')} onClick={saatTutup}><Ikon nama="salah" ukuran={20} /></button>
          </div>

          {adaHitung && (
            <>
              <p className="ls-tanya">{t('latihan.dlg_mau_apa')}</p>
              <div className="ls-jenis">
                <button type="button" aria-pressed={hitung} onClick={() => ubah({ jenis: 'hitung' })}>
                  <b>{t('umum.soal_hitung')}</b><small>{t('latihan.dlg_hitung_ket')}</small>
                  <span className="ls-contoh" aria-hidden="true">
                    <table><tbody>
                      <tr><td></td><td>{t('latihan.dlg_contoh_bagian')}</td><td>{t('latihan.dlg_contoh_saham')}</td></tr>
                      <tr><td>{t('latihan.dlg_contoh_istri')}</td><td><span className="ls-kotak" /></td><td><span className="ls-kotak" /></td></tr>
                      <tr><td>{t('latihan.dlg_contoh_ibu')}</td><td><span className="ls-kotak" /></td><td><span className="ls-kotak" /></td></tr>
                    </tbody></table>
                  </span>
                </button>
                <button type="button" aria-pressed={!hitung} onClick={() => ubah({ jenis: 'kuis' })}>
                  <b>{t('latihan.kuis_konsep')}</b><small>{t('latihan.dlg_kuis_ket')}</small>
                  <span className="ls-contoh" aria-hidden="true">
                    <span className="ls-q">{t('latihan.dlg_contoh_tanya')}</span>
                    <span className="ls-opsi"><i />{t('latihan.dlg_contoh_a')}</span><span className="ls-opsi"><i />{t('latihan.dlg_contoh_b')}</span>
                  </span>
                </button>
              </div>
            </>
          )}

          {!terkunci && (
            <>
              <p className="ls-tanya" id={`${id}-bab`}>{t('latihan.dlg_dari_bab')}</p>
              <div className="ls-radio-daftar" role="group" aria-labelledby={`${id}-bab`}>
                {opsiBab.map(([nilai, label, ket]) => (
                  <button key={nilai} type="button" aria-pressed={p.bab === nilai} onClick={() => ubah({ bab: nilai })}>
                    <span className="ls-bundar" /><b>{label}</b><small>{ket}</small>
                  </button>
                ))}
              </div>
              {p.bab === 'pilih' && (
                <div className="ls-grup-chip">
                  {ringkasan.filter(bab => (hitung ? bab.rekap.adaSoalHitung : bab.rekap.adaKuis)).map(bab => (
                    <button key={bab.modul} type="button" className="ls-chip" aria-pressed={p.babDipilih.includes(bab.modul)}
                      onClick={() => ubah({ babDipilih: p.babDipilih.includes(bab.modul) ? p.babDipilih.filter(modul => modul !== bab.modul) : [...p.babDipilih, bab.modul] })}>
                      {pendek(bab.modul)}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {hitung ? (
            <>
              <p className="ls-tanya" id={`${id}-tingkat`}>{t('latihan.dlg_tingkat')}</p>
              <div className="ls-seg" role="group" aria-labelledby={`${id}-tingkat`}>
                {(['auto', ...tingkatAda] as const).map(nilai => (
                  <button key={nilai} type="button" aria-pressed={tingkatDipakai === nilai} onClick={() => ubah({ tingkat: nilai })}>
                    {nilai === 'auto' ? t('latihan.dlg_tingkat_auto') : namaTingkatSoal(nilai)}
                  </button>
                ))}
              </div>
              {tingkatDipakai === 'auto' && <p className="ls-catatan">{otomatis ?? t('latihan.dlg_tingkat_auto_semua')}</p>}
              <p className="ls-tanya" id={`${id}-mode-hitung`}>{t('latihan.dlg_mode')}</p>
              <div className="ls-seg" role="group" aria-labelledby={`${id}-mode-hitung`}>
                {seg('caraHitung', 'latihan', t('latihan.dlg_mode_latihan'))}{seg('caraHitung', 'tryout', t('latihan.tryout_judul'))}{seg('caraHitung', 'ujian', t('latihan.cara_ujian'))}
              </div>
              <p className="ls-catatan">{p.caraHitung === 'latihan' ? t('latihan.dlg_mode_latihan_hitung_ket') : teksCaraBerwaktu(p.caraHitung)}</p>
              {ujianHitung && (
                <>
                  <p className="ls-tanya" id={`${id}-jumlah-ujian`}>{t('latihan.dlg_berapa_soal')}</p>
                  <div className="ls-seg" role="group" aria-labelledby={`${id}-jumlah-ujian`}>{JUMLAH_UJIAN.map(jumlah => seg('jumlahUjian', jumlah, String(jumlah)))}</div>
                  <p className="ls-tanya">{t('latihan.dlg_waktu_per_soal')}</p>
                  {pilihanBatas}
                  <p className="ls-catatan">{t('latihan.dlg_total_ujian', { menit: p.jumlahUjian * p.batasMenit })} {t('latihan.dlg_batas_ujian')}</p>
                </>
              )}
            </>
          ) : (
            <>
              <p className="ls-tanya" id={`${id}-mode`}>{t('latihan.dlg_mode')}</p>
              <div className="ls-seg" role="group" aria-labelledby={`${id}-mode`}>
                {seg('caraKuis', 'latihan', t('latihan.dlg_mode_latihan'))}{seg('caraKuis', 'tryout', t('latihan.tryout_judul'))}{seg('caraKuis', 'ujian', t('latihan.cara_ujian'))}
              </div>
              <p className="ls-catatan">{p.caraKuis === 'latihan' ? t('latihan.dlg_mode_latihan_ket') : teksCaraBerwaktu(p.caraKuis)}</p>
              {terkunci ? (
                <p className="ls-catatan">{t('latihan.dlg_kuis_bab_jumlah', { jumlah: jumlahKuisBab(kunci), menit: menitKuis(jumlahKuisBab(kunci)) })}</p>
              ) : (
                <>
                  <p className="ls-tanya" id={`${id}-jumlah`}>{t('latihan.dlg_berapa_soal')}</p>
                  <div className="ls-seg" role="group" aria-labelledby={`${id}-jumlah`}>{JUMLAH_KUIS.map(jumlah => seg('jumlahKuis', jumlah, String(jumlah)))}</div>
                  <p className="ls-catatan">{t('latihan.dlg_sekitar_menit', { menit: menitKuis(p.jumlahKuis) })}</p>
                </>
              )}
            </>
          )}

          <details className="ls-lipat ls-lainnya" open={lainnya} onToggle={kejadian => setLainnya((kejadian.currentTarget as HTMLDetailsElement).open)}>
            <summary><b>{t('latihan.dlg_pilihan_lain')}</b><span>{ringkasLain}</span></summary>
            {hitung && !ujianHitung && (
              <>
                <p className="ls-tanya" id={`${id}-waktu`}>{t('latihan.dlg_waktu')}</p>
                <div className="ls-seg" role="group" aria-labelledby={`${id}-waktu`}>
                  {seg('waktu', 'stopwatch', t('latihan.dlg_stopwatch'))}{seg('waktu', 'batas', t('latihan.dlg_batas_waktu'))}
                </div>
                {p.waktu === 'batas' ? (
                  <>
                    {pilihanBatas}
                    <p className="ls-catatan">{sudahPaham ? t('latihan.dlg_batas_paham') : t('latihan.dlg_batas_belum_paham')}</p>
                  </>
                ) : <p className="ls-catatan">{t('latihan.dlg_stopwatch_ket')}</p>}
                <p className="ls-tanya" id={`${id}-petunjuk`}>{t('latihan.dlg_petunjuk')}</p>
                <div className="ls-seg" role="group" aria-labelledby={`${id}-petunjuk`}>
                  {seg('bantuan', 'boleh', t('latihan.dlg_petunjuk_boleh'))}{seg('bantuan', 'tanpa', t('latihan.dlg_petunjuk_tanpa'))}
                </div>
              </>
            )}
            <p className="ls-tanya" id={`${id}-utamakan`}>{t('latihan.dlg_utamakan')}</p>
            <div className="ls-seg" role="group" aria-labelledby={`${id}-utamakan`}>
              {seg('utamakan', 'campur', t('latihan.dlg_campur'))}{seg('utamakan', 'baru', t('latihan.dlg_baru'))}{!kosong && seg('utamakan', 'salah', t('latihan.dlg_salah'))}
            </div>
          </details>
        </div>
        <div className="ls-dlg-kaki">
          <button type="button" className="ls-tautan" onClick={saatTutup}>{t('latihan.dlg_batal')}</button>
          {(jenisEfektif === 'hitung' ? p.caraHitung : p.caraKuis) !== 'latihan' && !akun ? <AjakanMasuk /> : <button type="button" className="ls-pil ls-pil-jingga" onClick={mulai}>{ujianHitung && adaHitung ? (p.caraHitung === 'ujian' ? t('latihan.dlg_mulai_ujian') : t('latihan.tryout_mulai')) : jenisEfektif === 'hitung' ? t('latihan.dlg_mulai_soal') : t('latihan.dlg_mulai_kuis')}</button>}

        </div>
      </div>
    </div>
  );
}

