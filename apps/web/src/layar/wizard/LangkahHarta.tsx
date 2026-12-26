// Langkah 2: harta peninggalan — total langsung / rinci per jenis, tambah cepat tepat di bawah isian, catatan gono-gini.
// Pembulatan tidak ditanya di sini (bawaan Rp 1); pilihannya muncul di layar hasil hanya bila pembagian menyisakan sisa.

import { useEffect, useState } from 'react';
import type { IdOrang } from '@waris/engine';
import { aturHartaBersamaan, tersimpanDiKartu } from '../../isian/perubahan';
import { gabung, sebutan } from '../../isian/sebutan';
import { formatRupiah } from '../../format';
import { KATEGORI_HARTA, type Kasus, type KategoriHarta } from '../../kasus';
import { KATEGORI_HARTA_TEKS, TEKS_HARTA } from '../../konten/harta';
import { DialogKonfirmasi } from '../../ui/Dialog';
import { IsianUang } from './IsianUang';
import { t } from '../../terjemah';
import { alasanBelumLengkap } from './validasi';

interface Props { kasus: Kasus; ubah: (fungsiUbah: (kasus: Kasus) => Kasus) => void; tandaiKurang?: boolean; fokus?: IdOrang | undefined }

const labelTambahCepat = (nilai: bigint) => t('hitung.jumlah_jt', { jumlah: nilai / 1_000_000n });

export function LangkahHarta({ kasus, ubah, tandaiKurang = false, fokus }: Props) {
  // Datang dari "Isi harta {nama}" di Periksa: langsung ke isian orang itu.
  useEffect(() => { if (fokus) document.getElementById(`harta-bersamaan-${fokus}`)?.focus(); }, [fokus]);
  const [cara, setCara] = useState<'total' | 'rinci'>(kasus.rincianHarta ? 'rinci' : 'total');
  const [tanyaKosongkan, setTanyaKosongkan] = useState(false);
  const [ketukan, setKetukan] = useState<{ kali: number; tambahan: bigint; total: bigint }>();
  // Syaratnya satu sumber dengan bar bawah (validasi); di sini kalimatnya cara menjawab, di bar apa yang kurang [LAB-019].
  const totalKurang = tandaiKurang && !!alasanBelumLengkap(kasus, 2);
  // Ketikan atau kosongkan membuat baris "sekarang ..." basi, jadi dibuang.
  const ketikTotal = (kotor: bigint) => { setKetukan(undefined); aturTotal(kotor); };
  const tambahCepat = (nilai: bigint) => {
    const total = kasus.tirkah.kotor + nilai;
    setKetukan(sebelumnya => ({ kali: (sebelumnya?.kali ?? 0) + 1, tambahan: nilai, total }));
    aturTotal(total);
  };
  // Mengisi atau mengosongkan harta membatalkan pilihan "lewati": harta 0 lagi berarti belum diisi.
  const aturTotal = (kotor: bigint) => ubah(k => {
    const { rincianHarta: _rincian, hartaDilewati: _lewati, ...tanpaRincian } = k;
    return { ...tanpaRincian, tirkah: { ...k.tirkah, kotor } };
  });
  const aturRincian = (kategori: KategoriHarta, jumlah: bigint) => ubah(k => {
    const { hartaDilewati: _lewati, ...tanpaLewati } = k;
    const rincianHarta = { ...k.rincianHarta, [kategori]: jumlah };
    if (jumlah === 0n) delete rincianHarta[kategori];
    const kotor = Object.values(rincianHarta).reduce((total, nilai) => total + nilai, 0n);
    return { ...tanpaLewati, rincianHarta, tirkah: { ...k.tirkah, kotor } };
  });
  const lewatiHarta = () => ubah(k => ({ ...k, hartaDilewati: true }));

  // Total yang sudah diisi tidak boleh tampak utuh tetapi kolomnya kosong: ia ditaruh di "Lainnya" sampai dirinci (LAB-064).
  const pindahKeRinci = () => {
    setCara('rinci');
    if (!kasus.rincianHarta && kasus.tirkah.kotor > 0n) ubah(k => ({ ...k, rincianHarta: { lainnya: k.tirkah.kotor } }));
  };

  return (
    <>
      <section className="grup-isian" aria-labelledby="judul-total-harta">
        <div className="kepala-grup">
          <h2 id="judul-total-harta">{t('hitung.total_harta')}</h2>
          <div className="tab-kecil" role="tablist" aria-label={t('hitung.cara_mengisi_harta')}>
            <button type="button" role="tab" aria-selected={cara === 'total'} onClick={() => setCara('total')}>{t('hitung.total_langsung')}</button>
            <button type="button" role="tab" aria-selected={cara === 'rinci'} onClick={pindahKeRinci}>{t('hitung.rinci_per_jenis')}</button>
          </div>
        </div>

        {cara === 'total' ? (
          <div className="tumpuk-rapat">
            <IsianUang id="harta-total" label={t('hitung.total_harta_peninggalan')} besar nilai={kasus.tirkah.kotor} saatUbah={ketikTotal}
              info={TEKS_HARTA.presisi}
              galat={totalKurang ? t('hitung.harta.isi_atau_lewati', { tautan: t('hitung.lewati_harta') }) : undefined} ketukan={ketukan && { kali: ketukan.kali, label: labelTambahCepat(ketukan.tambahan) }} />
            <div className="tambah-cepat" aria-label={t('hitung.tambah_cepat')}>
              <span className="caption-isian">{t('hitung.tambah_cepat')}</span>
              {TEKS_HARTA.tambahCepat.map(nilai => (
                <button key={String(nilai)} type="button" className="chip-kecil" onClick={() => tambahCepat(nilai)}>
                  {labelTambahCepat(nilai)}
                </button>
              ))}
              {kasus.tirkah.kotor > 0n && <button type="button" className="chip-kecil hapus" onClick={() => setTanyaKosongkan(true)}>{t('hitung.kosongkan')}</button>}
              {ketukan && <p className="caption-isian baris-ketukan" role="status" aria-live="polite">
                {t('hitung.tambah_cepat_info', { tambahan: t('hitung.tambahan_jt', { jumlah: ketukan.tambahan / 1_000_000n }), total: formatRupiah(ketukan.total) })}</p>}
              {tanyaKosongkan && (
                <DialogKonfirmasi judul={t('hitung.kosongkan_total_harta')} labelLanjut={t('hitung.kosongkan')} saatBatal={() => setTanyaKosongkan(false)}
                  saatLanjut={() => { setTanyaKosongkan(false); ketikTotal(0n); }}>
                  <p>{t('hitung.total_jumlah_akan_dihapus_dan_perlu', { jumlah: formatRupiah(kasus.tirkah.kotor) })}</p>
                </DialogKonfirmasi>
              )}
            </div>
          </div>
        ) : (
          <div className="rincian-harta">
            {KATEGORI_HARTA.map(kategori => (
              <IsianUang key={kategori} id={`harta-${kategori}`} label={KATEGORI_HARTA_TEKS[kategori].label}
                nilai={kasus.rincianHarta?.[kategori] ?? 0n} saatUbah={jumlah => aturRincian(kategori, jumlah)}
                info={KATEGORI_HARTA_TEKS[kategori].contoh} />
            ))}
            {/* Jenis mana pun boleh diisi, jadi yang ditandai baris totalnya, bukan salah satu kotak. */}
            <div className="total-rincian" {...(totalKurang ? { role: 'group', 'aria-label': t('hitung.total_harta_peninggalan'), 'aria-invalid': true, 'aria-describedby': 'rincian-galat', tabIndex: -1 } : {})}>
              <span>{t('hitung.total_harta_peninggalan')}</span><b>{formatRupiah(kasus.tirkah.kotor)}</b>
            </div>
            {totalKurang && <p className="pesan-galat" id="rincian-galat">{t('hitung.harta.isi_minimal_satu')}</p>}
          </div>
        )}

        <p className="catatan-info">{t('hitung.harta_dalam_rupiah')}</p>
        <p className="catatan-info">{TEKS_HARTA.gonoGini}</p>
        {kasus.tirkah.kotor <= 0n && (kasus.hartaDilewati
          ? <p className="catatan-info" role="status">{t('hitung.harta_dilewati_info')}</p>
          : <button type="button" className="tautan-teks" onClick={lewatiHarta}>{t('hitung.lewati_harta')}</button>)}
      </section>
      <HartaBersamaan kasus={kasus} ubah={ubah} />
    </>
  );
}

/** Yang wafat bersamaan dengan almarhum pertama tidak saling mewarisi, jadi hartanya diisi sendiri-sendiri [R13-10]. */
function HartaBersamaan({ kasus, ubah }: Pick<Props, 'kasus' | 'ubah'>) {
  return (kasus.gharqa?.anggota ?? []).filter(id => id !== kasus.graf.idPewaris).map(id => {
    const nama = sebutan(kasus, id);
    const kotor = kasus.gharqa!.tirkah[id]?.kotor;
    const tersimpan = tersimpanDiKartu(kasus, id);
    const atur = (nilai: bigint | undefined) => ubah(k => aturHartaBersamaan(k, id, nilai));
    return (
      <section key={id} className="grup-isian" aria-label={t('hitung.isian.hasil.harta', { almarhum: nama })}>
        <IsianUang id={`harta-bersamaan-${id}`} label={t('hitung.isian.hasil.harta', { almarhum: nama })} nilai={kotor ?? 0n} tampilkanNol={kotor === 0n} saatUbah={(nilai, kosong) => atur(kosong ? undefined : nilai)} />
        {kotor === 0n ? <p className="catatan-info" role="status">{t('hitung.harta_bersamaan.nol', { nama })}</p>
          : !kotor && <button type="button" className="tautan-teks" onClick={() => atur(0n)}>{t('hitung.harta_bersamaan.tidak_punya', { nama })}</button>}
        {tersimpan.length > 0 && <p className="catatan-info">{t('hitung.harta_bersamaan.tersimpan', { daftar: gabung(tersimpan.map(orang => sebutan(kasus, orang))), nama })}</p>}
      </section>
    );
  });
}
