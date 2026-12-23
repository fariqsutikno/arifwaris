// Ringkasan kasus di samping langkah wizard (desktop saja): apa yang sudah diisi sejauh ini,
// supaya layar tidak terasa kosong dan pengguna tahu posisinya. Angka "yang dibagi" dari hitungTirkah engine.

import { hitungTirkah, type IdOrang } from '@waris/engine';
import { hitungIsian, labelHubungan } from '../../checklist';
import { formatRupiah } from '../../format';
import type { Kasus } from '../../kasus';
import { labelOrangChecklist } from '../LangkahAhliWaris';
import { namaSingkat, perluPeriksaCerita } from '../../keadaanOrang';
import { t } from '../../terjemah';

export function RingkasanSamping({ kasus }: { kasus: Kasus | null }) {
  const pewaris = kasus?.graf.orang[kasus.graf.idPewaris];
  const tirkah = kasus ? hitungTirkah(kasus.tirkah).jejak : null;
  const ahliWaris = kasus ? Object.values(hitungIsian(kasus.graf, kasus.graf.idPewaris)).flat() as IdOrang[] : [];
  const daftarKondisi = kasus ? barisKondisi(kasus, ahliWaris) : [];
  return (
    <div className="ringkasan-samping">
      <h2>{t('hitung.ringkasan_kasus')}</h2>
      <dl>
        <Baris label={t('hitung.almarhum')} terisi={!!pewaris}>
          {pewaris ? `${pewaris.jenisKelamin === 'L' ? t('hitung.laki_laki') : t('hitung.perempuan')}${pewaris.nama ? ` · ${pewaris.nama}` : ''}` : t('umum.belum_dipilih')}
        </Baris>
        <Baris label={t('hitung.harta_peninggalan')} terisi={!!tirkah && tirkah.kotor > 0n}>{tirkah && tirkah.kotor > 0n ? formatRupiah(tirkah.kotor) : t('umum.belum_diisi')}</Baris>
        {tirkah && tirkah.kotor > 0n && (
          <Baris label={t('hitung.yang_akan_dibagi')} terisi>{formatRupiah(tirkah.bersih)}</Baris>
        )}
        <Baris label={t('hitung.ringkasan_keluarga_diisi')} terisi={ahliWaris.length > 0}>
          {ahliWaris.length === 0 ? t('umum.belum_ada') : (
            <ul>{barisAhliWaris(kasus!).map(teks => <li key={teks}>{teks}</li>)}</ul>
          )}
        </Baris>
        <Baris label={t('hitung.kondisi_khusus')} terisi={daftarKondisi.length > 0}>
          {daftarKondisi.length > 0 ? <ul>{daftarKondisi.map(teks => <li key={teks}>{teks}</li>)}</ul> : t('umum.tidak_ada')}
        </Baris>
      </dl>
    </div>
  );
}

/** Tiap kondisi disebut apa adanya, bukan hanya jumlahnya (LAB-076). */
function barisKondisi(kasus: Kasus, ahliWaris: IdOrang[]): string[] {
  const orang = (id: IdOrang) => kasus.graf.orang[id]!;
  return [
    ...(perluPeriksaCerita(kasus) ? [t('hitung.ringkasan_kejadian_khusus')] : []),
    ...ahliWaris.filter(id => orang(id).agama === 'nonIslam').map(id => t('hitung.ringkasan_beda_agama', { nama: namaSingkat(kasus, id) })),
    ...ahliWaris.filter(id => kasus.penyebabWafat?.[kasus.graf.idPewaris]?.includes(id)).map(id => t('hitung.ringkasan_ikut_menyebabkan', { nama: namaSingkat(kasus, id) })),
  ];
}

/** Yang tanpa nama dan sepengan digabung ("Anak perempuan ×2"); yang bernama tetap per orang. */
function barisAhliWaris(kasus: Kasus): string[] {
  const { graf } = kasus;
  return Object.entries(hitungIsian(graf, graf.idPewaris)).flatMap(([, ids = []]) => {
    const tanpaNama = ids.filter(id => !graf.orang[id]!.nama && !graf.orang[id]!.penghubung);
    const lainnya = ids.filter(id => !tanpaNama.includes(id)).map(id => labelOrangChecklist(graf, graf.idPewaris, id));
    if (tanpaNama.length === 0) return lainnya;
    const label = labelHubungan(graf, graf.idPewaris, tanpaNama[0]!) ?? t('hitung.kerabat');
    return [tanpaNama.length > 1 ? `${label} ×${tanpaNama.length}` : label, ...lainnya];
  });
}

function Baris({ label, terisi, children }: { label: string; terisi: boolean; children: React.ReactNode }) {
  return (
    <div className={terisi ? 'baris-ringkas terisi' : 'baris-ringkas'}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
