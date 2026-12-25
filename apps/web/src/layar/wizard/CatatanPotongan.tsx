// Catatan di bawah hitungan kewajiban, satu sumber untuk wizard Harta dan modal "Ubah harta": pos yang tak tertutup tirkah,
// harta habis, dan batas wasiat. Angkanya dari potongTirkah (engine); kalimat hukumnya dari diksi.

import type { PotonganTirkah } from '@waris/engine';
import { formatRupiah } from '../../format';
import { TEKS_KEWAJIBAN } from '../../konten/harta';
import { t } from '../../terjemah';

const labelPos = (kunci: 'tajhiz' | 'hutang') => TEKS_KEWAJIBAN.urutan.find(pos => pos.kunci === kunci)!.label;

export function CatatanPotongan({ potongan }: { potongan: PotonganTirkah }) {
  const takTertutup = [
    { kunci: 'tajhiz', terbayar: potongan.tajhizTerbayar, kurang: potongan.tajhizTakTertutup },
    { kunci: 'hutang', terbayar: potongan.hutangTerbayar, kurang: potongan.hutangTakTertutup },
  ] as const;
  // [R01-1] bab 1.5: tirkah habis oleh jenazah dan hutang → tidak ada wasiat dan pembagian.
  const adaJenazahAtauHutang = takTertutup.some(pos => pos.terbayar + pos.kurang > 0n);
  const hartaHabis = adaJenazahAtauHutang && potongan.sisaSetelahHutang === 0n;
  return (
    <>
      {takTertutup.filter(pos => pos.kurang > 0n).map(pos => (
        <p key={pos.kunci} className="peringatan-isian" role="status">
          {t('hitung.kewajiban.kurang_untuk', { pos: labelPos(pos.kunci).toLocaleLowerCase('id'), terbayar: formatRupiah(pos.terbayar), kurang: formatRupiah(pos.kurang) })}
        </p>
      ))}
      {hartaHabis && <p className="peringatan-isian" role="status">{t('hitung.kewajiban.harta_habis')}</p>}
      {potongan.ijazahKelebihan > 0n && (
        <p className="peringatan-isian" role="status">{t('hitung.kewajiban.ijazah', { lebih: formatRupiah(potongan.ijazahKelebihan) })}</p>
      )}
      {potongan.wasiatTakTerpenuhi > 0n && potongan.sisaSetelahHutang > 0n && (
        <p className="peringatan-isian" role="status">{t('hitung.kewajiban.wasiat_di_atas_sisa', { sisa: formatRupiah(potongan.sisaSetelahHutang) })}</p>
      )}
    </>
  );
}
