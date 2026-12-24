import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useState } from 'react';
import { rapikanKeadaan, type Kasus } from '../kasus';
import { buatBagian, bagianLengkap, daftarBagian } from '../kelompok';
import { isiBarisTetap, orangDenganKunci } from '../isianBagian';
import { jawabLanjutan } from '../keadaanBaris';
import { KanvasKeluarga } from '../layar/keluarga/KanvasKeluarga';
import { isian, type Awal } from './fixtures/isian';

const ALASAN = 'Saudara bisa mengurangi bagian ibu, walau tidak mewarisi.';
const diSaudara = (awal: Awal): Kasus => {
  const kasus = isian(awal);
  return { ...kasus, kelompokDijawab: { PEWARIS: ['pasangan', 'anak', 'orangTua', 'kakekNenek'] } };
};
const layar = (kasus: Kasus) => render(<KanvasKeluarga kasus={kasus} ubah={() => undefined} tandaiKurang={false} saatSelesai={() => undefined} />);

describe('alasan pertanyaan saudara di layar [R06-6]', () => {
  it('tampil bila saudara hanya mengurangi', () => {
    layar(diSaudara({}));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('kakak');
    expect(screen.getByText(ALASAN)).toBeTruthy();
  });

  it('tidak tampil bila saudara bisa menerima', () => {
    layar(diSaudara({ ayah: 'wafat' }));
    expect(screen.queryByText(ALASAN)).toBeNull();
  });
});

let terakhir: Kasus;
function Uji({ awal }: { awal: Kasus }) {
  const [kasus, setKasus] = useState(awal);
  terakhir = kasus;
  return <KanvasKeluarga kasus={kasus} ubah={f => setKasus(k => rapikanKeadaan(f(k)))} tandaiKurang={false} saatSelesai={() => undefined} />;
}

describe('saudara kakek [R03-2]', () => {
  it('bisa dijawab "Tidak", bukan hanya dengan menambah orang', () => {
    let kasus = isian({ ayah: 'wafat', ibu: 'wafat' });
    const kakekNenek = buatBagian('kakekNenek', 'PEWARIS');
    for (const kunci of ['KAKEK', 'NENEK_DARI_AYAH', 'NENEK_DARI_IBU'] as const) {
      kasus = isiBarisTetap(kasus, kakekNenek, kunci, 'wafat');
      kasus = jawabLanjutan(kasus, orangDenganKunci(kasus, 'PEWARIS', kunci)[0]!, 'PEWARIS', { jenis: 'wafat', waktu: 'sebelum' });
    }
    const bagian = daftarBagian(kasus).find(satu => satu.jenis === 'saudaraKakek')!;
    render(<Uji awal={{ ...kasus, kelompokDijawab: { ...kasus.kelompokDijawab, PEWARIS: ['pasangan', 'anak', 'orangTua', 'kakekNenek'] } }} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Tidak' }));
    expect(bagianLengkap(terakhir, bagian)).toBe(true);
  });
});
